import React from "react"
import { getLocalTodayStr } from "../utils/date"
import { CalendarIcon, PencilIcon, SaveFlowerIcon } from "./Icons"

interface AddEventFormProps {
  onSave: (eventData: { title: string; date: string; tag: string }) => Promise<void>
}

const TAG_OPTIONS = [
  { label: "人生", value: "人生", activeClass: "bg-blue-50 text-blue-600 border-blue-200" },
  { label: "旅行", value: "旅行", activeClass: "bg-emerald-50 text-emerald-600 border-emerald-200" },
  { label: "工作", value: "工作", activeClass: "bg-amber-50 text-amber-600 border-amber-200" },
  { label: "爱情", value: "爱情", activeClass: "bg-rose-50 text-rose-600 border-rose-200" },
  { label: "纪念日", value: "纪念日", activeClass: "bg-purple-50 text-purple-600 border-purple-200" },
]

export const AddEventForm: React.FC<AddEventFormProps> = ({ onSave }) => {
  const [title, setTitle] = React.useState("")
  const [date, setDate] = React.useState(getLocalTodayStr())
  const [selectedTag, setSelectedTag] = React.useState("人生")
  const [customTags, setCustomTags] = React.useState<string[]>([])
  const [customTagInput, setCustomTagInput] = React.useState("")
  const [showCustomInput, setShowCustomInput] = React.useState(false)
  const [isSaving, setIsSaving] = React.useState(false)
  const [errorMsg, setErrorMsg] = React.useState("")

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.slice(0, 20)
    setTitle(val)
    const lowerTitle = val.toLowerCase()
    if (lowerTitle.includes("毕业") || lowerTitle.includes("出生") || lowerTitle.includes("大学")) {
      setSelectedTag("人生")
    } else if (lowerTitle.includes("旅行") || lowerTitle.includes("游") || lowerTitle.includes("飞机")) {
      setSelectedTag("旅行")
    } else if (lowerTitle.includes("工作") || lowerTitle.includes("上班") || lowerTitle.includes("入职")) {
      setSelectedTag("工作")
    } else if (lowerTitle.includes("爱") || lowerTitle.includes("在一起") || lowerTitle.includes("结婚")) {
      setSelectedTag("爱情")
    } else if (lowerTitle.includes("生日") || lowerTitle.includes("纪念日") || lowerTitle.includes("生日快乐")) {
      setSelectedTag("纪念日")
    }
  }

  const handleApplyCustomTag = () => {
    const trimmed = customTagInput.trim()
    if (!trimmed) return
    if (trimmed.length > 10) {
      setErrorMsg("自定义标签不能超过 10 个字")
      return
    }
    if (!customTags.includes(trimmed)) {
      setCustomTags((prev) => [...prev, trimmed])
    }
    setSelectedTag(trimmed)
    setShowCustomInput(false)
    setCustomTagInput("")
    setErrorMsg("")
  }

  const handleSubmit = (e: React.FormEvent) => {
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
    onSave({
      title: title.trim(),
      date,
      tag: selectedTag,
    })
      .then(() => {
        // Reset form
        setTitle("")
        const today = getLocalTodayStr()
        setDate(today)
        setSelectedTag("人生")
      })
      .catch((err) => {
        console.error(err)
        setErrorMsg("保存失败，请重试")
      })
      .finally(() => {
        setIsSaving(false)
      })
  }

  return (
    <div className="relative overflow-hidden rounded-[1.35rem] border border-white/85 bg-white/92 p-4 shadow-[0_18px_38px_rgba(111,143,151,0.16)] backdrop-blur-md md:rounded-3xl md:border-slate-100 md:p-6">
      <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-emerald-100/45 blur-2xl" />
      <div className="pointer-events-none absolute -left-8 bottom-12 h-20 w-20 rounded-full bg-rose-100/35 blur-2xl" />
      {/* Decorative leaf tag */}
      <div className="relative mb-4 flex items-center gap-1.5">
        <h3 className="cute-display text-base font-bold text-[#273849]">添加新时间</h3>
        <span className="animate-float-slow text-emerald-500">🌱</span>
      </div>

      <form onSubmit={handleSubmit} className="relative space-y-3.5 md:space-y-4">
        {/* Title Input */}
        <div className="relative flex items-center gap-2 rounded-xl border border-slate-100/80 bg-[#fbfcfb]/85 px-3 py-3 shadow-inner shadow-slate-100/45 transition-all duration-300 focus-within:border-sky-300 focus-within:ring-2 focus-within:ring-sky-100/60 md:gap-3 md:rounded-2xl md:px-4">
          <PencilIcon className="shrink-0 text-slate-400" size={18} />
          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            placeholder="输入标题"
            className="w-full min-w-0 border-none bg-transparent text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none"
            required
          />
          <span className="shrink-0 text-xs font-semibold text-slate-300">{title.length}/20</span>
        </div>

        {/* Date Row */}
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

        {/* Tag Selector pills */}
        <div className="flex flex-wrap items-center justify-start gap-2 pt-1">
          {[
            ...TAG_OPTIONS,
            ...customTags.map((t) => ({
              label: t,
              value: t,
              activeClass: "bg-slate-100 text-slate-600 border-slate-300",
            })),
          ].map((tag) => {
            const isSelected = selectedTag === tag.value
            return (
              <button
                key={tag.value}
                type="button"
                onClick={() => setSelectedTag(tag.value)}
                className={`rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-all duration-300 md:px-3 ${
                  isSelected
                    ? `${tag.activeClass} scale-105 font-bold shadow-sm shadow-sky-100/70`
                    : "border-slate-100 bg-white/80 text-slate-400 hover:bg-slate-50/50 hover:text-slate-600"
                }`}
              >
                #{tag.label}
              </button>
            )
          })}

          {/* Custom tag inline input */}
          {showCustomInput ? (
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-full px-2.5 py-1 animate-fade-in shrink-0">
              <input
                type="text"
                value={customTagInput}
                onChange={(e) => setCustomTagInput(e.target.value.slice(0, 10))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    handleApplyCustomTag()
                  }
                }}
                placeholder="新标签..."
                className="w-14 bg-transparent border-none text-[11px] font-semibold focus:outline-none text-slate-700 placeholder-slate-400"
                autoFocus
              />
              <button
                type="button"
                onClick={handleApplyCustomTag}
                className="text-[10px] text-blue-500 font-bold hover:text-blue-600 cursor-pointer shrink-0"
              >
                确定
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCustomInput(false)
                  setCustomTagInput("")
                }}
                className="text-[10px] text-slate-400 font-bold hover:text-slate-500 cursor-pointer shrink-0"
              >
                取消
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setShowCustomInput(true)
                setCustomTagInput("")
              }}
              className="rounded-full border border-dashed border-slate-200 bg-slate-50/50 px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition-all duration-300 hover:bg-slate-100/50 hover:text-slate-700 cursor-pointer md:px-3"
            >
              + 自定义
            </button>
          )}
        </div>

        {errorMsg && <p className="text-left text-xs font-medium text-rose-500 animate-shake">⚠️ {errorMsg}</p>}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSaving}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#28bce8] to-[#4b86f5] py-3.5 text-sm font-bold tracking-widest text-white shadow-md shadow-sky-200/60 transition-all duration-300 hover:from-sky-500 hover:to-blue-600 hover:shadow-lg active:scale-[0.98] disabled:pointer-events-none disabled:opacity-75"
        >
          {isSaving ? (
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              保存
              <SaveFlowerIcon size={16} className="animate-pulse" />
            </>
          )}
        </button>
      </form>
    </div>
  )
}
export default AddEventForm
