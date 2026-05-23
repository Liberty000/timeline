import { Hono } from "hono"
import { createEvent, deleteEvent, getEvents, updateEvent, reorderEvents } from "./api/events"

const app = new Hono<{ Bindings: Env }>()

app.get("/api/events", getEvents)
app.post("/api/events", createEvent)
app.put("/api/events/reorder", reorderEvents)
app.put("/api/events/:id", updateEvent)
app.delete("/api/events/:id", deleteEvent)

export default app
