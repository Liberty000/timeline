import type { AnnualLeaveInput, AnnualLeaveRecord } from "../../contracts/annualLeave"
import { formatLeaveDate } from "./dateUtils"

interface PendingLeavePanelProps {
  records: AnnualLeaveInput[]
  deletions: AnnualLeaveRecord[]
  isSaving: boolean
  errorMessage: string
  onToggle: (date: string) => void
  onRemove: (date: string) => void
  onRestoreDeletion: (id: string) => void
  onCancelAll: () => void
  onSave: () => void
}

export function PendingLeavePanel({
  records,
  deletions,
  isSaving,
  errorMessage,
  onToggle,
  onRemove,
  onRestoreDeletion,
  onCancelAll,
  onSave,
}: PendingLeavePanelProps) {
  const changeCount = records.length + deletions.length

  if (changeCount === 0) {
    return (
      <div className="mt-4 rounded-3xl border border-dashed border-emerald-200 bg-emerald-50/55 px-5 py-4 text-sm leading-6 text-emerald-800">
        点击空白日期可添加休息记录；点击已记录日期会将其标记为待删除。
      </div>
    )
  }

  return (
    <section aria-labelledby="pending-heading" className="mt-4 rounded-3xl border border-sky-100 bg-white/88 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 id="pending-heading" className="font-bold text-slate-800">
            待变更 · {changeCount} 个日期
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            {records.length > 0 && `新增 ${records.length} 条`}
            {records.length > 0 && deletions.length > 0 && " · "}
            {deletions.length > 0 && `删除 ${deletions.length} 条`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={isSaving}
            onClick={onCancelAll}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            取消全部
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={onSave}
            className="rounded-full bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-md shadow-sky-100 transition hover:bg-sky-600 disabled:cursor-wait disabled:opacity-60"
          >
            {isSaving ? "保存中…" : "保存全部"}
          </button>
        </div>
      </div>

      <ul className="mt-3 space-y-2">
        {records.map((record) => (
          <li key={record.leave_date} className="flex flex-wrap items-center gap-2 rounded-2xl bg-slate-50 px-3 py-2.5">
            <span className="mr-auto text-sm font-semibold text-slate-700">{formatLeaveDate(record.leave_date)}</span>
            <button
              type="button"
              onClick={() => onToggle(record.leave_date)}
              aria-label={`将 ${record.leave_date} 切换为${record.day_count === 1 ? "半天" : "全天"}`}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${record.day_count === 1 ? "bg-[#e7f5ee] text-[#3f7d62]" : "bg-amber-100 text-amber-800"}`}
            >
              {record.day_count === 1 ? "全天 1" : "半天 0.5"}
            </button>
            <button
              type="button"
              onClick={() => onRemove(record.leave_date)}
              aria-label={`移除 ${record.leave_date}`}
              className="grid size-7 place-items-center rounded-full text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
            >
              ×
            </button>
          </li>
        ))}
        {deletions.map((record) => (
          <li key={record.id} className="flex flex-wrap items-center gap-2 rounded-2xl border border-rose-100 bg-rose-50/70 px-3 py-2.5">
            <span className="mr-auto text-sm font-semibold text-slate-600 line-through decoration-rose-300">
              {formatLeaveDate(record.leave_date)}
            </span>
            <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-rose-500">待删除</span>
            <button
              type="button"
              onClick={() => onRestoreDeletion(record.id)}
              aria-label={`取消待删除 ${record.leave_date}`}
              className="grid size-7 place-items-center rounded-full text-slate-400 transition hover:bg-rose-100 hover:text-rose-500"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      {errorMessage && (
        <p role="alert" className="mt-3 rounded-2xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-600">
          {errorMessage}
        </p>
      )}
    </section>
  )
}
