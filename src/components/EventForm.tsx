import React from "react"
import type { CreateEventInput } from "../types"
import { getLocalTodayStr } from "../utils/date"
import { Icon } from "./Icon"
import { Switch } from "./Switch"
import { Button } from "./ui/Button"
import { Field, Input, Textarea } from "./ui/Field"

export interface EventFormProps {
  initialData?: CreateEventInput
  onSubmit: (data: CreateEventInput) => Promise<void>
  submitButtonText: string
  onCancel?: () => void
  extraButtons?: React.ReactNode
}

export function EventForm({
  initialData,
  onSubmit,
  submitButtonText,
  onCancel,
  extraButtons,
}: EventFormProps) {
  const [title, setTitle] = React.useState(initialData?.title || "")
  const [date, setDate] = React.useState(initialData?.date || getLocalTodayStr())
  const [isStopDateEnabled, setIsStopDateEnabled] = React.useState(Boolean(initialData?.stop_date))
  const [stopDate, setStopDate] = React.useState(initialData?.stop_date || "")
  const [notes, setNotes] = React.useState(initialData?.notes || "")
  const [isSaving, setIsSaving] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")

    if (!title.trim()) {
      setErrorMsg("请输入标题")
      return
    }

    if (title.length > 20) {
      setErrorMsg("标题不能超过 20 个字")
      return
    }

    if (isStopDateEnabled && stopDate && stopDate < date) {
      setErrorMsg("计时停止日期不能早于开始日期")
      return
    }

    setIsSaving(true)
    try {
      await onSubmit({
        title: title.trim(),
        date,
        ...(isStopDateEnabled && stopDate ? { stop_date: stopDate } : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      })

      // Reset form if it is a new record creation (no initialData)
      if (!initialData) {
        setTitle("")
        setDate(getLocalTodayStr())
        setIsStopDateEnabled(false)
        setStopDate("")
        setNotes("")
      }
    } catch (err) {
      console.error(err)
      setErrorMsg("保存失败，请检查网络并重试")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title Field */}
      <Field id="event-title" label="事件标题" required>
        <Input
          id="event-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value.slice(0, 20))}
          placeholder="例如：入职纪念日、考研倒计时"
          leftIcon={<Icon name="pencil" size={18} />}
          rightElement={
            <span className="shrink-0 text-xs font-semibold text-subtle-ink">
              {title.length}/20
            </span>
          }
          required
        />
      </Field>

      {/* Start Date Field */}
      <Field id="event-date" label="记录日期" required>
        <Input
          id="event-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          leftIcon={<Icon name="calendar" size={18} />}
          required
        />
      </Field>

      {/* Optional Stop Date Field */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-muted-ink sm:text-sm">计时停止日期</span>
          <Switch
            checked={isStopDateEnabled}
            onCheckedChange={setIsStopDateEnabled}
            label="启用计时停止日期"
          />
        </div>
        {isStopDateEnabled && (
          <Input
            id="event-stop-date"
            type="date"
            value={stopDate}
            onChange={(e) => setStopDate(e.target.value)}
            leftIcon={<Icon name="calendar" size={18} />}
          />
        )}
      </div>

      {/* Notes Field */}
      <Field id="event-notes" label="备注（选填）">
        <Textarea
          id="event-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="添加备注信息..."
          leftIcon={<Icon name="align-left" size={18} />}
          rows={2}
        />
      </Field>

      {errorMsg && (
        <p className="text-left text-xs font-medium text-danger animate-shake">
          ⚠️ {errorMsg}
        </p>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col gap-2.5 pt-2">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isSaving}
          rightIcon={<Icon name="save-flower" size={16} className="text-bluebird-line" />}
        >
          {submitButtonText}
        </Button>

        {extraButtons}

        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            fullWidth
            disabled={isSaving}
            onClick={onCancel}
          >
            取消
          </Button>
        )}
      </div>
    </form>
  )
}
export default EventForm
