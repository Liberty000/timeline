import React from "react"
import { ClockIcon } from "./Icons"

export const Header: React.FC = () => {
  const [timeStr, setTimeStr] = React.useState("")

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, "0")
      const date = String(now.getDate()).padStart(2, "0")
      const hours = String(now.getHours()).padStart(2, "0")
      const minutes = String(now.getMinutes()).padStart(2, "0")
      setTimeStr(`${year}年${month}月${date}日 ${hours}:${minutes}`)
    }
    updateTime()
    const timer = setInterval(updateTime, 60_000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="relative w-full select-none overflow-hidden rounded-2xl border border-transparent bg-transparent px-5 pb-2 pt-5 text-[#4b3828] shadow-none md:rounded-3xl md:border-sky-100/70 md:bg-white/85 md:p-6 md:text-slate-800 md:shadow-sm md:shadow-slate-200/60">
      <div className="pointer-events-none absolute right-4 top-4 h-16 w-20 opacity-80 md:hidden">
        <div className="absolute right-4 top-3 h-10 w-10 rounded-full border border-white/65 bg-white/55" />
        <div className="absolute right-9 top-0 h-6 w-10 rotate-12 rounded-full border border-emerald-200/55 bg-emerald-100/55" />
        <div className="absolute right-0 top-2 h-7 w-12 -rotate-12 rounded-full border border-emerald-200/55 bg-emerald-100/50" />
      </div>
      <div className="flex items-start gap-3 md:gap-4">
        <div className="min-w-0">
          <div className="cute-display mb-2 flex min-w-0 items-center gap-2 text-[1.35rem] text-[#5f5144] md:mb-3 md:text-base md:font-bold md:text-slate-700">
            <ClockIcon size={18} className="shrink-0 text-[#5f5144] md:size-5 md:text-sky-500" />
            <span className="min-w-0 wrap-break-word">{timeStr || "加载中..."}</span>
          </div>
          <h1 className="cute-display text-[3.1rem] leading-[0.95] tracking-normal text-[#4b3526] drop-shadow-[0_1px_0_rgba(255,255,255,0.75)] md:text-4xl md:text-slate-900">
            时间记录器
          </h1>
          <p className="cute-display mt-2 text-[1.55rem] leading-tight text-[#5f5144]/85 md:mt-2 md:text-xl md:text-slate-500">
            记录重要的时刻，见证时间的流逝 ✨
          </p>
        </div>
      </div>
    </div>
  )
}
export default Header
