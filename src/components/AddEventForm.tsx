import React from "react"
import type { CreateEventInput } from "../types"
import { EventForm } from "./EventForm"

interface AddEventFormProps {
  onSave: (eventData: CreateEventInput) => Promise<void>
}

export const AddEventForm: React.FC<AddEventFormProps> = ({ onSave }) => {
  return (
    <div className="relative overflow-hidden rounded-[1.35rem] border border-white/85 bg-white/92 p-4 shadow-[0_18px_38px_rgba(111,143,151,0.16)] backdrop-blur-md md:rounded-3xl md:border-slate-100 md:p-6">
      <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-emerald-100/45 blur-2xl" />
      <div className="pointer-events-none absolute -left-8 bottom-12 h-20 w-20 rounded-full bg-rose-100/35 blur-2xl" />
      {/* Decorative leaf tag */}
      <div className="relative mb-4 flex items-center gap-1.5">
        <h3 className="cute-display text-base font-bold text-[#273849]">添加新时间</h3>
        <span className="animate-float-slow text-emerald-500">🌱</span>
      </div>

      <EventForm onSubmit={onSave} submitButtonText="保存" />
    </div>
  )
}
export default AddEventForm
