import React from "react"
import { useAuth } from "../auth/useAuth"
import { ClockIcon } from "./Icons"

export function AuthGate({ children }: React.PropsWithChildren): React.ReactNode {
  const { isLoading, login, user, refreshUser } = useAuth()
  const isUnauthenticated = !isLoading && !user
  const [googleClientId, setGoogleClientId] = React.useState<string | null>(null)
  const [isGsiLoaded, setIsGsiLoaded] = React.useState(false)
  const [isGsiAuthenticating, setIsGsiAuthenticating] = React.useState(false)
  const gsiButtonRef = React.useRef<HTMLDivElement>(null)

  const [loginError, setLoginError] = React.useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search)
    const error = params.get("login_error")
    if (error) {
      // Remove the param from the URL so it doesn't persist on refresh.
      params.delete("login_error")
      const newUrl = [window.location.pathname, params.toString() ? `?${params.toString()}` : ""].join("")
      window.history.replaceState(null, "", newUrl)
    }
    return error
  })

  // Fetch client ID for GSI
  React.useEffect(() => {
    if (!isUnauthenticated) {
      return
    }

    fetch("/api/auth/config")
      .then((res) => res.json())
      .then((data) => {
        const config = data as { googleClientId?: string }
        if (config.googleClientId) {
          setGoogleClientId(config.googleClientId)
        }
      })
      .catch((err) => console.error("Failed to load auth config:", err))
  }, [isUnauthenticated])

  // Define GSI callback using function syntax to comply with AGENTS.md
  const handleCredentialResponse = React.useCallback(
    async function (response: { credential: string }) {
      try {
        setIsGsiAuthenticating(true)
        setLoginError(null)
        const res = await fetch("/api/auth/google/gsi", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ credential: response.credential }),
        })
        if (!res.ok) {
          throw new Error("GSI authentication failed")
        }
        await refreshUser()
      } catch (err) {
        console.error("[AuthGate] GSI login callback failed:", err)
        setLoginError("server_error")
      } finally {
        setIsGsiAuthenticating(false)
      }
    },
    [refreshUser]
  )

  // Initialize Google Identity Services
  React.useEffect(() => {
    if (!isUnauthenticated || !googleClientId) {
      return
    }

    const clientId = googleClientId
    let intervalId: number

    function initGsi() {
      if (window.google?.accounts?.id) {
        clearInterval(intervalId)
        setIsGsiLoaded(true)

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
        })

        if (gsiButtonRef.current) {
          window.google.accounts.id.renderButton(gsiButtonRef.current, {
            type: "standard",
            theme: "outline",
            size: "large",
            text: "signin_with",
            shape: "rectangular",
            logo_alignment: "left",
            width: "320", // comfortable width for GSI button
          })
        }

        // Trigger Google One Tap only after auth status is confirmed unauthenticated.
        window.google.accounts.id.prompt()
      }
    }

    if (window.google?.accounts?.id) {
      initGsi()
    } else {
      intervalId = window.setInterval(initGsi, 100)
    }

    return () => {
      clearInterval(intervalId)
      if (window.google?.accounts?.id) {
        window.google.accounts.id.cancel()
      }
    }
  }, [isUnauthenticated, googleClientId, handleCredentialResponse])

  if (isLoading || isGsiAuthenticating) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fbf7] px-6 text-slate-500">
        <div className="flex items-center gap-3 rounded-2xl border border-sky-100 bg-white/85 px-5 py-4 shadow-sm shadow-slate-200/60">
          <span className="h-5 w-5 rounded-full border-2 border-sky-500 border-t-transparent animate-spin" />
          <span className="text-sm font-semibold">
            {isGsiAuthenticating ? "正在进行 Google 登录验证..." : "正在确认登录状态..."}
          </span>
        </div>
      </div>
    )
  }

  if (isUnauthenticated) {
    return (
      <div className="relative flex min-h-screen overflow-hidden bg-gradient-to-b from-[#bfeaff] via-[#eff9f5] to-[#fffdf7] px-4 py-10 text-slate-800">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[24rem] overflow-hidden">
          <div className="absolute -left-10 top-28 h-20 w-44 rounded-full bg-white/70 blur-xl" />
          <div className="absolute left-24 top-16 h-24 w-56 rounded-full bg-white/60 blur-xl" />
          <div className="absolute -right-8 top-0 h-40 w-52 rounded-bl-full bg-[#c9e8c7]/55 blur-sm" />
        </div>

        <main className="relative mx-auto flex w-full max-w-md flex-col justify-center">
          <div className="rounded-[1.35rem] border border-white/70 bg-white/72 p-6 shadow-[0_10px_28px_rgba(112,144,151,0.12)] backdrop-blur-md md:rounded-[32px] md:p-8">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 shadow-inner">
              <ClockIcon size={26} />
            </div>
            <h1 className="cute-display text-[3rem] leading-none tracking-normal text-[#4b3526]">时间记录器</h1>
            <p className="mt-4 text-sm leading-6 text-slate-500">
              使用 Google 账号登录后，时间线会按账号独立保存，只能查看和管理自己的记录。
            </p>

            {/* Google GSI Branded Sign-In Button */}
            <div className="mt-8 flex flex-col items-center justify-center gap-4">
              <div ref={gsiButtonRef} className="w-full flex justify-center min-h-[44px]" />
              
              {!isGsiLoaded && (
                <button
                  type="button"
                  onClick={() => {
                    setLoginError(null)
                    login()
                  }}
                  className="flex h-12 w-full items-center justify-center gap-3 rounded-2xl bg-slate-900 px-4 text-sm font-bold text-white shadow-lg shadow-slate-200 transition-all hover:-translate-y-0.5 hover:bg-slate-800 active:translate-y-0"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm font-black text-slate-900">G</span>
                  使用 Google 登录 (重定向)
                </button>
              )}
            </div>

            {loginError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                {loginError === "email_not_allowed"
                  ? "该 Google 账号未被授权访问，请联系管理员。"
                  : "登录过程中发生错误，请稍后重试。"}
              </div>
            )}
          </div>
        </main>
      </div>
    )
  }

  return children
}
