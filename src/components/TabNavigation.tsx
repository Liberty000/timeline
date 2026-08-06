import React from "react"
import { NavLink } from "react-router"
import { TabMineIcon, TabRecordIcon, TabStatsIcon } from "./Icons"

export function TabNavigation() {
  const tabs = [
    {
      to: "/",
      label: "记录",
      icon: (active: boolean) => <TabRecordIcon active={active} />,
    },
    {
      to: "/statistics",
      label: "统计",
      icon: (active: boolean) => <TabStatsIcon active={active} />,
    },
    {
      to: "/mine",
      label: "我的",
      icon: (active: boolean) => <TabMineIcon active={active} />,
    },
  ]

  return (
    <nav className="fixed inset-x-8 bottom-[calc(0.65rem+env(safe-area-inset-bottom))] z-50 flex items-center gap-1 rounded-xl bg-white/94 p-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.13)] backdrop-blur-md md:inset-x-auto md:bottom-4 md:left-1/2 md:w-80 md:-translate-x-1/2 md:rounded-xl md:p-2">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1.5 py-2 transition-all duration-300 ${
              isActive ? "bg-blue-500 text-white shadow-md shadow-blue-200" : "text-gray-400 hover:bg-slate-100 hover:text-slate-600"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex h-6 w-6 items-center justify-center transition-colors duration-300">
                {tab.icon(isActive)}
              </div>
              <span
                className="text-[11px] font-bold leading-tight transition-colors duration-300"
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
