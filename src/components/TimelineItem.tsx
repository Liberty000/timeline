import React from "react"
import constellation from "../assets/icons/constellation.svg?url&no-inline"
import type { TimelineEvent } from "../types"
import { calculateDateDifference, calculateTotalDaysDifference, formatChineseDate } from "../utils/date"
import { Icon } from "./Icon"

interface TimelineItemProps {
  event: TimelineEvent
  onEdit: (event: TimelineEvent) => void
  dragHandle?: React.ReactNode
}

export const TimelineItem: React.FC<TimelineItemProps> = ({ event, onEdit, dragHandle }) => {
  // Calculate elapsed time (or remaining time if in future)
  const { years, months, days, isFuture } = calculateDateDifference(event.date, event.stop_date)
  const totalDays = calculateTotalDaysDifference(event.date, event.stop_date)

  // Define styling themes based on tag (default fallback for custom tags)
  const theme = {
    gradient: "from-white via-paper to-sage/60",
    cardBorder: "border-line/80 hover:border-pine/25",
    shadow: "hover:shadow-pine/10",
  }

  const isToday = years === 0 && months === 0 && days === 0

  const durationParts: string[] = []
  if (!isToday) {
    if (isFuture) {
      durationParts.push("剩余")
    }
    if (years > 0) {
      durationParts.push(`${years}年`)
    }
    if (months > 0) {
      durationParts.push(`${months}月`)
    }
    durationParts.push(`${days}天`)
  }

  return (
    <div
      className={`group relative flex items-stretch overflow-hidden rounded-[1.2rem] border bg-linear-to-br ${theme.gradient} ${theme.cardBorder} shadow-[0_8px_20px_rgba(38,65,51,0.07)] transition-all duration-500 select-none hover:shadow-md ${theme.shadow} md:rounded-3xl`}
    >
      {/* Left Vertical Drag Handle Bar */}
      {dragHandle}

      {/* Main Content (padded internally) */}
      <div className="flex-1 relative flex flex-col gap-2.5 p-3.5 md:gap-3.5 md:p-5 min-w-0">
        {/* Background Graphic Decor */}
        <img src={constellation} alt="" className="pointer-events-none absolute bottom-0 right-9 -z-10 h-16 w-32 opacity-20" />

        {/* Top Half: Info & Duration/Action */}
        <div className="z-10 flex w-full items-center justify-between gap-3 md:gap-4">
          {/* Left basic info */}
          <div className="min-w-0 flex-1">
            <h4 className="min-w-0 wrap-break-word text-base font-bold leading-snug text-ink md:text-lg">{event.title}</h4>
            <p className="mt-0.5 text-xs font-bold leading-snug text-muted-ink md:text-sm">{formatChineseDate(event.date)}</p>
            {event.stop_date && (
              <p className="mt-0.5 text-xs font-medium leading-snug text-slate-400 md:text-sm">
                停止于 {formatChineseDate(event.stop_date)}
              </p>
            )}
          </div>

          {/* Right duration and action */}
          <div className="flex shrink-0 items-center gap-2 select-text md:gap-3.5">
            <div className="flex min-w-0 flex-col items-end">
              {isToday ? (
                <span className="inline-flex items-center rounded-full bg-bluebird-soft px-2.5 py-0.5 text-xs font-bold text-bluebird ring-1 ring-inset ring-bluebird-line">
                  当天
                </span>
              ) : (
                <>
                  <span className="inline-flex items-baseline whitespace-nowrap text-base font-black leading-none tracking-tight text-ink md:text-xl">
                    {durationParts.map((part, i) => {
                      const num = part.match(/\d+/)
                      const unit = part.replace(/\d+/, "")
                      return num ? (
                        <span key={i} className="inline-flex items-baseline mr-0.5 md:mr-1.5">
                          <span className="text-xl font-black leading-none text-bluebird md:text-2xl">{num[0]}</span>
                          <span className="ml-0.5 text-[11px] font-bold leading-none text-slate-500 md:text-slate-400">{unit}</span>
                        </span>
                      ) : (
                        <span key={i} className="mr-1 text-xs font-bold leading-none text-slate-500 md:text-sm">
                          {part}
                        </span>
                      )
                    })}
                  </span>
                  <span className="mt-1 inline-flex items-baseline gap-0.5 rounded-full bg-bluebird-soft/70 px-2 py-0.5 text-[10px] font-bold leading-none text-bluebird/80 ring-1 ring-inset ring-bluebird-line/80 md:text-xs">
                    <span className="text-bluebird">{totalDays}</span>
                    <span>天</span>
                  </span>
                </>
              )}
            </div>

            {/* Action button (Open edit/details modal) */}
            <div className="flex items-center justify-center shrink-0 w-8 h-8">
              <button
                onClick={() => onEdit(event)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-sage text-pine shadow-inner transition-all duration-300 hover:bg-line active:scale-90"
                title="查看与编辑"
              >
                <Icon name="pencil" size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Half: Notes (Spans across the full width) */}
        {event.notes && (
          <div className="z-10 border-t border-slate-100/60 pt-2 mt-0.5 select-text">
            <p className="text-xs text-slate-500 font-medium leading-relaxed wrap-break-word whitespace-pre-wrap">{event.notes}</p>
          </div>
        )}
      </div>
    </div>
  )
}
export default TimelineItem
