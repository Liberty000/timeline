import React from "react"
import type { TimelineEvent } from "../types"
import { Icon } from "./Icon"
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
        <div className="flex items-center gap-1.5 text-ink">
          <span className="cute-display text-xl font-bold tracking-normal md:text-base">我的时间线</span>
          <Icon name="leaf" size={16} className="text-pine" />
        </div>

        {/* Sorting Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowSortMenu(!showSortMenu)}
            className="flex cursor-pointer select-none items-center gap-1 text-xs font-bold text-bluebird transition-colors duration-300 hover:text-lilac focus-visible:outline-2 focus-visible:outline-bluebird"
          >
            {sortOrder === "custom" ? "自定义" : sortOrder === "latest" ? "最新" : "最早"}
            <span className={`text-[10px] transition-transform duration-300 ${showSortMenu ? "rotate-180" : ""}`}>▼</span>
          </button>

          {showSortMenu && (
            <div className="absolute right-0 z-30 mt-2 w-28 animate-fadeIn rounded-2xl border border-line bg-paper py-1.5 shadow-xl">
              <button
                onClick={() => {
                  setSortOrder("custom")
                  setShowSortMenu(false)
                }}
                className={`w-full px-4 py-2 text-left text-xs font-semibold transition-colors duration-300 ${
                  sortOrder === "custom"
                    ? "bg-sage text-pine-deep font-bold"
                    : "text-muted-ink hover:bg-sage/60 hover:text-ink"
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
                    ? "bg-sage text-pine-deep font-bold"
                    : "text-muted-ink hover:bg-sage/60 hover:text-ink"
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
                    ? "bg-sage text-pine-deep font-bold"
                    : "text-muted-ink hover:bg-sage/60 hover:text-ink"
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
                onPointerDown={() => setDragEnabledIndex(index)}
                onPointerUp={() => setDragEnabledIndex(null)}
                className="flex w-8 shrink-0 cursor-grab select-none items-center justify-center border-r border-line bg-sage/40 text-muted-ink/60 transition-all duration-300 hover:bg-sage hover:text-ink active:cursor-grabbing"
                title="按住拖拽排序"
              >
                <Icon name="grip-vertical" size={22} />
              </div>
            ) : null
            return (
              <div
                key={event.id}
                draggable={isDragEnabled && dragEnabledIndex === index}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`transition-all duration-300 ${draggedIndex === index ? "opacity-30 scale-[0.98]" : ""}`}
              >
                <TimelineItem event={event} onEdit={onEdit} dragHandle={dragHandle} />
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white/50 p-5 py-12 text-center md:rounded-3xl md:p-6 md:py-16">
          <span className="text-3xl mb-3">🍃</span>
          <p className="mb-1 text-sm font-semibold text-muted-ink">{searchQuery ? "未找到匹配的时间事件" : "还没有记录的时间事件"}</p>
          <p className="text-xs text-muted-ink/80">{searchQuery ? "请尝试更改搜索词" : "在上方输入标题并保存以开始记录"}</p>
        </div>
      )}
    </div>
  )
}
export default TimelineList
