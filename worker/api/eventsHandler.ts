import type { Handler } from "hono"
import {
  ApiErrorSchema,
  CreateEventSchema,
  ReorderEventsSchema,
  TimelineEventSchema,
  TimelineEventsSchema,
  type TimelineEvent,
} from "../../src/contracts/events"
import type { AppEnv } from "../auth/types"

interface DBEvent {
  id: string
  user_id: string
  title: string
  date: string
  stop_date?: string | null
  notes?: string | null
  sort_order?: number
  created_at?: string
}

type AppHandler = Handler<AppEnv>

function apiError(code: string, message: string) {
  return ApiErrorSchema.parse({ error: { code, message } })
}

function normalizeEvent(event: DBEvent): TimelineEvent {
  const normalized: TimelineEvent = {
    id: event.id,
    user_id: event.user_id,
    title: event.title,
    date: event.date,
  }

  if (event.notes !== null && event.notes !== undefined) {
    normalized.notes = event.notes
  }

  if (event.stop_date !== null && event.stop_date !== undefined) {
    normalized.stop_date = event.stop_date
  }

  if (event.sort_order !== undefined) {
    normalized.sort_order = event.sort_order
  }

  if (event.created_at !== undefined) {
    normalized.created_at = event.created_at
  }

  return TimelineEventSchema.parse(normalized)
}

export const getEvents: AppHandler = async (c) => {
  console.log("[Worker API] getEvents: Initiating fetch events request")
  try {
    const user = c.get("user")
    const { results } = await c.env.DB.prepare("SELECT * FROM events WHERE user_id = ? ORDER BY sort_order ASC, date DESC, created_at DESC")
      .bind(user.id)
      .all<DBEvent>()
    console.log(`[Worker API] getEvents: Successfully fetched ${results?.length || 0} events`)
    return c.json(TimelineEventsSchema.parse((results ?? []).map(normalizeEvent)))
  } catch (error) {
    console.error("[Worker API] getEvents: Failed to fetch events:", error)
    return c.json(apiError("EVENTS_FETCH_FAILED", "Failed to fetch events"), 500)
  }
}

