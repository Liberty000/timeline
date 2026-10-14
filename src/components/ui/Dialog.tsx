import React from "react"

export interface DialogProps {
  isOpen: boolean
  onClose: () => void
  title?: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  maxWidth?: "sm" | "md" | "lg"
}

const maxWidthStyles = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
}

function getFocusableElements(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  )
}

export function Dialog({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = "md",
}: DialogProps) {
  const dialogRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
        return
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = getFocusableElements(dialogRef.current)
        if (focusable.length === 0) return

        const first = focusable[0]
        const last = focusable[focusable.length - 1]

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last?.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first?.focus()
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-end bg-scrim p-0 backdrop-blur-sm animate-fadeIn sm:place-items-center sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "dialog-title" : undefined}
        aria-describedby={description ? "dialog-description" : undefined}
        className={`relative w-full rounded-t-modal border border-line bg-paper p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-modal animate-scaleUp sm:rounded-modal sm:p-6 ${maxWidthStyles[maxWidth]}`}
      >
        {/* Header */}
        {(title || description) && (
          <div className="flex items-start justify-between gap-4 mb-5">
            <div className="min-w-0 flex-1">
              {title && (
                <h2 id="dialog-title" className="cute-display text-lg font-bold text-ink sm:text-xl">
                  {title}
                </h2>
              )}
              {description && (
                <p id="dialog-description" className="mt-1 text-xs text-subtle-ink sm:text-sm">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭弹窗"
              className="grid size-8 shrink-0 place-items-center rounded-full bg-mist text-lg text-subtle-ink transition hover:bg-sage hover:text-ink active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              ×
            </button>
          </div>
        )}

        {/* Content */}
        {children}
      </div>
    </div>
  )
}
export default Dialog
