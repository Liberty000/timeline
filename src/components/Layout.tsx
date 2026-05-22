import React from "react"
import { TabNavigation } from "./TabNavigation"

interface LayoutProps {
  children: React.ReactNode
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col md:flex-row text-slate-800 antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* Tab Navigation (Responsive Bottom/Sidebar) */}
      <TabNavigation />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col md:h-screen md:overflow-y-auto pb-24 md:pb-0 relative">
        {/* Subtle background decorative shapes */}
        <div className="absolute top-0 right-0 -z-10 w-96 h-96 bg-gradient-to-bl from-sky-100/40 via-sky-50/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 -z-10 w-80 h-80 bg-gradient-to-tr from-pink-100/30 via-purple-50/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="w-full flex-1 flex flex-col">{children}</div>
      </main>
    </div>
  )
}
export default Layout
