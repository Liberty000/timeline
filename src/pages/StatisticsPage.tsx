import React from "react"
import { TabStatsIcon } from "../components/icons"

const StatisticsPage: React.FC = () => {
  return (
    <div className="flex-1 flex items-center justify-center p-6 min-h-[80vh]">
      <div className="w-full max-w-md bg-white/70 backdrop-blur-md rounded-3xl p-8 shadow-xl shadow-slate-100 border border-slate-100/50 text-center flex flex-col items-center">
        {/* Animated Icon Circle */}
        <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 shadow-inner mb-6 relative overflow-hidden group">
          <div className="absolute inset-0 bg-slate-100/50 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full" />
          <TabStatsIcon size={36} active className="relative z-10 transition-transform duration-500 group-hover:rotate-12" />
        </div>

        {/* Title & Tag */}
        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold tracking-wider mb-3">TAB 2 • STATS</span>

        <h2 className="text-2xl font-bold text-slate-800 tracking-tight mb-2">时间统计</h2>

        <p className="text-slate-400 text-sm max-w-xs leading-relaxed mb-8">
          通过可视化图表洞察您生活中重要时刻的时间占比与流逝速度，让回忆清晰可见。
        </p>

        {/* Status Indicator */}
        <div className="w-full py-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center gap-2 text-slate-500 font-medium text-sm">
          <span className="w-2 h-2 rounded-full bg-slate-400 animate-pulse" />
          页面设计与功能待完成...
        </div>
      </div>
    </div>
  )
}

export default StatisticsPage
