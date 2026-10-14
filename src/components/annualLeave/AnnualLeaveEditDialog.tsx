import React from "react"
import { UpdateAnnualLeaveSchema, type AnnualLeaveDayCount, type AnnualLeaveRecord } from "../../contracts/annualLeave"
import { Button } from "../ui/Button"
import { Dialog } from "../ui/Dialog"
import { Field, Input } from "../ui/Field"

export interface AnnualLeaveEditDialogProps {
  record: AnnualLeaveRecord
  onClose: () => void
  onSave: (id: string, leaveDate: string, dayCount: AnnualLeaveDayCount) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export function AnnualLeaveEditDialog({ record, onClose, onSave, onDelete }: AnnualLeaveEditDialogProps) {
  const [leaveDate, setLeaveDate] = React.useState(record.leave_date)
  const [dayCount, setDayCount] = React.useState<AnnualLeaveDayCount>(record.day_count)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState("")

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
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
    <Dialog
      isOpen={true}
      onClose={onClose}
      title={isConfirmingDelete ? "删除这条休息记录？" : "编辑休息记录"}
      description={
        isConfirmingDelete
          ? `${leaveDate} 的记录将被永久删除，此操作无法撤销。`
          : undefined
      }
      maxWidth="md"
    >
      {isConfirmingDelete ? (
        <div className="space-y-4 pt-1">
          {errorMessage && (
            <p className="text-sm font-semibold text-danger animate-shake">{errorMessage}</p>
          )}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              fullWidth
              disabled={isSubmitting}
              onClick={() => setIsConfirmingDelete(false)}
            >
              取消
            </Button>
            <Button
              type="button"
              variant="danger"
              size="lg"
              fullWidth
              isLoading={isSubmitting}
              onClick={() => void handleDelete()}
            >
              确认删除
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
          <Field id="leave-date" label="休息日期" required>
            <Input
              id="leave-date"
              type="date"
              required
              value={leaveDate}
              onChange={(event) => setLeaveDate(event.target.value)}
            />
          </Field>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-bold text-muted-ink sm:text-sm">休息天数</legend>
            <div className="grid grid-cols-2 gap-2 rounded-card-sm bg-mist p-1.5">
              {([1, 0.5] as const).map((value) => (
                <label
                  key={value}
                  className={`cursor-pointer rounded-tag px-3 py-2.5 text-center text-sm font-bold transition ${
                    dayCount === value
                      ? value === 1
                        ? "bg-white text-pine shadow-soft"
                        : "bg-white text-lilac shadow-soft"
                      : "text-subtle-ink"
                  }`}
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
            <p className="text-xs font-medium text-danger animate-shake">{errorMessage}</p>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="danger-soft"
              size="lg"
              disabled={isSubmitting}
              onClick={() => setIsConfirmingDelete(true)}
            >
              删除
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isSubmitting}
            >
              保存修改
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  )
}
export default AnnualLeaveEditDialog
