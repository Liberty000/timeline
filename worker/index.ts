import { Hono } from "hono"
import { getCurrentUser, handleGoogleCallback, logout, startGoogleAuth, getAuthConfig, handleGSILogin } from "./api/authHandler"
import { createEvent, deleteEvent, getEvents, reorderEvents, updateEvent } from "./api/eventsHandler"
import { addAnnualLeave, deleteAnnualLeave, listAnnualLeave, updateAnnualLeave } from "./api/annualLeaveHandler"
import { requireAuth } from "./auth/session"
import type { AppEnv } from "./auth/types"

const app = new Hono<AppEnv>()

app.get("/api/auth/config", getAuthConfig)
app.get("/api/auth/google/start", startGoogleAuth)
app.get("/api/auth/google/callback", handleGoogleCallback)
app.post("/api/auth/google/gsi", handleGSILogin)
app.get("/api/auth/me", getCurrentUser)
app.post("/api/auth/logout", logout)

app.use("/api/events/*", requireAuth)
app.get("/api/events/list", getEvents)
app.post("/api/events/add", createEvent)
app.put("/api/events/reorder", reorderEvents)
app.put("/api/events/:id", updateEvent)
app.delete("/api/events/:id", deleteEvent)

app.use("/api/annual-leave/*", requireAuth)
app.get("/api/annual-leave/list", listAnnualLeave)
app.post("/api/annual-leave/add", addAnnualLeave)
app.put("/api/annual-leave/:id", updateAnnualLeave)
app.delete("/api/annual-leave/:id", deleteAnnualLeave)

export default app
