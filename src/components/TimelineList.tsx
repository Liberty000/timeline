import React from "react"
import type { TimelineEvent } from "../types"
import { LeafIcon } from "./Icons"
import TimelineItem from "./TimelineItem"

interface TimelineListProps {
  events: TimelineEvent[]
  onDelete: (id: string) => Promise<void>
  searchQuery: string
}

export const TimelineList: React.FC<TimelineListProps> = ({ events, onDelete, searchQuery }) => {
  const [sortOrder, setSortOrder] = React.useState<"latest" | "oldest">("latest")
  const [showSortMenu, setShowSortMenu] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)

  // Handle clicking outside to close sorting menu
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowSortMenu(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  // Filter events based on search query (title or tag)
  const filteredEvents = React.useMemo(() => {
    if (!searchQuery.trim()) return events

    const query = searchQuery.toLowerCase().trim()
    return events.filter((event) => event.title.toLowerCase().includes(query) || event.tag.toLowerCase().includes(query))
  }, [events, searchQuery])

  // Sort events
  const sortedEvents = React.useMemo(() => {
    return [...filteredEvents].sort((a, b) => {
      const dateTimeA = new Date(`${a.date}T${a.time}:00`).getTime()
      const dateTimeB = new Date(`${b.date}T${b.time}:00`).getTime()

      if (sortOrder === "latest") {
        return dateTimeB - dateTimeA // Newest first
      } else {
        return dateTimeA - dateTimeB // Oldest first
      }
    })
  }, [filteredEvents, sortOrder])

  return (
    <div className="space-y-3 md:space-y-4">
      {/* Title & Sorting Bar */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5 text-slate-800">
          <span className="cute-display text-xl font-bold tracking-normal text-[#2d261f] md:text-base md:text-slate-800">我的时间线</span>
          <LeafIcon size={16} className="text-emerald-500" />
        </div>

        {/* Sorting Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowSortMenu(!showSortMenu)}
            className="flex items-center gap-1 text-xs font-bold text-blue-500 hover:text-blue-600 transition-colors duration-300 select-none cursor-pointer focus:outline-none"
          >
            {sortOrder === "latest" ? "最新" : "最早"}
            <span className={`text-[10px] transition-transform duration-300 ${showSortMenu ? "rotate-180" : ""}`}>▼</span>
          </button>

          {showSortMenu && (
            <div className="absolute right-0 mt-2 w-28 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-100 shadow-xl py-1.5 z-30 animate-fadeIn">
              <button
                onClick={() => {
                  setSortOrder("latest")
                  setShowSortMenu(false)
                }}
                className={`w-full px-4 py-2 text-left text-xs font-semibold transition-colors duration-300 ${
                  sortOrder === "latest"
                    ? "bg-blue-50/50 text-blue-600 font-bold"
                    : "text-slate-500 hover:bg-slate-50/80 hover:text-slate-800"
                }`}
              >
                最新时间
              </button>
              <button
                onClick={() => {
                  setSortOrder("oldest")
                  setShowSortMenu(false)
                }}
                className={`w-full px-4 py-2 text-left text-xs font-semibold transition-colors duration-300 ${
                  sortOrder === "oldest"
                    ? "bg-blue-50/50 text-blue-600 font-bold"
                    : "text-slate-500 hover:bg-slate-50/80 hover:text-slate-800"
                }`}
              >
                最早时间
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Events List */}
      {sortedEvents.length > 0 ? (
        <div className="space-y-2.5 pb-4 md:space-y-3.5 md:pb-6">
          {sortedEvents.map((event) => (
            <TimelineItem key={event.id} event={event} onDelete={onDelete} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-100 bg-white/50 p-5 py-12 text-center md:rounded-3xl md:p-6 md:py-16">
          <span className="text-3xl mb-3">🍃</span>
          <p className="text-slate-400 text-sm font-semibold mb-1">{searchQuery ? "未找到匹配的时间事件" : "还没有记录的时间事件"}</p>
          <p className="text-slate-300 text-xs">{searchQuery ? "请尝试更改搜索词" : "在上方输入标题并保存以开始记录"}</p>
        </div>
      )}
    </div>
  )
}
export default TimelineList
