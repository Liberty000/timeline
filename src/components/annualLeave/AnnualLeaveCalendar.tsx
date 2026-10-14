import React from "react"
import type { AnnualLeaveDayCount, AnnualLeaveInput, AnnualLeaveRecord } from "../../contracts/annualLeave"
import { Icon } from "../Icon"
import { monthName, toDateKey, todayKey, WEEKDAY_LABELS } from "./dateUtils"

interface AnnualLeaveCalendarProps {
  year: number
  month: number
  records: AnnualLeaveRecord[]
  pending: AnnualLeaveInput[]
  pendingDeletions: AnnualLeaveRecord[]
  onMonthChange: (month: number) => void
  onPrevMonth?: () => void
  onNextMonth?: () => void
  onSelectDate: (date: string) => void
  onToggleDelete: (record: AnnualLeaveRecord) => void
}

interface CalendarDay {
  day: number
  date: string
}

function buildCalendarDays(year: number, month: number): Array<CalendarDay | null> {
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: Array<CalendarDay | null> = Array.from({ length: firstWeekday }, () => null)

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, date: toDateKey(year, month, day) })
  }
  while (cells.length % 7 !== 0) {
    cells.push(null)
  }
  return cells
}

function dayStateClasses(
  dayCount: AnnualLeaveDayCount | undefined,
  isPending: boolean,
  isPendingDeletion: boolean,
  isFutureRecord: boolean,
  isToday: boolean
) {
  if (isPendingDeletion) {
    return "border-danger-line bg-danger-soft text-danger line-through decoration-2 hover:bg-danger-line/30"
  }
  if (isPending) {
    return "border-pine bg-pine text-white shadow-pine hover:bg-pine-deep"
  }
  if (dayCount === 1) {
    return `${isFutureRecord ? "border-dashed border-pine/40" : "border-pine-line"} bg-sage text-pine hover:bg-pine-tint`
  }
  if (dayCount === 0.5) {
    return `${isFutureRecord ? "border-dashed" : "border-solid"} border-lilac-line bg-lilac-soft text-lilac hover:bg-lilac-line/60`
  }
  if (isToday) {
    return "border-pine/50 bg-sage/60 text-pine-deep ring-2 ring-sage hover:bg-sage"
  }
  return "border-line bg-transparent text-ink hover:border-pine-line hover:bg-sage/65"
}

