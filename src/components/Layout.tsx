import { Outlet } from "react-router"
import { TabNavigation } from "./TabNavigation"

export const Layout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8fbf7] text-slate-800 antialiased selection:bg-sky-100 selection:text-sky-900 md:flex-row">
      {/* Tab Navigation (Responsive Bottom/Sidebar) */}
      <TabNavigation />

      {/* Main Content Area */}
      <main className="relative flex flex-1 flex-col pb-[calc(6.25rem+env(safe-area-inset-bottom))] md:h-screen md:overflow-y-auto md:pb-0">
        {/* Subtle background decorative shapes */}
        <div className="pointer-events-none absolute right-0 top-0 -z-10 hidden h-96 w-96 rounded-full bg-gradient-to-bl from-sky-100/60 via-emerald-50/30 to-transparent blur-3xl md:block" />
        <div className="pointer-events-none absolute bottom-10 left-10 -z-10 hidden h-80 w-80 rounded-full bg-gradient-to-tr from-rose-100/35 via-amber-50/20 to-transparent blur-3xl md:block" />

        <div className="flex w-full flex-1 flex-col">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
export default Layout
