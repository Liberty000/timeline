export interface TimelineEvent {
  id: string
  title: string
  date: string // YYYY-MM-DD
  time?: string // HH:MM (optional)
  tag: string // customizable tag
}
