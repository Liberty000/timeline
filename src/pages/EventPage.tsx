import React from "react"
import AddEventForm from "../components/AddEventForm"
import { DetailEditModal } from "../components/DetailEditModal"
import Header from "../components/Header"
import TimelineList from "../components/TimelineList"
import { ApiErrorSchema, TimelineEventSchema, TimelineEventsSchema } from "../contracts/events"
import type { CreateEventInput, TimelineEvent } from "../types"

async function readApiError(res: Response, fallbackMessage: string) {
  const json = await res.json().catch(() => null)
  const parsed = ApiErrorSchema.safeParse(json)
  return parsed.success ? parsed.data.error.message : fallbackMessage
}

async function parseJsonResponse<T>(res: Response, schema: { parse: (data: unknown) => T }) {
  return schema.parse(await res.json())
}

export const RecordPage: React.FC = () => {
  const [events, setEvents] = React.useState<TimelineEvent[]>([])
  const [activeModalEvent, setActiveModalEvent] = React.useState<TimelineEvent | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState("")

  // Fetch events from Hono backend
  const fetchEvents = React.useCallback(async (showLoading = false) => {
    try {
      if (showLoading) {
        setIsLoading(true)
        setErrorMsg("")
      }
      const res = await fetch("/api/events/list")
      if (!res.ok) {
        throw new Error(await readApiError(res, "Failed to fetch events"))
      }
      const data = await parseJsonResponse(res, TimelineEventsSchema)
      setEvents(data)
    } catch (err) {
      console.error(err)
      setErrorMsg("数据加载失败，请刷新页面重试")
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchEvents(false)
    }, 0)
    return () => clearTimeout(timer)
  }, [fetchEvents])

  // Save new event to Hono backend
  const handleSaveEvent = async (eventData: CreateEventInput) => {
    const res = await fetch("/api/events/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventData),
    })

    if (!res.ok) {
      throw new Error(await readApiError(res, "Failed to create event"))
    }

    const newEvent = await parseJsonResponse(res, TimelineEventSchema)
    // Prepend the new event
    setEvents((prev) => [newEvent, ...prev])
  }

  // Delete event from Hono backend
  const handleDeleteEvent = async (id: string) => {
    console.log("RecordPage: handleDeleteEvent called for id:", id)
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: "DELETE",
      })

      console.log("RecordPage: DELETE response status:", res.status)
      if (!res.ok) {
        const errorData = await readApiError(res, "Failed to delete event")
        console.error("RecordPage: DELETE failed with error:", errorData)
        throw new Error(errorData)
      }

      setEvents((prev) => prev.filter((event) => event.id !== id))
      setActiveModalEvent(null)
      console.log("RecordPage: event deleted and activeModalEvent reset successfully")
    } catch (e) {
      console.error("RecordPage: error in handleDeleteEvent:", e)
      throw e
    }
  }

  // Update event on Hono backend
  const handleUpdateEvent = async (id: string, eventData: CreateEventInput) => {
    const res = await fetch(`/api/events/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventData),
    })

    if (!res.ok) {
      throw new Error(await readApiError(res, "Failed to update event"))
    }

    const updatedEvent = await parseJsonResponse(res, TimelineEventSchema)
    setEvents((prev) => prev.map((event) => (event.id === id ? updatedEvent : event)))
    setActiveModalEvent(null)
  }

  // Save new order to Hono backend with optimistic updates and fallback rollback
  const handleReorderEvents = async (reordered: TimelineEvent[]) => {
    const originalEvents = [...events]
    
    // Update local state with the new order AND update the sort_order of all events to match their new index
    const updatedWithOrder = reordered.map((event, index) => ({
      ...event,
      sort_order: index,
    }))
    setEvents(updatedWithOrder)

    // Calculate only the items whose sort_order actually changed
    const payload = reordered
      .map((event, index) => {
        const currentOrder = event.sort_order ?? 0
        if (currentOrder !== index) {
          return { id: event.id, sort_order: index }
        }
        return null
      })
      .filter((item): item is { id: string; sort_order: number } => item !== null)

    // If no items changed, no need to send request
    if (payload.length === 0) {
      return
    }

    try {
      const res = await fetch("/api/events/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orders: payload }),
      })

      if (!res.ok) {
        throw new Error(await readApiError(res, "Failed to reorder events"))
      }
    } catch (err) {
      console.error("Failed to reorder events:", err)
      setEvents(originalEvents)
      alert("保存排序失败，已恢复原顺序")
    }
  }

  return (
    <div className="relative w-full overflow-hidden bg-gradient-to-b from-[#bfeaff] via-[#eff9f5] to-[#fffdf7] md:mx-auto md:max-w-7xl md:overflow-visible md:px-4 md:py-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[21rem] overflow-hidden md:hidden">
        <div className="absolute -left-10 top-28 h-16 w-36 rounded-full bg-white/70 blur-xl" />
        <div className="absolute left-20 top-16 h-20 w-44 rounded-full bg-white/65 blur-xl" />
        <div className="absolute right-4 top-24 h-24 w-52 rounded-full bg-white/60 blur-xl" />
        <div className="absolute -right-4 top-0 h-36 w-44 rounded-bl-full bg-[#c9e8c7]/55 blur-sm" />
        <div className="absolute right-8 top-2 h-24 w-28 rotate-12 rounded-[42%] border border-white/45 bg-[#d6efc9]/45" />
        <div className="absolute left-5 top-48 h-2 w-2 rotate-45 rounded-full bg-rose-200/80" />
        <div className="absolute left-40 top-36 h-1.5 w-4 -rotate-12 rounded-full bg-white/90" />
        <div className="absolute right-32 top-52 h-2 w-3 rotate-12 rounded-full bg-rose-200/80" />
      </div>
      {/* Responsive Grid Setup */}
      <div className="relative grid grid-cols-1 items-start gap-4 px-3 py-4 md:grid-cols-12 md:gap-8 md:px-0 md:py-0">
        {/* Left Column (Header + Form) */}
        <div className="grid grid-cols-1 gap-4 md:sticky md:top-6 md:col-span-5 md:gap-6 lg:col-span-4">
          <Header />

          <AddEventForm onSave={handleSaveEvent} />
        </div>

        {/* Right Column (List) */}
        <div className="min-h-[320px] rounded-[1.35rem] border border-white/70 bg-white/62 p-3 shadow-[0_10px_28px_rgba(112,144,151,0.12)] backdrop-blur-md md:col-span-7 md:min-h-[500px] md:rounded-[32px] md:border-slate-100/70 md:bg-white/78 md:p-8 md:shadow-lg md:shadow-slate-100/50 lg:col-span-8">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-4">
              <span className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-slate-400 text-sm font-semibold">正在努力加载您的时间线...</p>
            </div>
          ) : errorMsg ? (
            <div className="flex flex-col items-center justify-center py-32 text-center">
              <span className="text-3xl mb-3">⚠️</span>
              <p className="text-rose-500 font-bold text-sm mb-2">{errorMsg}</p>
              <button
                onClick={() => {
                  void fetchEvents(true)
                }}
                className="px-4 py-2 bg-blue-500 text-white rounded-full text-xs font-semibold hover:bg-blue-600 active:scale-95 transition-all shadow-md shadow-blue-100"
              >
                重试加载
              </button>
            </div>
          ) : (
            <TimelineList
              events={events}
              onEdit={(event) => setActiveModalEvent(event)}
              onReorder={handleReorderEvents}
              searchQuery=""
            />
          )}
        </div>
      </div>

      {activeModalEvent && (
        <DetailEditModal
          key={activeModalEvent.id}
          event={activeModalEvent}
          isOpen={true}
          onClose={() => setActiveModalEvent(null)}
          onUpdate={handleUpdateEvent}
          onDelete={handleDeleteEvent}
        />
      )}
    </div>
  )
}
export default RecordPage
