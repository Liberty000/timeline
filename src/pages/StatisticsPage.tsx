import React from "react"
import { TabStatsIcon } from "../components/Icons"

const StatisticsPage: React.FC = () => {
  return (
    <div className="flex min-h-[calc(100vh-6rem)] flex-1 items-center justify-center bg-gradient-to-b from-sky-100 via-white to-white p-3 md:min-h-[80vh] md:bg-none md:p-6">
      <div className="flex w-full max-w-md flex-col items-center rounded-2xl border border-slate-100/50 bg-white/80 p-5 text-center shadow-xl shadow-slate-100 backdrop-blur-md md:rounded-3xl md:p-8">
        {/* Animated Icon Circle */}
        <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 shadow-inner mb-6 relative overflow-hidden group">
          <div className="absolute inset-0 bg-slate-100/50 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full" />
          <TabStatsIcon size={36} active className="relative z-10 transition-transform duration-500 group-hover:rotate-12" />
        </div>

        {/* Title & Tag */}
        <span className="mb-3 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold tracking-wider text-slate-600">TAB 2 • STATS</span>

        <h2 className="text-2xl font-bold text-slate-800 tracking-tight mb-2">时间统计</h2>

        <p className="text-slate-400 text-sm max-w-xs leading-relaxed mb-8">
          通过可视化图表洞察您生活中重要时刻的时间占比与流逝速度，让回忆清晰可见。
        </p>

        {/* Status Indicator */}
        <div className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-slate-50 px-3 py-4 text-center text-sm font-medium text-slate-500">
          <span className="w-2 h-2 rounded-full bg-slate-400 animate-pulse" />
          页面设计与功能待完成...
        </div>
      </div>
    </div>
  )
}

export default StatisticsPage
