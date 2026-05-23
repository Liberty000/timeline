export interface TimelineEvent {
  id: string
  title: string
  date: string // YYYY-MM-DD
  notes?: string
  sort_order?: number
  created_at?: string
}
