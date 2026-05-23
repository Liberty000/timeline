import React from "react"
import type { TimelineEvent } from "../types"
import { TrashIcon } from "./Icons"
import { EventForm } from "./EventForm"

interface DetailEditModalProps {
  event: TimelineEvent
  isOpen: boolean
  onClose: () => void
  onUpdate: (id: string, data: { title: string; date: string; notes?: string }) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export const DetailEditModal: React.FC<DetailEditModalProps> = ({
  event,
  isOpen,
  onClose,
  onUpdate,
  onDelete,
}) => {
  const [isDeleting, setIsDeleting] = React.useState(false)

  // Handle escape key to close
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleDelete = async () => {
    console.log("DetailEditModal: handleDelete triggered for event", event.id)
    if (window.confirm(`确定要删除“${event.title}”吗？此操作无法撤销。`)) {
      console.log("DetailEditModal: confirmation accepted, calling onDelete")
      setIsDeleting(true)
      try {
        await onDelete(event.id)
        console.log("DetailEditModal: onDelete completed successfully, calling onClose")
        onClose()
      } catch (err) {
        console.error("DetailEditModal: onDelete failed:", err)
        alert("删除失败，请重试")
      } finally {
        setIsDeleting(false)
      }
    } else {
      console.log("DetailEditModal: confirmation rejected")
    }
  }

  const handleDeleteButton = (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-50 text-rose-500 py-3.5 text-sm font-bold tracking-widest transition-all duration-300 hover:bg-rose-100 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 cursor-pointer border border-rose-100/40"
    >
      {isDeleting ? (
        <span className="w-4 h-4 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
      ) : (
        <>
          删除记录
          <TrashIcon size={16} />
        </>
      )}
    </button>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-md animate-fadeIn">
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Box */}
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-white/60 bg-white/94 p-6 shadow-2xl backdrop-blur-md md:p-8 animate-scaleUp">
        {/* Decorative elements */}
        <div className="pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full bg-sky-100/40 blur-xl" />
        <div className="pointer-events-none absolute -left-8 bottom-4 h-24 w-24 rounded-full bg-emerald-50/50 blur-xl" />

        {/* Top-Right Action Buttons */}
        <div className="absolute right-4 top-4">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition active:scale-95 cursor-pointer"
            title="关闭"
          >
            <span className="text-xl leading-none">&times;</span>
          </button>
        </div>

        {/* Reusable Form */}
        <div className="space-y-4">
          <h3 className="cute-display text-base font-bold text-[#273849]">编辑时间记录</h3>
          <EventForm
            initialData={event}
            onSubmit={(data) => onUpdate(event.id, data)}
            submitButtonText="保存修改"
            onCancel={onClose}
            extraButtons={handleDeleteButton}
          />
        </div>
      </div>
    </div>
  )
}
export default DetailEditModal
