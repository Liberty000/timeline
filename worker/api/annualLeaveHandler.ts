import type { Handler } from "hono"
import {
  AddAnnualLeaveResponseSchema,
  AddAnnualLeaveSchema,
  AnnualLeaveApiErrorSchema,
  AnnualLeaveListResponseSchema,
  AnnualLeaveRecordSchema,
  AnnualLeaveYearSchema,
  DeleteAnnualLeaveResponseSchema,
  UpdateAnnualLeaveSchema,
  type AnnualLeaveRecord,
} from "../../src/contracts/annualLeave"
import type { AppEnv } from "../auth/types"

interface DBAnnualLeaveRecord {
  id: string
  leave_date: string
  day_count: number
  created_at: string
  updated_at: string
}

type AppHandler = Handler<AppEnv>

function apiError(code: string, message: string) {
  return AnnualLeaveApiErrorSchema.parse({ error: { code, message } })
}

function normalizeRecord(record: DBAnnualLeaveRecord): AnnualLeaveRecord {
  return AnnualLeaveRecordSchema.parse(record)
}

function isDateConflict(error: unknown) {
  const message = error instanceof Error ? `${error.message} ${String(error.cause ?? "")}` : String(error)
  return message.includes("UNIQUE constraint failed") && message.includes("annual_leave_days")
}

function logDatabaseError(action: string, error: unknown) {
  console.error(
    JSON.stringify({
      message: `Annual leave ${action} failed`,
      error: error instanceof Error ? error.message : String(error),
    })
  )
}

export const listAnnualLeave: AppHandler = async function listAnnualLeave(c) {
  const parsedYear = AnnualLeaveYearSchema.safeParse(c.req.query("year"))
  if (!parsedYear.success) {
    return c.json(apiError("INVALID_YEAR", "Year must be a valid four-digit year"), 400)
  }

  try {
    const user = c.get("user")
    const startDate = `${parsedYear.data}-01-01`
    const endDate = `${parsedYear.data}-12-31`
    const { results } = await c.env.DB.prepare(
      `SELECT id, leave_date, day_count, created_at, updated_at
       FROM annual_leave_days
       WHERE user_id = ? AND leave_date >= ? AND leave_date <= ?
       ORDER BY leave_date DESC`
    )
      .bind(user.id, startDate, endDate)
      .all<DBAnnualLeaveRecord>()

    const records = results.map(normalizeRecord)
    return c.json(
      AnnualLeaveListResponseSchema.parse({
        year: parsedYear.data,
        total_days: records.reduce((total, record) => total + record.day_count, 0),
        records,
      })
    )
  } catch (error) {
    logDatabaseError("list", error)
    return c.json(apiError("ANNUAL_LEAVE_LIST_FAILED", "Failed to load annual leave records"), 500)
  }
}

export const addAnnualLeave: AppHandler = async function addAnnualLeave(c) {
  let body: unknown
  try {
    body = await c.req.json<unknown>()
  } catch {
    return c.json(apiError("INVALID_ANNUAL_LEAVE_INPUT", "Request body must be valid JSON"), 400)
  }

  const parsedInput = AddAnnualLeaveSchema.safeParse(body)
  if (!parsedInput.success) {
    return c.json(apiError("INVALID_ANNUAL_LEAVE_INPUT", "Annual leave records are invalid"), 400)
  }

  try {
    const user = c.get("user")
    const insert = c.env.DB.prepare(
      `INSERT INTO annual_leave_days (id, user_id, leave_date, day_count)
       VALUES (?, ?, ?, ?)
       RETURNING id, leave_date, day_count, created_at, updated_at`
    )
    const statements = parsedInput.data.records.map((record) =>
      insert.bind(crypto.randomUUID(), user.id, record.leave_date, record.day_count)
    )
    const results = await c.env.DB.batch<DBAnnualLeaveRecord>(statements)
    const records = results.flatMap((result) => result.results).map(normalizeRecord)

    return c.json(AddAnnualLeaveResponseSchema.parse({ records }), 201)
  } catch (error) {
    if (isDateConflict(error)) {
      return c.json(apiError("ANNUAL_LEAVE_DATE_CONFLICT", "One or more dates are already recorded"), 409)
    }
    logDatabaseError("add", error)
    return c.json(apiError("ANNUAL_LEAVE_ADD_FAILED", "Failed to add annual leave records"), 500)
  }
}

export const updateAnnualLeave: AppHandler = async function updateAnnualLeave(c) {
  const id = c.req.param("id")
  if (!id) {
    return c.json(apiError("INVALID_ANNUAL_LEAVE_ID", "Annual leave id is required"), 400)
  }

  let body: unknown
  try {
    body = await c.req.json<unknown>()
  } catch {
    return c.json(apiError("INVALID_ANNUAL_LEAVE_INPUT", "Request body must be valid JSON"), 400)
  }

  const parsedInput = UpdateAnnualLeaveSchema.safeParse(body)
  if (!parsedInput.success) {
    return c.json(apiError("INVALID_ANNUAL_LEAVE_INPUT", "Annual leave record is invalid"), 400)
  }

  try {
    const user = c.get("user")
    const current = await c.env.DB.prepare(
      "SELECT id, leave_date, day_count, created_at, updated_at FROM annual_leave_days WHERE id = ? AND user_id = ?"
    )
      .bind(id, user.id)
      .first<DBAnnualLeaveRecord>()

    if (!current) {
      return c.json(apiError("ANNUAL_LEAVE_NOT_FOUND", "Annual leave record was not found"), 404)
    }

    const leaveDate = parsedInput.data.leave_date ?? current.leave_date
    const dayCount = parsedInput.data.day_count ?? current.day_count
    const result = await c.env.DB.prepare(
      `UPDATE annual_leave_days
       SET leave_date = ?, day_count = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?
       RETURNING id, leave_date, day_count, created_at, updated_at`
    )
      .bind(leaveDate, dayCount, id, user.id)
      .run<DBAnnualLeaveRecord>()

    const updated = result.results[0]
    if (!updated) {
      return c.json(apiError("ANNUAL_LEAVE_NOT_FOUND", "Annual leave record was not found"), 404)
    }

    return c.json(normalizeRecord(updated))
  } catch (error) {
    if (isDateConflict(error)) {
      return c.json(apiError("ANNUAL_LEAVE_DATE_CONFLICT", "That date is already recorded"), 409)
    }
    logDatabaseError("update", error)
    return c.json(apiError("ANNUAL_LEAVE_UPDATE_FAILED", "Failed to update annual leave record"), 500)
  }
}

export const deleteAnnualLeave: AppHandler = async function deleteAnnualLeave(c) {
  const id = c.req.param("id")
  if (!id) {
    return c.json(apiError("INVALID_ANNUAL_LEAVE_ID", "Annual leave id is required"), 400)
  }

  try {
    const user = c.get("user")
    const result = await c.env.DB.prepare("DELETE FROM annual_leave_days WHERE id = ? AND user_id = ?").bind(id, user.id).run()
    if (result.meta.changes === 0) {
      return c.json(apiError("ANNUAL_LEAVE_NOT_FOUND", "Annual leave record was not found"), 404)
    }

    return c.json(DeleteAnnualLeaveResponseSchema.parse({ success: true }))
  } catch (error) {
    logDatabaseError("delete", error)
    return c.json(apiError("ANNUAL_LEAVE_DELETE_FAILED", "Failed to delete annual leave record"), 500)
  }
}
