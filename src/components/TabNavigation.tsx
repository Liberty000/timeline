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
    <>
      {/* Mobile Sticky Bottom Bar */}
      <nav className="fixed inset-x-8 bottom-[calc(0.65rem+env(safe-area-inset-bottom))] z-50 flex items-center rounded-[1.35rem] bg-white/94 px-2.5 py-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.13)] backdrop-blur-md md:hidden">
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

      {/* Desktop Vertical Sidebar */}
      <nav className="hidden md:flex flex-col items-center justify-between w-20 py-8 bg-white/70 backdrop-blur-md border-r border-gray-100 shadow-[4px_0_30px_rgb(0,0,0,0.02)] h-screen sticky top-0">
        <div className="flex flex-col items-center gap-2">
          {/* Logo / Home indicator */}
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-400 to-blue-500 flex items-center justify-center shadow-md shadow-blue-100 mb-8">
            <span className="text-white font-bold text-lg">⏳</span>
          </div>
        </div>

        <div className="flex flex-col gap-6 w-full px-2">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1.5 py-3.5 px-2 rounded-2xl transition-all duration-300 group ${
                  isActive ? "bg-blue-50/50 shadow-inner text-blue-600 scale-105" : "text-gray-400 hover:bg-gray-50/80"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="transition-transform duration-300 transform group-hover:scale-110">{tab.icon(isActive)}</div>
                  <span
                    className={`text-xs font-bold transition-colors duration-300 ${
                      isActive ? "text-blue-600" : "text-gray-400 group-hover:text-gray-600"
                    }`}
                  >
                    {tab.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="text-xs text-gray-300 font-medium">v1.0</div>
      </nav>
    </>
  )
}
