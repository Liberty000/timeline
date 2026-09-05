import React from "react"
import { UpdateAnnualLeaveSchema, type AnnualLeaveDayCount, type AnnualLeaveRecord } from "../../contracts/annualLeave"

interface AnnualLeaveEditDialogProps {
  record: AnnualLeaveRecord
  onClose: () => void
  onSave: (id: string, leaveDate: string, dayCount: AnnualLeaveDayCount) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

function getFocusableElements(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  )
}

export function AnnualLeaveEditDialog({ record, onClose, onSave, onDelete }: AnnualLeaveEditDialogProps) {
  const dialogRef = React.useRef<HTMLDivElement>(null)
  const [leaveDate, setLeaveDate] = React.useState(record.leave_date)
  const [dayCount, setDayCount] = React.useState<AnnualLeaveDayCount>(record.day_count)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState("")

  React.useEffect(() => {
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    return () => previouslyFocused?.focus()
  }, [])

  React.useEffect(() => {
    dialogRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus()
  }, [isConfirmingDelete])

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && !isSubmitting) {
      onClose()
      return
    }
    if (event.key !== "Tab" || !dialogRef.current) {
      return
    }

    const focusable = getFocusableElements(dialogRef.current)
    const first = focusable[0]
    const last = focusable.at(-1)
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const parsed = UpdateAnnualLeaveSchema.safeParse({ leave_date: leaveDate, day_count: dayCount })
    if (!parsed.success) {
      setErrorMessage("请选择有效日期和休息天数")
      return
    }

    setIsSubmitting(true)
    setErrorMessage("")
    try {
      await onSave(record.id, parsed.data.leave_date ?? leaveDate, parsed.data.day_count ?? dayCount)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "保存失败，请重试")
      setIsSubmitting(false)
    }
  }

  async function handleDelete() {
    setIsSubmitting(true)
    setErrorMessage("")
    try {
      await onDelete(record.id)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "删除失败，请重试")
      setIsSubmitting(false)
      setIsConfirmingDelete(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-end bg-slate-900/25 p-0 backdrop-blur-sm sm:place-items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose()
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="leave-dialog-title"
        aria-describedby={isConfirmingDelete ? "leave-delete-description" : undefined}
        onKeyDown={handleKeyDown}
        className="w-full rounded-t-[2rem] border border-white bg-[#fbfdf9] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:max-w-md sm:rounded-[2rem] sm:p-6"
      >
        {isConfirmingDelete ? (
          <div>
            <span aria-hidden="true" className="grid size-12 place-items-center rounded-2xl bg-rose-100 text-2xl">
              🗑️
            </span>
            <h2 id="leave-dialog-title" className="mt-4 text-xl font-bold text-slate-800">
              删除这条休息记录？
            </h2>
            <p id="leave-delete-description" className="mt-2 text-sm leading-6 text-slate-500">
              {leaveDate} 的记录将被永久删除，此操作无法撤销。
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                data-autofocus
                disabled={isSubmitting}
                onClick={() => setIsConfirmingDelete(false)}
                className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
              >
                取消
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleDelete()}
                className="flex-1 rounded-2xl bg-rose-500 px-4 py-3 text-sm font-bold text-white shadow-md shadow-rose-100 hover:bg-rose-600 disabled:cursor-wait disabled:opacity-60"
              >
                {isSubmitting ? "删除中…" : "确认删除"}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={(event) => void handleSubmit(event)}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-[0.2em] text-emerald-600">REST DAY</p>
                <h2 id="leave-dialog-title" className="mt-1 text-xl font-bold text-slate-800">
                  编辑休息记录
                </h2>
              </div>
              <button
                type="button"
                aria-label="关闭编辑弹窗"
                disabled={isSubmitting}
                onClick={onClose}
                className="grid size-9 place-items-center rounded-full bg-slate-100 text-xl text-slate-500 hover:bg-slate-200 disabled:opacity-50"
              >
                ×
              </button>
            </div>

            <label className="mt-6 block text-sm font-bold text-slate-600" htmlFor="leave-date">
              日期
            </label>
            <div className="relative mt-2">
              <input
                id="leave-date"
                data-autofocus
                required
                type="date"
                value={leaveDate}
                onChange={(event) => setLeaveDate(event.target.value)}
                className="relative w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
              />
            </div>

            <fieldset className="mt-5">
              <legend className="text-sm font-bold text-slate-600">休息天数</legend>
              <div className="mt-2 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5">
                {([1, 0.5] as const).map((value) => (
                  <label
                    key={value}
                    className={`cursor-pointer rounded-xl px-3 py-2.5 text-center text-sm font-bold transition ${dayCount === value ? "bg-white text-emerald-700 shadow-sm" : "text-slate-400"}`}
                  >
                    <input
                      type="radio"
                      name="day-count"
                      value={value}
                      checked={dayCount === value}
                      onChange={() => setDayCount(value)}
                      className="sr-only"
                    />
                    {value === 1 ? "全天 · 1 天" : "半天 · 0.5 天"}
                  </label>
                ))}
              </div>
            </fieldset>

            {errorMessage && (
              <p role="alert" className="mt-4 rounded-2xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-600">
                {errorMessage}
              </p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setIsConfirmingDelete(true)}
                className="rounded-2xl border border-rose-200 bg-white px-4 py-3 text-sm font-bold text-rose-500 hover:bg-rose-50 disabled:opacity-60"
              >
                删除
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-emerald-100 hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-60"
              >
                {isSubmitting ? "保存中…" : "保存修改"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
