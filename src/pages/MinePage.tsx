import React from "react"
import { TabMineIcon } from "../components/icons"

const MinePage: React.FC = () => {
  return (
    <div className="flex-1 flex items-center justify-center p-6 min-h-[80vh]">
      <div className="w-full max-w-md bg-white/70 backdrop-blur-md rounded-3xl p-8 shadow-xl shadow-amber-50/20 border border-slate-100/50 text-center flex flex-col items-center">
        {/* Animated Icon Circle */}
        <div className="w-20 h-20 rounded-full bg-amber-50/50 flex items-center justify-center text-amber-500 shadow-inner mb-6 relative overflow-hidden group">
          <div className="absolute inset-0 bg-amber-100/30 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full" />
          <TabMineIcon size={36} active className="relative z-10 transition-transform duration-500 group-hover:scale-110" />
        </div>

        {/* Title & Tag */}
        <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-semibold tracking-wider mb-3">TAB 3 • PROFILE</span>

        <h2 className="text-2xl font-bold text-slate-800 tracking-tight mb-2">个人中心</h2>

        <p className="text-slate-400 text-sm max-w-xs leading-relaxed mb-8">
          在这里管理您的个人信息、进行云端备份、自定义偏好主题，与您的专属猫咪伙伴互动。
        </p>

        {/* Status Indicator */}
        <div className="w-full py-4 bg-amber-50/30 rounded-2xl border border-amber-100/50 flex items-center justify-center gap-2 text-amber-600/80 font-medium text-sm">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          页面设计与功能待完成...
        </div>
      </div>
    </div>
  )
}

export default MinePage