export function AnnualLeaveCalendar({
  year,
  month,
  records,
  pending,
  pendingDeletions,
  onMonthChange,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
  onToggleDelete,
}: AnnualLeaveCalendarProps) {
  const [isMonthPickerOpen, setIsMonthPickerOpen] = React.useState(false)
  const monthPickerRef = React.useRef<HTMLDivElement>(null)
  const monthTriggerRef = React.useRef<HTMLButtonElement>(null)
  const days = buildCalendarDays(year, month)
  const recordsByDate = new Map(records.map((record) => [record.leave_date, record]))
  const pendingDates = new Set(pending.map((record) => record.leave_date))
  const pendingDeletionIds = new Set(pendingDeletions.map((record) => record.id))
  const currentDate = todayKey()

  React.useEffect(() => {
    if (!isMonthPickerOpen) {
      return
    }

    monthPickerRef.current?.querySelector<HTMLButtonElement>("[aria-current='true']")?.focus()

    function closeOnOutsideClick(event: PointerEvent) {
      const target = event.target
      if (target instanceof Node && !monthPickerRef.current?.contains(target) && !monthTriggerRef.current?.contains(target)) {
        setIsMonthPickerOpen(false)
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMonthPickerOpen(false)
        monthTriggerRef.current?.focus()
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick)
    document.addEventListener("keydown", closeOnEscape)
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick)
      document.removeEventListener("keydown", closeOnEscape)
    }
  }, [isMonthPickerOpen])

  function selectMonth(nextMonth: number) {
    onMonthChange(nextMonth)
    setIsMonthPickerOpen(false)
    monthTriggerRef.current?.focus()
  }

  function handlePrev() {
    setIsMonthPickerOpen(false)
    if (onPrevMonth) {
      onPrevMonth()
    } else {
      onMonthChange(month - 1)
    }
  }

  function handleNext() {
    setIsMonthPickerOpen(false)
    if (onNextMonth) {
      onNextMonth()
    } else {
      onMonthChange(month + 1)
    }
  }

  return (
    <section
      aria-labelledby="calendar-heading"
      className="rounded-card border border-line/80 bg-paper/90 p-4 shadow-card sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="上一个月"
          disabled={year <= 1900 && month === 0}
          onClick={handlePrev}
          className="flex size-11 shrink-0 items-center justify-center rounded-tile border border-pine-line bg-sage text-pine-muted shadow-soft transition hover:-translate-y-0.5 hover:bg-pine-tint hover:text-pine-deep active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:translate-y-0"
        >
          <Icon name="chevron-left" size={23} className="block" />
        </button>
        <div className="relative flex items-center gap-2 text-center">
          <h2 id="calendar-heading">
            <button
              ref={monthTriggerRef}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={isMonthPickerOpen}
              aria-controls="month-picker"
              onClick={() => setIsMonthPickerOpen((isOpen) => !isOpen)}
              className="group inline-flex min-w-24 items-center justify-center gap-1.5 rounded-tag border border-pine-line bg-sage px-3 py-1.5 text-xl font-bold tracking-tight text-pine shadow-soft transition hover:bg-pine-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2"
            >
              {monthName(month)}
              <span
                aria-hidden="true"
                className={`text-xl leading-none text-pine-muted transition-transform duration-200 ${isMonthPickerOpen ? "rotate-180" : ""}`}
              >
                ▾
              </span>
            </button>
          </h2>

          {isMonthPickerOpen && (
            <div
              id="month-picker"
              ref={monthPickerRef}
              role="dialog"
              aria-label={`${year} 年月份快捷选择`}
              className="absolute left-1/2 top-full z-30 mt-3 w-72 -translate-x-1/2 rounded-card-sm border border-pine-line bg-paper p-3 shadow-modal"
            >
              <div className="mb-2 flex items-center justify-between px-2 py-1">
                <span className="text-xs font-bold tracking-[0.18em] text-bluebird">选择月份</span>
                <span className="text-xs font-semibold text-subtle-ink">{year} 年</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {Array.from({ length: 12 }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-current={index === month ? "true" : undefined}
                    onClick={() => selectMonth(index)}
                    className={`rounded-tag px-3 py-2.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                      index === month
                        ? "bg-sage text-pine shadow-soft ring-1 ring-pine-line"
                        : "text-muted-ink hover:bg-sage/65 hover:text-pine"
                    }`}
                  >
                    {index + 1} 月
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <button
          type="button"
          aria-label="下一个月"
          disabled={year >= 9999 && month === 11}
          onClick={handleNext}
          className="flex size-11 shrink-0 items-center justify-center rounded-tile border border-pine-line bg-sage text-pine-muted shadow-soft transition hover:-translate-y-0.5 hover:bg-pine-tint hover:text-pine-deep active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:translate-y-0"
        >
          <Icon name="chevron-right" size={23} className="block" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2" aria-label={`${year} 年 ${month + 1} 月 月历`}>
        {WEEKDAY_LABELS.map((weekday, index) => (
          <div
            key={weekday}
            aria-hidden="true"
            className={`pb-2 text-center text-xs font-bold ${index > 4 ? "text-danger/80" : "text-subtle-ink"}`}
          >
            {weekday}
          </div>
        ))}
        {days.map((calendarDay, index) => {
          if (!calendarDay) {
            return <div key={`empty-${index}`} aria-hidden="true" />
          }

          const record = recordsByDate.get(calendarDay.date)
          const isPending = pendingDates.has(calendarDay.date)
          const isPendingDeletion = record ? pendingDeletionIds.has(record.id) : false
          const isFutureDate = calendarDay.date > currentDate
          const isFutureRecord = Boolean(record && isFutureDate)
          const pendingRecord = pending.find((item) => item.leave_date === calendarDay.date)
          const stateLabel = isPendingDeletion
            ? `${isFutureRecord ? "未来预定，" : ""}待删除，再次点击可撤销`
            : pendingRecord
              ? `${isFutureDate ? "未来预定，" : ""}待保存，${pendingRecord.day_count === 1 ? "全天" : "半天"}`
              : record
                ? `${isFutureRecord ? "未来预定，" : ""}已记录，${record.day_count === 1 ? "全天" : "半天"}`
                : "未记录"

          return (
            <button
              key={calendarDay.date}
              type="button"
              aria-label={`${calendarDay.date}，${stateLabel}`}
              aria-pressed={isPending || isPendingDeletion}
              onClick={() => (record ? onToggleDelete(record) : onSelectDate(calendarDay.date))}
              className={`relative aspect-5/4 min-h-10 rounded-tile border text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2 ${dayStateClasses(record?.day_count, isPending, isPendingDeletion, isFutureRecord, calendarDay.date === currentDate)}`}
            >
              {calendarDay.day}
              {isFutureDate && (record || isPending) && (
                <span
                  className="absolute right-0 top-0 grid w-5 h-3.5 place-items-center rounded-bl-badge rounded-tr-card-sm border-b border-l border-pine/25 bg-sage text-[8px]
                            leading-none text-pine sm:size-5 sm:rounded-bl-badge sm:text-[10px]"
                >
                  预
                </span>
              )}
              {(record || isPending) && (
                <span className="absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-current opacity-60" />
              )}
            </button>
          )
        })}
      </div>

      <div
        className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-line/60 pt-4 text-xs font-medium text-muted-ink"
        aria-label="月历图例"
      >
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-pine-line" />
          全天
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-lilac" />
          半天
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-pine" />
          待保存
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-danger-line" />
          待删除
        </span>
      </div>
    </section>
  )
}
