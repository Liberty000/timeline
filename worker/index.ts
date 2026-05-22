import { Hono } from "hono"

const app = new Hono<{ Bindings: Env }>()

const SEED_EVENTS = [
  { id: "seed-1", title: "大学毕业", date: "2021-06-15", time: "09:00", tag: "人生" },
  { id: "seed-2", title: "日本旅行", date: "2023-03-10", time: "08:30", tag: "旅行" },
  { id: "seed-3", title: "开始工作", date: "2022-07-01", time: "00:00", tag: "工作" },
  { id: "seed-4", title: "在一起的日子", date: "2020-02-14", time: "14:00", tag: "爱情" },
  { id: "seed-5", title: "生日", date: "2000-05-20", time: "00:00", tag: "纪念日" },
]

interface DBEvent {
  id: string
  title: string
  date: string
  time: string
  tag: string
  created_at?: string
}

// GET /api/events - Retrieve all events (with auto-seeding if empty)
app.get("/api/events", async (c) => {
  try {
    let { results } = await c.env.DB.prepare("SELECT * FROM events ORDER BY date DESC, time DESC").all<DBEvent>()

    // If database is empty, auto-seed it with mockup data
    if (!results || results.length === 0) {
      console.log("Database is empty. Seeding mockup events...")
      for (const event of SEED_EVENTS) {
        await c.env.DB.prepare("INSERT INTO events (id, title, date, time, tag) VALUES (?, ?, ?, ?, ?)")
          .bind(event.id, event.title, event.date, event.time, event.tag)
          .run()
      }
      // Re-fetch seeded data
      const refetched = await c.env.DB.prepare("SELECT * FROM events ORDER BY date DESC, time DESC").all<DBEvent>()
      results = refetched.results
    }

    return c.json(results)
  } catch (error) {
    console.error("Failed to fetch events:", error)
    return c.json({ error: "Failed to fetch events" }, 500)
  }
})

// POST /api/events - Create a new event
app.post("/api/events", async (c) => {
  try {
    const body = await c.req.json<{
      title?: string
      date?: string
      time?: string
      tag?: string
    }>()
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
})

// DELETE /api/events/:id - Delete an event by ID
app.delete("/api/events/:id", async (c) => {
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
})

export default app
