import type { CreateEventInput } from "../types"
import { EventForm } from "./EventForm"
import { Card, CardHeader, CardTitle } from "./ui/Card"

export interface AddEventFormProps {
  onSave: (eventData: CreateEventInput) => Promise<void>
}

export function AddEventForm({ onSave }: AddEventFormProps) {
  return (
    <Card variant="default" padding="md">
      <CardHeader className="mb-4">
        <CardTitle className="flex items-center gap-1.5">
          <span>添加新时间</span>
          <span className="animate-float-slow text-pine">🌱</span>
        </CardTitle>
      </CardHeader>

      <EventForm onSubmit={onSave} submitButtonText="保存" />
    </Card>
  )
}
export default AddEventForm
