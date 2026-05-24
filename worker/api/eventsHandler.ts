import type { Handler } from "hono"
import type { AppEnv } from "../auth/types"

interface DBEvent {
  id: string
  user_id: string
  title: string
  date: string
  notes?: string | null
  sort_order?: number
  created_at?: string
}

interface CreateEventBody {
  title?: string
  date?: string
  notes?: string
}

interface ReorderEventBody {
  orders?: { id: string; sort_order: number }[]
}

type AppHandler = Handler<AppEnv>

export const getEvents: AppHandler = async (c) => {
  console.log("[Worker API] getEvents: Initiating fetch events request")
  try {
    const user = c.get("user")
    const { results } = await c.env.DB.prepare("SELECT * FROM events WHERE user_id = ? ORDER BY sort_order ASC, date DESC, created_at DESC")
      .bind(user.id)
      .all<DBEvent>()
    console.log(`[Worker API] getEvents: Successfully fetched ${results?.length || 0} events`)
    return c.json(results)
  } catch (error) {
    console.error("[Worker API] getEvents: Failed to fetch events:", error)
    return c.json({ error: "Failed to fetch events" }, 500)
  }
}

export const createEvent: AppHandler = async (c) => {
  console.log("[Worker API] createEvent: Initiating create event request")
  try {
    const body = await c.req.json<CreateEventBody>()
    const { title, date, notes } = body
    console.log("[Worker API] createEvent: Received body:", { title, date, notesLength: notes?.length || 0 })

    if (!title || !date) {
      console.warn("[Worker API] createEvent: Validation failed - Missing required fields")
      return c.json({ error: "Missing required fields" }, 400)
    }

    if (title.length > 20) {
      console.warn(`[Worker API] createEvent: Validation failed - Title too long (${title.length} characters)`)
      return c.json({ error: "Title must be 20 characters or less" }, 400)
    }

    const id = crypto.randomUUID()
    const user = c.get("user")
    const insertNotes = notes ?? null
    console.log(`[Worker API] createEvent: Inserting event to DB, assigned ID: ${id}`)
    await c.env.DB.prepare("INSERT INTO events (id, user_id, title, date, notes) VALUES (?, ?, ?, ?, ?)")
      .bind(id, user.id, title, date, insertNotes)
      .run()

    console.log(`[Worker API] createEvent: Successfully created event with ID: ${id}`)
    return c.json({ id, user_id: user.id, title, date, notes: insertNotes }, 201)
  } catch (error) {
    console.error("[Worker API] createEvent: Failed to create event:", error)
    return c.json({ error: "Failed to create event" }, 500)
  }
}

export const deleteEvent: AppHandler = async (c) => {
  const id = c.req.param("id")
  const user = c.get("user")
  console.log(`[Worker API] deleteEvent: Initiating delete request for ID: ${id}`)
  try {
    const result = await c.env.DB.prepare("DELETE FROM events WHERE id = ? AND user_id = ?").bind(id, user.id).run()

    if (result.meta.changes === 0) {
      console.warn(`[Worker API] deleteEvent: Event not found for ID: ${id}`)
      return c.json({ error: "Event not found" }, 404)
    }

    console.log(`[Worker API] deleteEvent: Successfully deleted event with ID: ${id}`)
    return c.json({ success: true })
  } catch (error) {
    console.error(`[Worker API] deleteEvent: Failed to delete event for ID ${id}:`, error)
    return c.json({ error: "Failed to delete event" }, 500)
  }
}

export const updateEvent: AppHandler = async (c) => {
  const id = c.req.param("id")
  const user = c.get("user")
  console.log(`[Worker API] updateEvent: Initiating update request for ID: ${id}`)
  try {
    const body = await c.req.json<CreateEventBody>()
    const { title, date, notes } = body
    console.log(`[Worker API] updateEvent: Received update body for ID ${id}:`, { title, date, notesLength: notes?.length || 0 })

    if (!title || !date) {
      console.warn(`[Worker API] updateEvent: Validation failed for ID ${id} - Missing required fields`)
      return c.json({ error: "Missing required fields" }, 400)
    }

    if (title.length > 20) {
      console.warn(`[Worker API] updateEvent: Validation failed for ID ${id} - Title too long (${title.length} characters)`)
      return c.json({ error: "Title must be 20 characters or less" }, 400)
    }

    const insertNotes = notes ?? null
    console.log(`[Worker API] updateEvent: Executing database update for ID: ${id}`)
    const result = await c.env.DB.prepare("UPDATE events SET title = ?, date = ?, notes = ? WHERE id = ? AND user_id = ?")
      .bind(title, date, insertNotes, id, user.id)
      .run()

    if (result.meta.changes === 0) {
      console.warn(`[Worker API] updateEvent: Event not found for ID: ${id}`)
      return c.json({ error: "Event not found" }, 404)
    }

    console.log(`[Worker API] updateEvent: Successfully updated event with ID: ${id}`)
    return c.json({ id, user_id: user.id, title, date, notes: insertNotes })
  } catch (error) {
    console.error(`[Worker API] updateEvent: Failed to update event for ID ${id}:`, error)
    return c.json({ error: "Failed to update event" }, 500)
  }
}

export const reorderEvents: AppHandler = async (c) => {
  console.log("[Worker API] reorderEvents: Initiating reorder events request")
  try {
    const user = c.get("user")
    const body = await c.req.json<ReorderEventBody>()
    const { orders } = body

    if (!orders || !Array.isArray(orders)) {
      console.warn("[Worker API] reorderEvents: Validation failed - Missing or invalid 'orders' array")
      return c.json({ error: "Missing or invalid 'orders' array" }, 400)
    }

    console.log(`[Worker API] reorderEvents: Preparing batch update for ${orders.length} events`)
    const statements = orders.map((order) =>
      c.env.DB.prepare("UPDATE events SET sort_order = ? WHERE id = ? AND user_id = ?").bind(order.sort_order, order.id, user.id)
    )

    await c.env.DB.batch(statements)
    console.log("[Worker API] reorderEvents: Successfully updated order for all items")
    return c.json({ success: true })
  } catch (error) {
    console.error("[Worker API] reorderEvents: Failed to reorder events:", error)
    return c.json({ error: "Failed to reorder events" }, 500)
  }
}