export const createEvent: AppHandler = async (c) => {
  console.log("[Worker API] createEvent: Initiating create event request")
  try {
    const body = await c.req.json<unknown>()
    const result = CreateEventSchema.safeParse(body)

    if (!result.success) {
      console.warn("[Worker API] createEvent: Validation failed", result.error.flatten())
      return c.json(apiError("INVALID_EVENT_INPUT", "Invalid event input"), 400)
    }

    const { title, date, stop_date, notes } = result.data
    console.log("[Worker API] createEvent: Received body:", { title, date, stop_date, notesLength: notes?.length || 0 })

    const id = crypto.randomUUID()
    const user = c.get("user")
    const insertNotes = notes || null
    const insertStopDate = stop_date || null
    console.log(`[Worker API] createEvent: Inserting event to DB, assigned ID: ${id}`)
    await c.env.DB.prepare("INSERT INTO events (id, user_id, title, date, stop_date, notes) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(id, user.id, title, date, insertStopDate, insertNotes)
      .run()

    console.log(`[Worker API] createEvent: Successfully created event with ID: ${id}`)
    return c.json(normalizeEvent({ id, user_id: user.id, title, date, stop_date: insertStopDate, notes: insertNotes }), 201)
  } catch (error) {
    console.error("[Worker API] createEvent: Failed to create event:", error)
    return c.json(apiError("EVENT_CREATE_FAILED", "Failed to create event"), 500)
  }
}

export const deleteEvent: AppHandler = async (c) => {
  const id = c.req.param("id")
  if (!id) {
    return c.json(apiError("INVALID_EVENT_ID", "Invalid event id"), 400)
  }

  const user = c.get("user")
  console.log(`[Worker API] deleteEvent: Initiating delete request for ID: ${id}`)
  try {
    const result = await c.env.DB.prepare("DELETE FROM events WHERE id = ? AND user_id = ?").bind(id, user.id).run()

    if (result.meta.changes === 0) {
      console.warn(`[Worker API] deleteEvent: Event not found for ID: ${id}`)
      return c.json(apiError("EVENT_NOT_FOUND", "Event not found"), 404)
    }

    console.log(`[Worker API] deleteEvent: Successfully deleted event with ID: ${id}`)
    return c.json({ success: true })
  } catch (error) {
    console.error(`[Worker API] deleteEvent: Failed to delete event for ID ${id}:`, error)
    return c.json(apiError("EVENT_DELETE_FAILED", "Failed to delete event"), 500)
  }
}

export const updateEvent: AppHandler = async (c) => {
  const id = c.req.param("id")
  if (!id) {
    return c.json(apiError("INVALID_EVENT_ID", "Invalid event id"), 400)
  }

  const user = c.get("user")
  console.log(`[Worker API] updateEvent: Initiating update request for ID: ${id}`)
  try {
    const body = await c.req.json<unknown>()
    const parseResult = CreateEventSchema.safeParse(body)

    if (!parseResult.success) {
      console.warn(`[Worker API] updateEvent: Validation failed for ID ${id}`, parseResult.error.flatten())
      return c.json(apiError("INVALID_EVENT_INPUT", "Invalid event input"), 400)
    }

    const { title, date, stop_date, notes } = parseResult.data
    console.log(`[Worker API] updateEvent: Received update body for ID ${id}:`, { title, date, stop_date, notesLength: notes?.length || 0 })

    const insertNotes = notes || null
    const insertStopDate = stop_date || null
    console.log(`[Worker API] updateEvent: Executing database update for ID: ${id}`)
    const updateResult = await c.env.DB.prepare("UPDATE events SET title = ?, date = ?, stop_date = ?, notes = ? WHERE id = ? AND user_id = ?")
      .bind(title, date, insertStopDate, insertNotes, id, user.id)
      .run()

    if (updateResult.meta.changes === 0) {
      console.warn(`[Worker API] updateEvent: Event not found for ID: ${id}`)
      return c.json(apiError("EVENT_NOT_FOUND", "Event not found"), 404)
    }

    console.log(`[Worker API] updateEvent: Successfully updated event with ID: ${id}`)
    return c.json(normalizeEvent({ id, user_id: user.id, title, date, stop_date: insertStopDate, notes: insertNotes }))
  } catch (error) {
    console.error(`[Worker API] updateEvent: Failed to update event for ID ${id}:`, error)
    return c.json(apiError("EVENT_UPDATE_FAILED", "Failed to update event"), 500)
  }
}

export const reorderEvents: AppHandler = async (c) => {
  console.log("[Worker API] reorderEvents: Initiating reorder events request")
  try {
    const user = c.get("user")
    const body = await c.req.json<unknown>()
    const result = ReorderEventsSchema.safeParse(body)

    if (!result.success) {
      console.warn("[Worker API] reorderEvents: Validation failed", result.error.flatten())
      return c.json(apiError("INVALID_REORDER_INPUT", "Invalid reorder input"), 400)
    }

    const { orders } = result.data
    console.log(`[Worker API] reorderEvents: Preparing batch update for ${orders.length} events`)
    const statements = orders.map((order) =>
      c.env.DB.prepare("UPDATE events SET sort_order = ? WHERE id = ? AND user_id = ?").bind(order.sort_order, order.id, user.id)
    )

    await c.env.DB.batch(statements)
    console.log("[Worker API] reorderEvents: Successfully updated order for all items")
    return c.json({ success: true })
  } catch (error) {
    console.error("[Worker API] reorderEvents: Failed to reorder events:", error)
    return c.json(apiError("EVENT_REORDER_FAILED", "Failed to reorder events"), 500)
  }
}
