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
    <div className="relative mx-auto w-full max-w-7xl px-3 py-4 sm:px-5 md:px-4 md:py-8">
      {/* Responsive Grid Setup */}
      <div className="relative grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-8">
        {/* Left Column (Header + Form) */}
        <div className="grid grid-cols-1 gap-4 md:gap-6 lg:sticky lg:top-6 lg:col-span-4">
          <Header />

          <AddEventForm onSave={handleSaveEvent} />
        </div>

        {/* Right Column (List) */}
        <div className="min-h-[320px] rounded-[1.35rem] border border-line/80 bg-paper/90 p-3 shadow-[0_18px_46px_rgba(38,65,51,0.07)] md:min-h-[500px] md:rounded-[32px] md:p-8 lg:col-span-8">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-4">
              <span className="w-8 h-8 border-4 border-pine border-t-transparent rounded-full animate-spin" />
              <p className="text-muted-ink text-sm font-semibold">正在努力加载您的时间线...</p>
            </div>
          ) : errorMsg ? (
            <div className="flex flex-col items-center justify-center py-32 text-center">
              <span className="text-3xl mb-3">⚠️</span>
              <p className="text-rose-500 font-bold text-sm mb-2">{errorMsg}</p>
              <button
                onClick={() => {
                  void fetchEvents(true)
                }}
                className="rounded-full bg-pine px-4 py-2 text-xs font-semibold text-white shadow-md shadow-pine/15 transition-all hover:bg-pine-deep active:scale-95"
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
