import type { AnnualLeaveInput, AnnualLeaveRecord } from "../../contracts/annualLeave"
import { Button } from "../ui/Button"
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
      <div className="mt-4 rounded-card-sm border border-dashed border-pine-line bg-sage/55 px-5 py-4 text-sm leading-6 text-pine-deep">
        点击空白日期可添加休息记录；点击已记录日期会将其标记为待删除。
      </div>
    )
  }

  return (
    <section aria-labelledby="pending-heading" className="mt-4 rounded-card-sm border border-line bg-paper/90 p-4 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 id="pending-heading" className="font-bold text-ink">
            待变更 · {changeCount} 个日期
          </h3>
          <p className="mt-0.5 text-xs text-subtle-ink">
            {records.length > 0 && `新增 ${records.length} 条`}
            {records.length > 0 && deletions.length > 0 && " · "}
            {deletions.length > 0 && `删除 ${deletions.length} 条`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isSaving}
            onClick={onCancelAll}
          >
            取消全部
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={isSaving}
            onClick={onSave}
          >
            保存全部
          </Button>
        </div>
      </div>

      <ul className="mt-3 space-y-2">
        {records.map((record) => (
          <li key={record.leave_date} className="flex flex-wrap items-center gap-2 rounded-button bg-mist px-3 py-2.5">
            <span className="mr-auto text-sm font-semibold text-ink">{formatLeaveDate(record.leave_date)}</span>
            <button
              type="button"
              onClick={() => onToggle(record.leave_date)}
              aria-label={`将 ${record.leave_date} 切换为${record.day_count === 1 ? "半天" : "全天"}`}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${record.day_count === 1 ? "bg-sage text-pine" : "bg-lilac-soft text-lilac"}`}
            >
              {record.day_count === 1 ? "全天 1" : "半天 0.5"}
            </button>
            <button
              type="button"
              onClick={() => onRemove(record.leave_date)}
              aria-label={`移除 ${record.leave_date}`}
              className="grid size-7 place-items-center rounded-full text-subtle-ink transition hover:bg-danger-soft hover:text-danger"
            >
              ×
            </button>
          </li>
        ))}
        {deletions.map((record) => (
          <li key={record.id} className="flex flex-wrap items-center gap-2 rounded-button border border-danger-line bg-danger-soft/70 px-3 py-2.5">
            <span className="mr-auto text-sm font-semibold text-muted-ink line-through decoration-danger-line">
              {formatLeaveDate(record.leave_date)}
            </span>
            <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-danger">待删除</span>
            <button
              type="button"
              onClick={() => onRestoreDeletion(record.id)}
              aria-label={`取消待删除 ${record.leave_date}`}
              className="grid size-7 place-items-center rounded-full text-subtle-ink transition hover:bg-danger-line/40 hover:text-danger"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      {errorMessage && (
        <p role="alert" className="mt-3 rounded-button bg-danger-soft px-3 py-2 text-sm font-semibold text-danger">
          {errorMessage}
        </p>
      )}
    </section>
  )
}
