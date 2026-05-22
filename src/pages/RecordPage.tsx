import React from "react"
import type { TimelineEvent } from "../types"
import Header from "../components/Header"
import AddEventForm from "../components/AddEventForm"
import TimelineList from "../components/TimelineList"

export const RecordPage: React.FC = () => {
  const [events, setEvents] = React.useState<TimelineEvent[]>([])
  const [searchQuery, setSearchQuery] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(true)
  const [errorMsg, setErrorMsg] = React.useState("")

  // Fetch events from Hono backend
  const fetchEvents = React.useCallback(async (showLoading = false) => {
    try {
      if (showLoading) {
        setIsLoading(true)
        setErrorMsg("")
      }
      const res = await fetch("/api/events")
      if (!res.ok) {
        throw new Error("Failed to fetch events")
      }
      const data = (await res.json()) as TimelineEvent[]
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
  const handleSaveEvent = async (eventData: { title: string; date: string; tag: string }) => {
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventData),
    })

    if (!res.ok) {
      throw new Error("Failed to create event")
    }

    const newEvent = (await res.json()) as TimelineEvent
    // Prepend the new event
    setEvents((prev) => [newEvent, ...prev])
  }

  // Delete event from Hono backend
  const handleDeleteEvent = async (id: string) => {
    const res = await fetch(`/api/events/${id}`, {
      method: "DELETE",
    })

    if (!res.ok) {
      throw new Error("Failed to delete event")
    }

    setEvents((prev) => prev.filter((event) => event.id !== id))
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-4 md:py-8">
      {/* Responsive Grid Setup */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start">
        {/* Left Column (Header + Form) */}
        <div className="grid grid-cols-1 gap-6 md:col-span-5 lg:col-span-4 md:sticky md:top-6">
          <Header onSearchChange={setSearchQuery} searchQuery={searchQuery} />

          <AddEventForm onSave={handleSaveEvent} />
        </div>

        {/* Right Column (List) */}
        <div className="md:col-span-7 lg:col-span-8 bg-white/40 md:bg-white/70 backdrop-blur-md rounded-[32px] p-5 md:p-8 border border-slate-100/50 shadow-sm md:shadow-lg md:shadow-slate-100/50 min-h-[500px]">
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
            <TimelineList events={events} onDelete={handleDeleteEvent} searchQuery={searchQuery} />
          )}
        </div>
      </div>
    </div>
  )
}
export default RecordPage
