import React from "react"
import { ToastContext, type ToastItem, type ToastType } from "./ToastContext"

const typeStyles: Record<ToastType, { bg: string; icon: string }> = {
  success: {
    bg: "border-pine-line bg-sage text-pine-deep shadow-float",
    icon: "🌱",
  },
  error: {
    bg: "border-danger-line bg-danger-soft text-danger shadow-float",
    icon: "⚠️",
  },
  info: {
    bg: "border-bluebird-line bg-bluebird-soft text-bluebird shadow-float",
    icon: "ℹ️",
  },
}

export function ToastProvider({ children }: React.PropsWithChildren) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([])

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = React.useCallback(
    (message: string, type: ToastType = "info") => {
      const id = `${Date.now()}-${Math.random()}`
      setToasts((prev) => [...prev, { id, type, message }])

      setTimeout(() => {
        removeToast(id)
      }, 3500)
    },
    [removeToast]
  )

  const success = React.useCallback((message: string) => showToast(message, "success"), [showToast])
  const error = React.useCallback((message: string) => showToast(message, "error"), [showToast])
  const info = React.useCallback((message: string) => showToast(message, "info"), [showToast])

  const value = React.useMemo(
    () => ({ showToast, success, error, info }),
    [showToast, success, error, info]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 pointer-events-none w-full max-w-sm px-4"
      >
        {toasts.map((toast) => {
          const config = typeStyles[toast.type]
          return (
            <div
              key={toast.id}
              role="alert"
              className={`pointer-events-auto flex w-full items-center gap-2.5 rounded-button border px-4 py-2.5 text-sm font-semibold animate-fadeIn ${config.bg}`}
            >
              <span className="shrink-0">{config.icon}</span>
              <p className="min-w-0 flex-1 leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="关闭通知"
                className="grid size-6 shrink-0 place-items-center rounded-full opacity-60 hover:opacity-100 transition active:scale-90"
              >
                ×
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
export default ToastProvider
