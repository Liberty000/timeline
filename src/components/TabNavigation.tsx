import React from "react"
import { NavLink } from "react-router"
import { TabMineIcon, TabRecordIcon, TabStatsIcon } from "./Icons"

export const TabNavigation: React.FC = () => {
  const tabs = [
    {
      to: "/",
      label: "记录",
      icon: (active: boolean) => <TabRecordIcon active={active} className={active ? "text-blue-500" : "text-gray-400"} />,
    },
    {
      to: "/statistics",
      label: "统计",
      icon: (active: boolean) => <TabStatsIcon active={active} className={active ? "text-slate-700" : "text-gray-400"} />,
    },
    {
      to: "/mine",
      label: "我的",
      icon: (active: boolean) => <TabMineIcon active={active} className={active ? "text-amber-600" : "text-gray-400"} />,
    },
  ]

  return (
    <nav className="fixed inset-x-8 bottom-[calc(0.65rem+env(safe-area-inset-bottom))] z-50 flex items-center rounded-[1.35rem] bg-white/94 px-2.5 py-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.13)] backdrop-blur-md md:inset-x-auto md:bottom-4 md:left-1/2 md:w-80 md:-translate-x-1/2 md:rounded-2xl md:px-4 md:py-2">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl px-1.5 py-0.5 transition-all duration-300 ${
              isActive ? "scale-105" : "hover:opacity-80"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 ${
                  isActive ? "bg-blue-500 text-white shadow-md shadow-blue-200" : "text-gray-400"
                }`}
              >
                {tab.icon(isActive)}
              </div>
              <span
                className={`text-[11px] font-bold leading-tight transition-colors duration-300 ${isActive ? "text-blue-600" : "text-gray-400"}`}
              >
                {tab.label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
