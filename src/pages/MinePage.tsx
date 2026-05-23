import React from "react"
import { TabMineIcon } from "../components/Icons"

const MinePage: React.FC = () => {
  return (
    <div className="flex min-h-[calc(100vh-6rem)] flex-1 items-center justify-center bg-gradient-to-b from-sky-100 via-white to-white p-3 md:min-h-[80vh] md:bg-none md:p-6">
      <div className="flex w-full max-w-md flex-col items-center rounded-2xl border border-slate-100/50 bg-white/80 p-5 text-center shadow-xl shadow-amber-50/20 backdrop-blur-md md:rounded-3xl md:p-8">
        {/* Animated Icon Circle */}
        <div className="w-20 h-20 rounded-full bg-amber-50/50 flex items-center justify-center text-amber-500 shadow-inner mb-6 relative overflow-hidden group">
          <div className="absolute inset-0 bg-amber-100/30 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full" />
          <TabMineIcon size={36} active className="relative z-10 transition-transform duration-500 group-hover:scale-110" />
        </div>

        {/* Title & Tag */}
        <span className="mb-3 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold tracking-wider text-amber-600">TAB 3 • PROFILE</span>

        <h2 className="text-2xl font-bold text-slate-800 tracking-tight mb-2">个人中心</h2>

        <p className="text-slate-400 text-sm max-w-xs leading-relaxed mb-8">
          在这里管理您的个人信息、进行云端备份、自定义偏好主题，与您的专属猫咪伙伴互动。
        </p>

        {/* Status Indicator */}
        <div className="flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-100/50 bg-amber-50/30 px-3 py-4 text-center text-sm font-medium text-amber-600/80">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
          页面设计与功能待完成...
        </div>
      </div>
    </div>
  )
}

export default MinePage
