import React from "react"
import type { CreateEventInput, TimelineEvent } from "../types"
import { EventForm } from "./EventForm"
import { Icon } from "./Icon"
import { Button } from "./ui/Button"
import { Dialog } from "./ui/Dialog"

export interface DetailEditModalProps {
  event: TimelineEvent
  isOpen: boolean
  onClose: () => void
  onUpdate: (id: string, data: CreateEventInput) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export function DetailEditModal({
  event,
  isOpen,
  onClose,
  onUpdate,
  onDelete,
}: DetailEditModalProps) {
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = React.useState(false)
  const [deleteError, setDeleteError] = React.useState("")

  const handleDelete = async () => {
    setIsDeleting(true)
    setDeleteError("")
    try {
      await onDelete(event.id)
      onClose()
    } catch (err) {
      console.error("DetailEditModal: onDelete failed:", err)
      setDeleteError("删除失败，请重试")
      setIsDeleting(false)
      setIsConfirmingDelete(false)
    }
  }

  const handleDeleteButton = (
    <Button
      type="button"
      variant="danger-soft"
      size="lg"
      fullWidth
      onClick={() => setIsConfirmingDelete(true)}
      rightIcon={<Icon name="trash" size={16} />}
    >
      删除记录
    </Button>
  )

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={isConfirmingDelete ? "删除这条时间记录？" : "编辑时间记录"}
      description={
        isConfirmingDelete ? `“${event.title}”将被永久删除，此操作无法撤销。` : undefined
      }
      maxWidth="md"
    >
      {isConfirmingDelete ? (
        <div className="space-y-4 pt-1">
          {deleteError && (
            <p className="text-sm font-semibold text-danger animate-shake">{deleteError}</p>
          )}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              fullWidth
              disabled={isDeleting}
              onClick={() => setIsConfirmingDelete(false)}
            >
              取消
            </Button>
            <Button
              type="button"
              variant="danger"
              size="lg"
              fullWidth
              isLoading={isDeleting}
              onClick={() => void handleDelete()}
            >
              确认删除
            </Button>
          </div>
        </div>
      ) : (
        <EventForm
          initialData={event}
          onSubmit={(data) => onUpdate(event.id, data)}
          submitButtonText="保存修改"
          onCancel={onClose}
          extraButtons={handleDeleteButton}
        />
      )}
    </Dialog>
  )
}
export default DetailEditModal
