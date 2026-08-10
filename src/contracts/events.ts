import { z } from "zod"

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format")

const EventContentSchema = z.object({
  title: z.string().min(1).max(20),
  date: dateSchema,
  stop_date: dateSchema.optional(),
  notes: z.string().optional(),
})

export const TimelineEventSchema = EventContentSchema.extend({
  id: z.string().min(1),
  user_id: z.string().min(1),
  sort_order: z.number().int().nonnegative().optional(),
  created_at: z.string().optional(),
}).strict()

export const TimelineEventsSchema = z.array(TimelineEventSchema)

export const CreateEventSchema = EventContentSchema.strict()

export const ReorderEventsSchema = z
  .object({
    orders: z.array(
      z
        .object({
          id: z.string().min(1),
          sort_order: z.number().int().nonnegative(),
        })
        .strict()
    ),
  })
  .strict()

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
})

export type TimelineEvent = z.infer<typeof TimelineEventSchema>
export type CreateEventInput = z.infer<typeof CreateEventSchema>
export type ReorderEventsInput = z.infer<typeof ReorderEventsSchema>
export type ApiError = z.infer<typeof ApiErrorSchema>
