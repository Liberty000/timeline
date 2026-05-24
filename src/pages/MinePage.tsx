import React from "react"
import { useAuth } from "../auth/useAuth"
import { TabMineIcon } from "../components/Icons"

const MinePage: React.FC = () => {
  const { logout, user } = useAuth()
  const [errorMsg, setErrorMsg] = React.useState("")
  const [isLoggingOut, setIsLoggingOut] = React.useState(false)

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true)
      setErrorMsg("")
      await logout()
    } catch (error) {
      console.error("Failed to logout:", error)
      setErrorMsg("退出登录失败，请稍后重试")
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-6rem)] flex-1 items-center justify-center bg-gradient-to-b from-sky-100 via-white to-white p-3 md:min-h-[80vh] md:p-6">
      <div className="flex w-full max-w-md flex-col items-center rounded-2xl border border-slate-100/50 bg-white/80 p-5 text-center shadow-xl shadow-amber-50/20 backdrop-blur-md md:rounded-3xl md:p-8">
        <div className="relative mb-6 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-amber-50/50 text-amber-500 shadow-inner">
          {user?.avatar_url ? (
            <img src={user.avatar_url} alt={user.name ?? user.email} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <TabMineIcon size={36} active className="relative z-10" />
          )}
        </div>

        <span className="mb-3 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold tracking-wider text-amber-600">GOOGLE ACCOUNT</span>

        <h2 className="mb-2 max-w-full break-words text-2xl font-bold tracking-tight text-slate-800">{user?.name ?? "个人中心"}</h2>
        <p className="mb-8 max-w-full break-words text-sm leading-relaxed text-slate-400">{user?.email}</p>

        <button
          type="button"
          onClick={() => {
            void handleLogout()
          }}
          disabled={isLoggingOut}
          className="flex h-11 w-full items-center justify-center rounded-2xl bg-slate-900 px-4 text-sm font-bold text-white shadow-lg shadow-slate-200 transition-all hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoggingOut ? "正在退出..." : "退出登录"}
        </button>

        {errorMsg && <p className="mt-4 text-sm font-semibold text-rose-500">{errorMsg}</p>}
      </div>
    </div>
  )
}

export default MinePage
