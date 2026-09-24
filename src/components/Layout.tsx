import { Outlet } from "react-router"
import { TabNavigation } from "./TabNavigation"

export function Layout() {
  return (
    <div className="app-shell flex flex-col text-ink antialiased selection:bg-sage selection:text-pine-deep md:flex-row">
      <TabNavigation />

      <main className="flex min-w-0 flex-1 flex-col pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <div className="flex w-full flex-1 flex-col">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
export default Layout
