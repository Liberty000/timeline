import { z } from "zod"

const MIN_YEAR = 1900
const MAX_YEAR = 9999

function isRealDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) {
    return false
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

export const AnnualLeaveYearSchema = z
  .string()
  .regex(/^\d{4}$/, "Year must use YYYY format")
  .transform(Number)
  .refine((year) => year >= MIN_YEAR && year <= MAX_YEAR, "Year is out of range")

export const AnnualLeaveDateSchema = z.string().refine(isRealDate, "Date must be a real calendar date in YYYY-MM-DD format")

export const AnnualLeaveDayCountSchema = z.union([z.literal(0.5), z.literal(1)])

export const AnnualLeaveInputSchema = z
  .object({
    leave_date: AnnualLeaveDateSchema,
    day_count: AnnualLeaveDayCountSchema,
  })
  .strict()

export const AddAnnualLeaveSchema = z
  .object({
    records: z.array(AnnualLeaveInputSchema).min(1).max(366),
  })
  .strict()
  .superRefine(({ records }, context) => {
    const dates = new Set<string>()
    const years = new Set<number>()

    records.forEach((record, index) => {
      if (dates.has(record.leave_date)) {
        context.addIssue({
          code: "custom",
          message: "A batch cannot contain duplicate dates",
          path: ["records", index, "leave_date"],
        })
      }
      dates.add(record.leave_date)
      years.add(Number(record.leave_date.slice(0, 4)))
    })

    if (years.size > 1) {
      context.addIssue({
        code: "custom",
        message: "All dates in a batch must be in the same year",
        path: ["records"],
      })
    }
  })

export const UpdateAnnualLeaveSchema = z
  .object({
    leave_date: AnnualLeaveDateSchema.optional(),
    day_count: AnnualLeaveDayCountSchema.optional(),
  })
  .strict()
  .refine((input) => input.leave_date !== undefined || input.day_count !== undefined, "At least one field must be provided")

export const AnnualLeaveRecordSchema = AnnualLeaveInputSchema.extend({
  id: z.string().min(1),
  created_at: z.string(),
  updated_at: z.string(),
}).strict()

export const AnnualLeaveListResponseSchema = z
  .object({
    year: z.number().int().min(MIN_YEAR).max(MAX_YEAR),
    total_days: z.number().nonnegative(),
    records: z.array(AnnualLeaveRecordSchema),
  })
  .strict()

export const AddAnnualLeaveResponseSchema = z.object({ records: z.array(AnnualLeaveRecordSchema) }).strict()
export const DeleteAnnualLeaveResponseSchema = z.object({ success: z.literal(true) }).strict()

export const AnnualLeaveApiErrorSchema = z
  .object({
    error: z.object({
      code: z.string(),
      message: z.string(),
    }),
  })
  .strict()

export type AnnualLeaveDayCount = z.infer<typeof AnnualLeaveDayCountSchema>
export type AnnualLeaveInput = z.infer<typeof AnnualLeaveInputSchema>
export type AddAnnualLeaveInput = z.infer<typeof AddAnnualLeaveSchema>
export type UpdateAnnualLeaveInput = z.infer<typeof UpdateAnnualLeaveSchema>
export type AnnualLeaveRecord = z.infer<typeof AnnualLeaveRecordSchema>
export type AnnualLeaveListResponse = z.infer<typeof AnnualLeaveListResponseSchema>
