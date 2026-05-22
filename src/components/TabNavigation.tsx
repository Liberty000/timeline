import React from "react"
import { NavLink } from "react-router"
import { TabRecordIcon, TabStatsIcon, TabMineIcon } from "./icons"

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
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white/80 backdrop-blur-md border-t border-gray-100 px-6 py-2 pb-5 flex justify-around items-center rounded-t-3xl shadow-[0_-8px_30px_rgb(0,0,0,0.04)]">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-1 px-4 rounded-xl transition-all duration-300 ${
                isActive ? "scale-105" : "hover:opacity-80"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="transition-transform duration-300 transform group-hover:scale-110">{tab.icon(isActive)}</div>
                <span
                  className={`text-xs font-medium transition-colors duration-300 ${isActive ? "text-blue-600 font-bold" : "text-gray-400"}`}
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
                    className={`text-xs font-semibold transition-colors duration-300 ${
                      isActive ? "text-blue-600 font-bold" : "text-gray-400 group-hover:text-gray-600"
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
