import React from "react"
import type { TimelineEvent } from "../types"
import { GripVerticalIcon, LeafIcon } from "./Icons"
import TimelineItem from "./TimelineItem"

interface TimelineListProps {
  events: TimelineEvent[]
  searchQuery: string
  onEdit: (event: TimelineEvent) => void
  onReorder: (reorderedEvents: TimelineEvent[]) => Promise<void>
}

export const TimelineList: React.FC<TimelineListProps> = ({ events, searchQuery, onEdit, onReorder }) => {
  const [localEvents, setLocalEvents] = React.useState<TimelineEvent[]>(events)
  const [prevEvents, setPrevEvents] = React.useState<TimelineEvent[]>(events)
  const [draggedIndex, setDraggedIndex] = React.useState<number | null>(null)
  const [dragEnabledIndex, setDragEnabledIndex] = React.useState<number | null>(null)
  const [sortOrder, setSortOrder] = React.useState<"custom" | "latest" | "oldest">("custom")
  const [showSortMenu, setShowSortMenu] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)

  // Sync localEvents with events prop when it changes (React recommended pattern)
  if (events !== prevEvents) {
    setPrevEvents(events)
    setLocalEvents(events)
  }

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

  // Drag and Drop handlers
  const isDragEnabled = sortOrder === "custom" && !searchQuery.trim()

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === index) return

    const updated = [...localEvents]
    const [draggedItem] = updated.splice(draggedIndex, 1)
    if (draggedItem) {
      updated.splice(index, 0, draggedItem)
      setDraggedIndex(index)
      setLocalEvents(updated)
    }
  }

  const handleDragEnd = async () => {
    setDraggedIndex(null)
    setDragEnabledIndex(null)
    const orderChanged = localEvents.some((evt, idx) => evt.id !== events[idx]?.id)
    if (orderChanged) {
      void onReorder(localEvents)
    }
  }

  // Filter events based on search query (title)
  const filteredEvents = React.useMemo(() => {
    if (!searchQuery.trim()) return localEvents

    const query = searchQuery.toLowerCase().trim()
    return localEvents.filter((event) => [event.title.toLowerCase(), (event.notes || "").toLowerCase()].some((v) => v.includes(query)))
  }, [localEvents, searchQuery])

  // Sort events
  const sortedEvents = React.useMemo(() => {
    if (sortOrder === "custom") {
      // In custom mode, localEvents maintains the drag-and-drop order, so filteredEvents is already correctly ordered
      return filteredEvents
    }
    return [...filteredEvents].sort((a, b) => {
      if (sortOrder === "latest") {
        return b.date.localeCompare(a.date) // Newest first
      } else {
        return a.date.localeCompare(b.date) // Oldest first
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
            {sortOrder === "custom" ? "自定义" : sortOrder === "latest" ? "最新" : "最早"}
            <span className={`text-[10px] transition-transform duration-300 ${showSortMenu ? "rotate-180" : ""}`}>▼</span>
          </button>

          {showSortMenu && (
            <div className="absolute right-0 mt-2 w-28 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-100 shadow-xl py-1.5 z-30 animate-fadeIn">
              <button
                onClick={() => {
                  setSortOrder("custom")
                  setShowSortMenu(false)
                }}
                className={`w-full px-4 py-2 text-left text-xs font-semibold transition-colors duration-300 ${
                  sortOrder === "custom"
                    ? "bg-blue-50/50 text-blue-600 font-bold"
                    : "text-slate-500 hover:bg-slate-50/80 hover:text-slate-800"
                }`}
              >
                自定义排序
              </button>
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
          {sortedEvents.map((event, index) => {
            const dragHandle = isDragEnabled ? (
              <div
                onMouseDown={() => setDragEnabledIndex(index)}
                onMouseLeave={() => setDragEnabledIndex(null)}
                onMouseUp={() => setDragEnabledIndex(null)}
                className="flex items-center justify-center shrink-0 w-8 bg-slate-50/40 hover:bg-slate-100/60 border-r border-slate-100/40 text-slate-350 hover:text-slate-500 cursor-grab active:cursor-grabbing transition-all duration-300 select-none"
                title="按住拖拽排序"
              >
                <GripVerticalIcon size={16} />
              </div>
            ) : null
            return (
              <div
                key={event.id}
                draggable={isDragEnabled && dragEnabledIndex === index}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`transition-all duration-300 ${draggedIndex === index ? "opacity-30 scale-[0.97]" : ""}`}
              >
                <TimelineItem event={event} onEdit={onEdit} dragHandle={dragHandle} />
              </div>
            )
          })}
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
