import React from "react"
import { Icon } from "./Icon"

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
    <div className="relative w-full select-none overflow-hidden rounded-2xl border border-line/80 bg-paper/85 p-5 shadow-[0_14px_36px_rgba(38,65,51,0.06)] md:rounded-3xl md:p-6">
      <div className="flex items-start gap-3 md:gap-4">
        <div className="min-w-0">
          <div className="cute-display mb-2 flex min-w-0 items-center gap-2 text-base text-muted-ink md:mb-3">
            <Icon name="clock" size={18} className="shrink-0 text-bluebird md:size-5" />
            <span className="min-w-0 wrap-break-word">{timeStr || "加载中..."}</span>
          </div>
          <h1 className="cute-display text-[2.4rem] leading-tight tracking-tight text-ink md:text-4xl">
            时间记录器
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-muted-ink md:mt-2 md:text-base">
            记录重要的时刻，见证时间的流逝 ✨
          </p>
        </div>
      </div>
    </div>
  )
}
export default Header
