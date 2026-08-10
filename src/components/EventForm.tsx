import React from "react"
import type { CreateEventInput } from "../types"
import { getLocalTodayStr } from "../utils/date"
import { AlignLeftIcon, CalendarIcon, PencilIcon, SaveFlowerIcon } from "./Icons"
import { Switch } from "./Switch"

export interface EventFormProps {
  initialData?: CreateEventInput
  onSubmit: (data: CreateEventInput) => Promise<void>
  submitButtonText: string
  onCancel?: () => void
  extraButtons?: React.ReactNode
}

export const EventForm: React.FC<EventFormProps> = ({ initialData, onSubmit, submitButtonText, onCancel, extraButtons }) => {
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
    <form onSubmit={handleSubmit} className="relative space-y-3.5 md:space-y-4">
      {/* Title Input */}
      <div className="relative flex items-center gap-2 rounded-xl border border-slate-100/80 bg-[#fbfcfb]/85 px-3 py-3 shadow-inner shadow-slate-100/45 transition-all duration-300 focus-within:border-sky-300 focus-within:ring-2 focus-within:ring-sky-100/60 md:gap-3 md:rounded-2xl md:px-4">
        <PencilIcon className="shrink-0 text-slate-400" size={18} />
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value.slice(0, 20))}
          placeholder="输入标题"
          className="w-full min-w-0 border-none bg-transparent text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none"
          required
        />
        <span className="shrink-0 text-xs font-semibold text-slate-300">{title.length}/20</span>
      </div>

      {/* Date Input */}
      <div className="w-full">
        <div className="relative flex items-center gap-2 rounded-xl border border-slate-100/80 bg-[#fbfcfb]/85 px-3 py-3 shadow-inner shadow-slate-100/45 transition-all duration-300 focus-within:border-sky-300 focus-within:ring-2 focus-within:ring-sky-100/60 md:gap-3 md:rounded-2xl md:px-4">
          <CalendarIcon className="shrink-0 text-slate-400" size={18} />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full cursor-pointer border-none bg-transparent text-sm font-semibold text-[#2f4054] focus:outline-none"
            required
          />
        </div>
      </div>

      {/* Optional Stop Date Input */}
      <div className="w-full">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold text-slate-500">计时停止日期</span>
          <Switch checked={isStopDateEnabled} onCheckedChange={setIsStopDateEnabled} label="启用计时停止日期" />
        </div>
        {isStopDateEnabled && (
          <div className="relative mt-1.5 flex items-center gap-2 rounded-xl border border-slate-100/80 bg-[#fbfcfb]/85 px-3 py-3 shadow-inner shadow-slate-100/45 transition-all duration-300 focus-within:border-sky-300 focus-within:ring-2 focus-within:ring-sky-100/60 md:gap-3 md:rounded-2xl md:px-4">
            <CalendarIcon className="shrink-0 text-slate-400" size={18} />
            <input
              type="date"
              value={stopDate}
              onChange={(e) => setStopDate(e.target.value)}
              className="w-full cursor-pointer border-none bg-transparent text-sm font-semibold text-[#2f4054] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Notes Textarea */}
      <div className="w-full">
        <div className="relative flex items-start gap-2 rounded-xl border border-slate-100/80 bg-[#fbfcfb]/85 px-3 py-3 shadow-inner shadow-slate-100/45 transition-all duration-300 focus-within:border-sky-300 focus-within:ring-2 focus-within:ring-sky-100/60 md:gap-3 md:rounded-2xl md:px-4">
          <AlignLeftIcon className="shrink-0 text-slate-400 mt-0.5" size={18} />
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="添加备注（选填）"
            rows={2}
            className="w-full resize-none border-none bg-transparent text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none"
          />
        </div>
      </div>

      {errorMsg && <p className="text-left text-xs font-medium text-rose-500 animate-shake">⚠️ {errorMsg}</p>}

      {/* Buttons (Arranged vertically or normally) */}
      <div className="flex flex-col gap-2.5 pt-2">
        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSaving}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#28bce8] to-[#4b86f5] py-3.5 text-sm font-bold tracking-widest text-white shadow-md shadow-sky-200/60 transition-all duration-300 hover:from-sky-500 hover:to-blue-600 hover:shadow-lg active:scale-[0.98] disabled:pointer-events-none disabled:opacity-75 cursor-pointer"
        >
          {isSaving ? (
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              {submitButtonText}
              <SaveFlowerIcon size={16} className="animate-pulse" />
            </>
          )}
        </button>

        {/* Extra Buttons (e.g., delete button) */}
        {extraButtons}

        {/* Cancel Button */}
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 text-sm font-bold tracking-widest text-slate-500 hover:bg-slate-50 transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
          >
            取消
          </button>
        )}
      </div>
    </form>
  )
}
