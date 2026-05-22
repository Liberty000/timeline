import React from "react"
import type { TimelineEvent } from "../types"
import { calculateDateDifference, formatChineseDate } from "../utils/date"
import { GraduationIcon, AirplaneIcon, BriefcaseIcon, HeartIcon, CakeIcon, TrashIcon, StarIcon } from "./icons"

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
    gradient: "from-slate-50/40 via-zinc-50/20 to-white",
    cardBorder: "border-slate-100/50 hover:border-slate-200",
    shadow: "hover:shadow-slate-100/20",
    iconBg: "bg-slate-100/80 text-slate-500",
    tagClass: "bg-slate-100 text-slate-600",
    icon: <StarIcon size={24} />,
    // SVG Backdrop decoration: Abstract starlight constellation
    svgBackdrop: (
      <svg className="absolute right-12 bottom-0 h-16 w-32 -z-10 pointer-events-none opacity-20" viewBox="0 0 120 60">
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
        cardBorder: "border-blue-100/50 hover:border-blue-200",
        shadow: "hover:shadow-blue-100/20",
        iconBg: "bg-blue-100/80 text-blue-500",
        tagClass: "bg-blue-100 text-blue-600",
        icon: <GraduationIcon size={24} />,
        // SVG Backdrop decoration
        svgBackdrop: (
          <svg className="absolute right-12 bottom-0 h-16 w-32 -z-10 pointer-events-none opacity-20" viewBox="0 0 120 60">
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
        gradient: "from-emerald-50/40 via-teal-50/20 to-white",
        cardBorder: "border-emerald-100/50 hover:border-emerald-200",
        shadow: "hover:shadow-emerald-100/20",
        iconBg: "bg-emerald-100/80 text-emerald-500",
        tagClass: "bg-emerald-100 text-emerald-600",
        icon: <AirplaneIcon size={24} />,
        svgBackdrop: (
          <svg className="absolute right-12 bottom-0 h-16 w-32 -z-10 pointer-events-none opacity-25" viewBox="0 0 120 60">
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
        gradient: "from-amber-50/40 via-orange-50/20 to-white",
        cardBorder: "border-amber-100/50 hover:border-amber-200",
        shadow: "hover:shadow-amber-100/20",
        iconBg: "bg-amber-100/80 text-amber-600",
        tagClass: "bg-amber-100 text-amber-700",
        icon: <BriefcaseIcon size={24} />,
        svgBackdrop: (
          <svg className="absolute right-12 bottom-0 h-16 w-36 -z-10 pointer-events-none opacity-15" viewBox="0 0 140 60">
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
        gradient: "from-rose-50/40 via-pink-50/20 to-white",
        cardBorder: "border-rose-100/50 hover:border-rose-200",
        shadow: "hover:shadow-rose-100/20",
        iconBg: "bg-rose-100/80 text-rose-500",
        tagClass: "bg-rose-100 text-rose-600",
        icon: <HeartIcon size={24} />,
        svgBackdrop: (
          <svg className="absolute right-12 bottom-0 h-16 w-32 -z-10 pointer-events-none opacity-20" viewBox="0 0 120 60">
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
        gradient: "from-purple-50/40 via-lavender-50/20 to-white",
        cardBorder: "border-purple-100/50 hover:border-purple-200",
        shadow: "hover:shadow-purple-100/20",
        iconBg: "bg-purple-100/80 text-purple-500",
        tagClass: "bg-purple-100 text-purple-600",
        icon: <CakeIcon size={24} />,
        svgBackdrop: (
          <svg className="absolute right-8 top-1 h-14 w-32 -z-10 pointer-events-none opacity-25" viewBox="0 0 120 50">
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

  const dateLabel = isFuture ? `至 ${event.date.replace(/-/g, ".")} 止` : `自 ${event.date.replace(/-/g, ".")} 起`

  return (
    <div
      className={`group relative bg-gradient-to-br ${theme.gradient} border ${theme.cardBorder} rounded-3xl p-5 flex items-center justify-between gap-4 shadow-sm hover:shadow-md ${theme.shadow} transition-all duration-500 overflow-hidden select-none`}
    >
      {/* Background Graphic Decor */}
      {theme.svgBackdrop}

      {/* Left section: Icon and basic info */}
      <div className="flex items-center gap-4 min-w-0 z-10">
        {/* Rounded Icon Wrapper */}
        <div
          className={`w-14 h-14 rounded-full shrink-0 flex items-center justify-center shadow-inner ${theme.iconBg} transition-transform duration-500 group-hover:scale-110`}
        >
          {theme.icon}
        </div>

        {/* Title, Tag and Date details */}
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-bold text-slate-800 text-base truncate">{event.title}</h4>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${theme.tagClass}`}>#{event.tag}</span>
          </div>
          <p className="text-[11px] text-slate-400 font-semibold leading-none">{formatChineseDate(event.date)}</p>
        </div>
      </div>

      {/* Right section: Duration and actions */}
      <div className="flex items-center gap-3 text-right z-10 shrink-0 select-text">
        <div className="flex flex-col items-end">
          <span className="text-lg md:text-xl font-black text-slate-800 font-[Outfit] tracking-tight whitespace-nowrap">
            {/* Highlight numbers in duration */}
            {durationStr.split(" ").map((part, i) => {
              const num = part.match(/\d+/)
              const unit = part.replace(/\d+/, "")
              return num ? (
                <React.Fragment key={i}>
                  <span className="text-xl md:text-2xl text-slate-900 font-black">{num[0]}</span>
                  <span className="text-[11px] text-slate-400 font-bold ml-0.5 mr-1.5">{unit}</span>
                </React.Fragment>
              ) : (
                <span key={i} className="text-sm text-slate-500">
                  {part}
                </span>
              )
            })}
          </span>
          <span className="text-[10px] text-slate-400 font-bold tracking-wider leading-none mt-1">{dateLabel}</span>
        </div>

        {/* Action button (Arrow chevron by default, replaces with Trash on Hover/Active) */}
        <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
          {/* Chevron */}
          <span className="text-slate-300 font-bold text-lg select-none transition-all duration-300 transform group-hover:scale-0 group-hover:opacity-0 absolute">
            ›
          </span>

          {/* Delete Button */}
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="w-8 h-8 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-500 flex items-center justify-center shadow-inner scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-300 active:scale-90 absolute cursor-pointer"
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
