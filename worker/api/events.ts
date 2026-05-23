import type { Handler } from "hono"

interface DBEvent {
  id: string
  title: string
  date: string
  time: string
  tag: string
  created_at?: string
}

interface CreateEventBody {
  title?: string
  date?: string
  time?: string
  tag?: string
}

type AppHandler = Handler<{ Bindings: Env }>

export const getEvents: AppHandler = async (c) => {
  try {
    const { results } = await c.env.DB.prepare("SELECT * FROM events ORDER BY date DESC, time DESC").all<DBEvent>()

    return c.json(results)
  } catch (error) {
    console.error("Failed to fetch events:", error)
    return c.json({ error: "Failed to fetch events" }, 500)
  }
}

export const createEvent: AppHandler = async (c) => {
  try {
    const body = await c.req.json<CreateEventBody>()
    const { title, date, time, tag } = body

    if (!title || !date || !tag) {
      return c.json({ error: "Missing required fields" }, 400)
    }

    if (title.length > 20) {
      return c.json({ error: "Title must be 20 characters or less" }, 400)
    }

    const id = crypto.randomUUID()
    const insertTime = time ?? ""
    await c.env.DB.prepare("INSERT INTO events (id, title, date, time, tag) VALUES (?, ?, ?, ?, ?)")
      .bind(id, title, date, insertTime, tag)
      .run()

    return c.json({ id, title, date, time: insertTime, tag }, 201)
  } catch (error) {
    console.error("Failed to create event:", error)
    return c.json({ error: "Failed to create event" }, 500)
  }
}

export const deleteEvent: AppHandler = async (c) => {
  try {
    const id = c.req.param("id")
    const result = await c.env.DB.prepare("DELETE FROM events WHERE id = ?").bind(id).run()

    if (result.meta.changes === 0) {
      return c.json({ error: "Event not found" }, 404)
    }

    return c.json({ success: true })
  } catch (error) {
    console.error("Failed to delete event:", error)
    return c.json({ error: "Failed to delete event" }, 500)
  }
}
