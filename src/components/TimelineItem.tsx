import React from "react"
import type { TimelineEvent } from "../types"
import { calculateDateDifference, formatChineseDate } from "../utils/date"
import { AirplaneIcon, BriefcaseIcon, CakeIcon, GraduationIcon, HeartIcon, StarIcon, TrashIcon } from "./Icons"

interface TimelineItemProps {
  event: TimelineEvent
  onDelete: (id: string) => Promise<void>
}

export const TimelineItem: React.FC<TimelineItemProps> = ({ event, onDelete }) => {
  const [isDeleting, setIsDeleting] = React.useState(false)

  // Calculate elapsed time (or remaining time if in future)
  const { years, months, days, isFuture } = calculateDateDifference(event.date)

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (window.confirm(`确定删除“${event.title}”吗？`)) {
      setIsDeleting(true)
      onDelete(event.id)
        .catch((err) => {
          console.error(err)
          alert("删除失败，请重试")
        })
        .finally(() => {
          setIsDeleting(false)
        })
    }
  }

  // Define styling themes based on tag (default fallback for custom tags)
  let theme = {
    gradient: "from-white via-[#f7faf8] to-[#fffdf8]",
    cardBorder: "border-slate-100/70 hover:border-slate-200",
    shadow: "hover:shadow-slate-100/20",
    iconBg: "bg-slate-100/80 text-slate-500 ring-1 ring-white/80",
    tagClass: "bg-slate-100 text-slate-600",
    icon: <StarIcon size={24} />,
    // SVG Backdrop decoration: Abstract starlight constellation
    svgBackdrop: (
      <svg className="pointer-events-none absolute bottom-0 right-9 -z-10 h-16 w-32 opacity-20" viewBox="0 0 120 60">
        <circle cx="30" cy="40" r="1.5" fill="#94a3b8" />
        <circle cx="50" cy="20" r="2" fill="#94a3b8" />
        <circle cx="80" cy="30" r="1.5" fill="#94a3b8" />
        <circle cx="100" cy="15" r="2.5" fill="#94a3b8" className="animate-pulse" />
        <line x1="30" y1="40" x2="50" y2="20" stroke="#cbd5e1" strokeWidth="0.75" />
        <line x1="50" y1="20" x2="80" y2="30" stroke="#cbd5e1" strokeWidth="0.75" />
        <line x1="80" y1="30" x2="100" y2="15" stroke="#cbd5e1" strokeWidth="0.75" />
      </svg>
    ),
  }

  switch (event.tag) {
    case "人生":
      theme = {
        gradient: "from-blue-50/40 via-sky-50/20 to-white",
        cardBorder: "border-sky-100/80 hover:border-sky-200",
        shadow: "hover:shadow-sky-100/40",
        iconBg: "bg-gradient-to-br from-sky-100 to-blue-50 text-blue-500 ring-1 ring-white/90",
        tagClass: "bg-blue-100/90 text-blue-600",
        icon: <GraduationIcon size={24} />,
        // SVG Backdrop decoration
        svgBackdrop: (
          <svg className="pointer-events-none absolute bottom-0 right-8 -z-10 h-16 w-32 opacity-25" viewBox="0 0 120 60">
            {/* Cherry blossom branch with petals */}
            <path d="M120 50 C100 40 70 42 50 20 C45 15 35 15 25 10" fill="none" stroke="#ff8a80" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="50" cy="20" r="3" fill="#ff4081" />
            <circle cx="70" cy="30" r="4" fill="#ff4081" />
            <circle cx="85" cy="35" r="3" fill="#ff4081" />
            {/* Petals */}
            <path d="M42 28 Q39 32 37 28 Q40 25 42 28" fill="#ff80ab" />
            <path d="M62 38 Q58 42 56 38 Q59 35 62 38" fill="#ff80ab" />
            <path d="M22 18 Q19 22 17 18 Q20 15 22 18" fill="#ff80ab" />
          </svg>
        ),
      }
      break
    case "旅行":
      theme = {
        gradient: "from-emerald-50/70 via-[#f4fbf2] to-white",
        cardBorder: "border-emerald-100/80 hover:border-emerald-200",
        shadow: "hover:shadow-emerald-100/35",
        iconBg: "bg-gradient-to-br from-emerald-100 to-teal-50 text-emerald-500 ring-1 ring-white/90",
        tagClass: "bg-emerald-100/90 text-emerald-600",
        icon: <AirplaneIcon size={24} />,
        svgBackdrop: (
          <svg className="pointer-events-none absolute bottom-0 right-8 -z-10 h-16 w-32 opacity-28" viewBox="0 0 120 60">
            {/* Mt Fuji and Sun */}
            <circle cx="60" cy="25" r="12" fill="#ffab91" />
            <path d="M20 60 L45 25 Q50 20 60 20 Q70 20 75 25 L100 60 Z" fill="#90a4ae" />
            {/* Snowy cap */}
            <path d="M48 29 L60 20 L72 29 Q66 33 60 30 Q54 33 48 29 Z" fill="#eceff1" />
          </svg>
        ),
      }
      break
    case "工作":
      theme = {
        gradient: "from-amber-50/75 via-[#fff9ea] to-white",
        cardBorder: "border-amber-100/80 hover:border-amber-200",
        shadow: "hover:shadow-amber-100/35",
        iconBg: "bg-gradient-to-br from-amber-100 to-yellow-50 text-amber-600 ring-1 ring-white/90",
        tagClass: "bg-amber-100/90 text-amber-700",
        icon: <BriefcaseIcon size={24} />,
        svgBackdrop: (
          <svg className="pointer-events-none absolute bottom-0 right-8 -z-10 h-16 w-36 opacity-18" viewBox="0 0 140 60">
            {/* City skyline */}
            <rect x="10" y="30" width="15" height="30" fill="#b0bec5" />
            <rect x="20" y="15" width="20" height="45" fill="#90a4ae" />
            <rect x="45" y="25" width="18" height="35" fill="#b0bec5" />
            <rect x="58" y="35" width="15" height="25" fill="#78909c" />
            <rect x="68" y="10" width="22" height="50" fill="#90a4ae" />
            <rect x="95" y="20" width="15" height="40" fill="#b0bec5" />
            <rect x="110" y="35" width="20" height="25" fill="#78909c" />
          </svg>
        ),
      }
      break
    case "爱情":
      theme = {
        gradient: "from-rose-50/75 via-[#fff5f7] to-white",
        cardBorder: "border-rose-100/80 hover:border-rose-200",
        shadow: "hover:shadow-rose-100/35",
        iconBg: "bg-gradient-to-br from-rose-100 to-pink-50 text-rose-500 ring-1 ring-white/90",
        tagClass: "bg-rose-100/90 text-rose-600",
        icon: <HeartIcon size={24} />,
        svgBackdrop: (
          <svg className="pointer-events-none absolute bottom-0 right-8 -z-10 h-16 w-32 opacity-22" viewBox="0 0 120 60">
            {/* Floating hearts */}
            <path d="M30 40 Q25 30 35 25 Q45 20 40 35 L30 50 Z" fill="#ff8a80" opacity="0.6" />
            <path d="M70 25 Q65 15 75 10 Q85 5 80 20 L70 35 Z" fill="#ff4081" opacity="0.5" className="animate-float-slow" />
            <path d="M95 45 Q92 40 97 38 Q102 36 100 42 L95 50 Z" fill="#ff80ab" opacity="0.7" />
          </svg>
        ),
      }
      break
    case "纪念日":
      theme = {
        gradient: "from-indigo-50/65 via-[#f7f4ff] to-white",
        cardBorder: "border-indigo-100/80 hover:border-indigo-200",
        shadow: "hover:shadow-indigo-100/35",
        iconBg: "bg-gradient-to-br from-indigo-100 to-sky-50 text-indigo-500 ring-1 ring-white/90",
        tagClass: "bg-indigo-100/90 text-indigo-600",
        icon: <CakeIcon size={24} />,
        svgBackdrop: (
          <svg className="pointer-events-none absolute right-6 top-1 -z-10 h-14 w-32 opacity-25" viewBox="0 0 120 50">
            {/* Party banners / flags */}
            <path d="M0 10 Q30 25 60 10 T120 10" fill="none" stroke="#b39ddb" strokeWidth="1" strokeDasharray="2,2" />
            <path d="M10 12 L18 25 L25 14 Z" fill="#9575cd" />
            <path d="M35 17 L42 29 L48 18 Z" fill="#7986cb" />
            <path d="M60 10 L68 22 L75 12 Z" fill="#ffb74d" />
            <path d="M85 11 L92 24 L98 13 Z" fill="#90caf9" />
          </svg>
        ),
      }
      break
  }

  // Format elapsed time string
  const durationStr = isFuture ? `剩余 ${years}年 ${months}月 ${days}天` : `${years}年 ${months}月 ${days}天`

  return (
    <div
      className={`group relative flex items-center gap-3 overflow-hidden rounded-[1.2rem] border bg-gradient-to-br ${theme.gradient} ${theme.cardBorder} p-3.5 shadow-[0_8px_20px_rgba(102,128,139,0.10)] transition-all duration-500 select-none hover:shadow-md ${theme.shadow} md:gap-4 md:rounded-3xl md:p-5`}
    >
      {/* Background Graphic Decor */}
      <div className="block">{theme.svgBackdrop}</div>

      {/* Left section: Icon and basic info */}
      <div className="z-10 flex min-w-0 flex-1 items-center gap-3 md:gap-4">
        {/* Rounded Icon Wrapper */}
        <div
          className={`flex h-[3.25rem] w-[3.25rem] shrink-0 items-center justify-center rounded-full shadow-inner ${theme.iconBg} transition-transform duration-500 group-hover:scale-110 md:h-14 md:w-14`}
        >
          {theme.icon}
        </div>

        {/* Title, Tag and Date details */}
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex min-w-0 flex-wrap items-center gap-1.5 md:gap-2">
            <h4 className="min-w-0 break-words text-base font-bold leading-snug text-[#203046] md:text-lg">{event.title}</h4>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${theme.tagClass}`}>#{event.tag}</span>
          </div>
          <p className="text-xs font-semibold leading-snug text-slate-500 md:text-sm">{formatChineseDate(event.date)}</p>
        </div>
      </div>

      {/* Right section: Duration and actions */}
      <div className="z-10 flex w-[8.75rem] shrink-0 items-center justify-end gap-1 text-right select-text md:w-auto md:gap-3">
        <div className="flex min-w-0 flex-col items-end">
          <span className="whitespace-nowrap text-base font-black leading-none tracking-tight text-[#1f2c43] md:text-xl">
            {/* Highlight numbers in duration */}
            {durationStr.split(" ").map((part, i) => {
              const num = part.match(/\d+/)
              const unit = part.replace(/\d+/, "")
              return num ? (
                <React.Fragment key={i}>
                  <span className="text-xl font-black text-[#13223a] md:text-2xl">{num[0]}</span>
                  <span className="ml-0.5 mr-0.5 text-[11px] font-bold text-slate-500 md:mr-1.5 md:text-slate-400">{unit}</span>
                </React.Fragment>
              ) : (
                <span key={i} className="text-xs text-slate-500 md:text-sm">
                  {part}
                </span>
              )
            })}
          </span>
        </div>

        {/* Action button (Arrow chevron by default, replaces with Trash on Hover/Active) */}
        <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
          {/* Chevron */}
          <span className="absolute select-none text-2xl font-bold text-slate-400 transition-all duration-300 md:text-lg md:text-slate-300 md:group-hover:scale-0 md:group-hover:opacity-0">
            ›
          </span>

          {/* Delete Button */}
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="absolute hidden h-8 w-8 scale-0 cursor-pointer items-center justify-center rounded-full bg-rose-50 text-rose-500 opacity-0 shadow-inner transition-all duration-300 hover:bg-rose-100 active:scale-90 md:flex md:group-hover:scale-100 md:group-hover:opacity-100"
            title="删除事件"
          >
            {isDeleting ? (
              <span className="w-3.5 h-3.5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <TrashIcon size={14} />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
export default TimelineItem
