import { NavLink } from "react-router"
import { Icon } from "./Icon"

export function TabNavigation() {
  const tabs = [
    {
      to: "/",
      label: "时间记录",
      icon: (active: boolean) => <Icon name="tab-record" active={active} size={24} />,
    },
    {
      to: "/statistics",
      label: "年假记录",
      icon: (active: boolean) => <Icon name="tab-stats" active={active} size={24} />,
    },
    {
      to: "/mine",
      label: "我的",
      icon: (active: boolean) => <Icon name="tab-mine" active={active} size={24} />,
    },
  ]

  return (
    <nav
      aria-label="主导航"
      className="fixed inset-x-0 bottom-0 z-50 flex items-center gap-1 border-t border-line bg-paper/95 px-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_28px_rgba(31,73,58,0.08)] backdrop-blur-md md:sticky md:inset-auto md:top-0 md:h-dvh md:w-20 md:shrink-0 md:self-start md:flex-col md:items-stretch md:justify-start md:gap-2 md:border-r md:border-t-0 md:bg-paper/80 md:px-2 md:py-6 md:shadow-none xl:w-52 xl:px-4"
    >
      <div className="mb-5 hidden items-center justify-center gap-3 text-pine-deep md:flex xl:justify-start xl:px-2">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-sage text-pine">
          <Icon name="leaf" size={23} />
        </span>
        <span className="hidden text-sm font-bold tracking-[0.12em] xl:block">时间记录器</span>
      </div>
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2 md:min-h-16 md:flex-none xl:min-h-12 xl:flex-row xl:justify-start xl:gap-3 xl:px-3 ${
              isActive ? "bg-pine text-white shadow-sm shadow-pine/20" : "text-muted-ink hover:bg-sage hover:text-pine-deep"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="flex h-6 w-6 shrink-0 items-center justify-center">{tab.icon(isActive)}</div>
              <span className="text-[11px] font-bold leading-tight md:text-[10px] xl:text-sm">{tab.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
