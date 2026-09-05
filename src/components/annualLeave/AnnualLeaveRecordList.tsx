import type { AnnualLeaveRecord } from "../../contracts/annualLeave"
import { ChevronRightIcon } from "../Icons"
import { formatLeaveDate, monthFromDate, todayKey } from "./dateUtils"

interface AnnualLeaveRecordListProps {
  records: AnnualLeaveRecord[]
  onEdit: (record: AnnualLeaveRecord) => void
}

export function AnnualLeaveRecordList({ records, onEdit }: AnnualLeaveRecordListProps) {
  const currentDate = todayKey()

  if (records.length === 0) {
    return (
      <div className="grid min-h-72 place-items-center rounded-[1.75rem] border border-dashed border-slate-200 bg-white/60 p-8 text-center">
        <div>
          <span aria-hidden="true" className="text-4xl">
            🍃
          </span>
          <h3 className="mt-3 font-bold text-slate-700">这一年还没有休息记录</h3>
          <p className="mt-1 text-sm leading-6 text-slate-400">从左侧月历选择日期，为这一年留下一点松弛的痕迹。</p>
        </div>
      </div>
    )
  }

  const groups = records.reduce((result, record) => {
    const month = monthFromDate(record.leave_date)
    const monthRecords = result.get(month) ?? []
    monthRecords.push(record)
    result.set(month, monthRecords)
    return result
  }, new Map<number, AnnualLeaveRecord[]>())

  return (
    <section
      aria-labelledby="records-heading"
      className="rounded-[1.75rem] border border-white/80 bg-white/76 p-4 shadow-[0_20px_55px_rgba(79,111,95,0.1)] backdrop-blur-xl sm:p-6"
    >
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-emerald-600">ANNUAL LOG</p>
          <h2 id="records-heading" className="mt-1 text-xl font-bold text-slate-800">
            休息记录
          </h2>
          <span className="mt-0.5 block text-xs text-slate-400">点击月份展开详细记录</span>
        </div>
        <span className="text-xs font-semibold text-slate-400">共 {records.length} 条</span>
      </div>

      <div className="space-y-2.5">
        {[...groups.entries()].map(([month, monthRecords]) => {
          const monthTotalDays = monthRecords.reduce((total, record) => total + record.day_count, 0)
          const monthFuturePlannedDays = monthRecords.reduce(
            (total, record) => total + (record.leave_date > currentDate ? record.day_count : 0),
            0
          )

          return (
            <details key={month} className="group rounded-2xl border border-slate-100 bg-white/55 open:bg-white/80">
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl px-4 py-3.5 text-sm transition hover:bg-[#f0f9f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 [&::-webkit-details-marker]:hidden">
                <h3 className="font-bold text-slate-700">{month} 月</h3>
                <span className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent" aria-hidden="true" />
                <span className="flex shrink-0 items-baseline gap-1 whitespace-nowrap font-bold tabular-nums">
                  {monthFuturePlannedDays > 0 && <span className="text-xs text-sky-600">（预定 {monthFuturePlannedDays} 天）</span>}
                  <span className="text-[#4a8168]">共 {monthTotalDays} 天</span>
                </span>
                <ChevronRightIcon size={18} className="shrink-0 text-[#70a98e] transition-transform duration-200 group-open:rotate-90" />
              </summary>
              <ul className="space-y-2 px-2 pb-2">
                {monthRecords.map((record) => {
                  const isFutureRecord = record.leave_date > currentDate

                  return (
                    <li key={record.id}>
                      <button
                        type="button"
                        onClick={() => onEdit(record)}
                        aria-label={`编辑 ${record.leave_date} 的${isFutureRecord ? "未来预定，" : ""}${record.day_count === 1 ? "全天" : "半天"}记录`}
                        className="group flex w-full items-center gap-3 rounded-2xl border border-transparent bg-white px-3 py-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-100 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      >
                        <span
                          className={`grid size-11 shrink-0 place-items-center rounded-2xl text-lg font-bold ${record.day_count === 1 ? "bg-[#e7f5ee] text-[#3f7d62]" : "bg-amber-100 text-amber-700"}`}
                        >
                          {Number(record.leave_date.slice(8, 10))}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold text-slate-700">{formatLeaveDate(record.leave_date)}</span>
                        </span>
                        {isFutureRecord && (
                          <span className="rounded-full border border-sky-100 bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-600">
                            预定
                          </span>
                        )}
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-bold ${record.day_count === 1 ? "border-[#d4ecdf] bg-[#f0f9f5] text-[#4a8168]" : "border-amber-100 bg-amber-50 text-amber-700"}`}
                        >
                          {record.day_count === 1 ? "全天" : "半天"}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </details>
          )
        })}
      </div>
    </section>
  )
}
