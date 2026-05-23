import { Hono } from "hono"
import { createEvent, deleteEvent, getEvents } from "./api/events"

const app = new Hono<{ Bindings: Env }>()

app.get("/api/events", getEvents)
app.post("/api/events", createEvent)
app.delete("/api/events/:id", deleteEvent)

export default app
