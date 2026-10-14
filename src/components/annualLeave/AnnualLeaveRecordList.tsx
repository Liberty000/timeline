import type { AnnualLeaveRecord } from "../../contracts/annualLeave"
import { Icon } from "../Icon"
import { formatLeaveDate, monthFromDate, todayKey } from "./dateUtils"

interface AnnualLeaveRecordListProps {
  records: AnnualLeaveRecord[]
  onEdit: (record: AnnualLeaveRecord) => void
}

export function AnnualLeaveRecordList({ records, onEdit }: AnnualLeaveRecordListProps) {
  const currentDate = todayKey()

  if (records.length === 0) {
    return (
      <div className="grid min-h-72 place-items-center rounded-card border border-dashed border-line bg-paper/60 p-8 text-center">
        <div>
          <span aria-hidden="true" className="text-4xl">
            🍃
          </span>
          <h3 className="mt-3 font-bold text-ink">这一年还没有休息记录</h3>
          <p className="mt-1 text-sm leading-6 text-subtle-ink">从左侧月历选择日期，为这一年留下一点松弛的痕迹。</p>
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
      className="rounded-card border border-line/80 bg-paper/90 p-4 shadow-card sm:p-6"
    >
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-bluebird">ANNUAL LOG</p>
          <h2 id="records-heading" className="mt-1 text-xl font-bold text-ink">
            休息记录
          </h2>
          <span className="mt-0.5 block text-xs text-subtle-ink">点击月份展开详细记录</span>
        </div>
        <span className="text-xs font-semibold text-subtle-ink">共 {records.length} 条</span>
      </div>

      <div className="space-y-2.5">
        {[...groups.entries()].map(([month, monthRecords]) => {
          const monthTotalDays = monthRecords.reduce((total, record) => total + record.day_count, 0)
          const monthFuturePlannedDays = monthRecords.reduce(
            (total, record) => total + (record.leave_date > currentDate ? record.day_count : 0),
            0
          )

          return (
            <details key={month} className="group rounded-card-sm border border-line/60 bg-paper/55 open:bg-paper/85">
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-card-sm px-4 py-3.5 text-sm transition hover:bg-sage/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine [&::-webkit-details-marker]:hidden">
                <h3 className="font-bold text-ink">{month} 月</h3>
                <span className="h-px flex-1 bg-gradient-to-r from-line to-transparent" aria-hidden="true" />
                <span className="flex shrink-0 items-baseline gap-1 whitespace-nowrap font-bold tabular-nums">
                  {monthFuturePlannedDays > 0 && <span className="text-xs text-pine">（预定 {monthFuturePlannedDays} 天）</span>}
                  <span className="text-bluebird">共 {monthTotalDays} 天</span>
                </span>
                <Icon name="chevron-right" size={18} className="shrink-0 text-pine-muted transition-transform duration-200 group-open:rotate-90" />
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
                        className="group flex w-full items-center gap-3 rounded-card-sm border border-line/40 bg-paper px-3 py-3 text-left shadow-float transition hover:-translate-y-0.5 hover:border-pine-line hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                      >
                        <span
                          className={`grid size-11 shrink-0 place-items-center rounded-tile text-lg font-bold ${record.day_count === 1 ? "bg-sage text-pine" : "bg-lilac-soft text-lilac"}`}
                        >
                          {Number(record.leave_date.slice(8, 10))}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold text-ink">{formatLeaveDate(record.leave_date)}</span>
                        </span>
                        {isFutureRecord && (
                          <span className="rounded-full border border-line bg-sage px-2.5 py-1 text-xs font-bold text-pine">
                            预定
                          </span>
                        )}
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-bold ${record.day_count === 1 ? "border-pine-line bg-sage/70 text-pine" : "border-lilac-line bg-lilac-soft text-lilac"}`}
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
