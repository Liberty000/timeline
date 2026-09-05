import React from "react"
import type { AnnualLeaveDayCount, AnnualLeaveInput, AnnualLeaveRecord } from "../../contracts/annualLeave"
import { ChevronLeftIcon, ChevronRightIcon } from "../Icons"
import { monthName, toDateKey, todayKey, WEEKDAY_LABELS } from "./dateUtils"

interface AnnualLeaveCalendarProps {
  year: number
  month: number
  records: AnnualLeaveRecord[]
  pending: AnnualLeaveInput[]
  pendingDeletions: AnnualLeaveRecord[]
  onMonthChange: (month: number) => void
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
    return "border-rose-200 bg-rose-50 text-rose-500 line-through decoration-2 hover:bg-rose-100"
  }
  if (isPending) {
    return "border-sky-400 bg-sky-500 text-white shadow-md shadow-sky-100 hover:bg-sky-600"
  }
  if (dayCount === 1) {
    return `${isFutureRecord ? "border-dashed border-sky-300" : "border-[#c9e9da]"} bg-[#e7f5ee] text-[#347258] hover:bg-[#dcefe5]`
  }
  if (dayCount === 0.5) {
    return `${isFutureRecord ? "border-dashed border-sky-300" : "border-amber-300"} bg-amber-100 text-amber-900 hover:bg-amber-200`
  }
  if (isToday) {
    return "border-sky-400 bg-white text-sky-700 ring-2 ring-sky-100 hover:bg-sky-50"
  }
  return "border-transparent bg-white/70 text-slate-700 hover:border-emerald-200 hover:bg-emerald-50"
}

export function AnnualLeaveCalendar({
  year,
  month,
  records,
  pending,
  pendingDeletions,
  onMonthChange,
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

  return (
    <section
      aria-labelledby="calendar-heading"
      className="rounded-[1.75rem] border border-white/80 bg-white/82 p-4 shadow-[0_20px_55px_rgba(79,111,95,0.12)] backdrop-blur-xl sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="上一个月"
          disabled={month === 0}
          onClick={() => {
            setIsMonthPickerOpen(false)
            onMonthChange(month - 1)
          }}
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-[#c9e9da] bg-[#eef8f3] text-[#5f987d] shadow-[0_4px_12px_rgba(92,145,119,0.1)] transition hover:-translate-y-0.5 hover:border-[#afdcc6] hover:bg-[#e4f3eb] hover:text-[#477c63] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:translate-y-0"
        >
          <ChevronLeftIcon size={23} className="block" />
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
              className="group inline-flex min-w-24 items-center justify-center gap-1.5 rounded-xl border border-[#c9e9da] bg-[#eef8f3] px-3 py-1.5 text-xl font-bold tracking-tight text-[#3f735a] shadow-sm transition hover:border-[#afdcc6] hover:bg-[#e4f3eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70a98e] focus-visible:ring-offset-2"
            >
              {monthName(month)}
              <span
                aria-hidden="true"
                className={`text-xl leading-none text-[#70a98e] transition-transform duration-200 ${isMonthPickerOpen ? "rotate-180" : ""}`}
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
              className="absolute left-1/2 top-full z-30 mt-3 w-72 -translate-x-1/2 rounded-3xl border border-emerald-100 bg-white/96 p-3 shadow-[0_20px_50px_rgba(49,92,73,0.2)] backdrop-blur-xl"
            >
              <div className="mb-2 flex items-center justify-between px-2 py-1">
                <span className="text-xs font-bold tracking-[0.18em] text-emerald-600">选择月份</span>
                <span className="text-xs font-semibold text-slate-400">{year} 年</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {Array.from({ length: 12 }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-current={index === month ? "true" : undefined}
                    onClick={() => selectMonth(index)}
                    className={`rounded-2xl px-3 py-2.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                      index === month
                        ? "bg-[#e7f5ee] text-[#347258] shadow-sm ring-1 ring-[#c9e9da]"
                        : "text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"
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
          disabled={month === 11}
          onClick={() => {
            setIsMonthPickerOpen(false)
            onMonthChange(month + 1)
          }}
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-[#c9e9da] bg-[#eef8f3] text-[#5f987d] shadow-[0_4px_12px_rgba(92,145,119,0.1)] transition hover:-translate-y-0.5 hover:border-[#afdcc6] hover:bg-[#e4f3eb] hover:text-[#477c63] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:translate-y-0"
        >
          <ChevronRightIcon size={23} className="block" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5" aria-label={`${year} 年 ${month + 1} 月月历`}>
        {WEEKDAY_LABELS.map((weekday, index) => (
          <div
            key={weekday}
            aria-hidden="true"
            className={`pb-2 text-center text-xs font-bold ${index > 4 ? "text-rose-400" : "text-slate-400"}`}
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
              className={`relative aspect-square min-h-10 rounded-2xl border text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${dayStateClasses(record?.day_count, isPending, isPendingDeletion, isFutureRecord, calendarDay.date === currentDate)}`}
            >
              {calendarDay.day}
              {isFutureDate && (record || isPending) && (
                <span className="absolute right-0.5 top-0.5 grid size-3.5 place-items-center rounded-full bg-sky-100 text-[8px] font-bold leading-none text-sky-600 shadow-sm">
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
        className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500"
        aria-label="月历图例"
      >
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#a9d8c3]" />
          全天
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-amber-300" />
          半天
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-sky-500" />
          待保存
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-rose-200" />
          待删除
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded border border-dashed border-sky-400 bg-sky-50" />
          未来预定
        </span>
      </div>
    </section>
  )
}
