import React from "react"
import type { CreateEventInput } from "../types"
import { EventForm } from "./EventForm"

interface AddEventFormProps {
  onSave: (eventData: CreateEventInput) => Promise<void>
}

export const AddEventForm: React.FC<AddEventFormProps> = ({ onSave }) => {
  return (
    <div className="relative overflow-hidden rounded-[1.35rem] border border-line/80 bg-paper/95 p-4 shadow-[0_18px_46px_rgba(38,65,51,0.08)] md:rounded-3xl md:p-6">
      {/* Decorative leaf tag */}
      <div className="relative mb-4 flex items-center gap-1.5">
        <h3 className="cute-display text-base font-bold text-ink">添加新时间</h3>
        <span className="animate-float-slow text-pine">🌱</span>
      </div>

      <EventForm onSubmit={onSave} submitButtonText="保存" />
    </div>
  )
}
export default AddEventForm
