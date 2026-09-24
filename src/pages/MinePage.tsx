import React from "react"
import { useAuth } from "../auth/useAuth"
import { Icon } from "../components/Icon"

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
    <div className="flex min-h-[calc(100vh-6rem)] flex-1 items-center justify-center p-3 md:min-h-[80vh] md:p-6">
      <div className="flex w-full max-w-md flex-col items-center rounded-2xl border border-line/80 bg-paper/95 p-5 text-center shadow-[0_24px_56px_rgba(38,65,51,0.10)] md:rounded-3xl md:p-8">
        <div className="relative mb-6 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-sage text-pine shadow-inner">
          {user?.avatar_url ? (
            <img src={user.avatar_url} alt={user.name ?? user.email} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <Icon name="tab-mine-avatar" size={36} className="relative z-10" />
          )}
        </div>

        <span className="mb-3 rounded-full bg-bluebird-soft px-3 py-1 text-xs font-semibold tracking-wider text-bluebird">GOOGLE ACCOUNT</span>

        <h2 className="mb-2 max-w-full break-words text-2xl font-bold tracking-tight text-ink">{user?.name ?? "个人中心"}</h2>
        <p className="mb-8 max-w-full break-words text-sm leading-relaxed text-muted-ink">{user?.email}</p>

        <button
          type="button"
          onClick={() => {
            void handleLogout()
          }}
          disabled={isLoggingOut}
          className="flex h-11 w-full items-center justify-center rounded-2xl bg-pine px-4 text-sm font-bold text-white shadow-lg shadow-pine/15 transition-all hover:-translate-y-0.5 hover:bg-pine-deep disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoggingOut ? "正在退出..." : "退出登录"}
        </button>

        {errorMsg && <p className="mt-4 text-sm font-semibold text-rose-500">{errorMsg}</p>}
      </div>
    </div>
  )
}

export default MinePage
