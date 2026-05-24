export interface TimelineEvent {
  id: string
  user_id: string
  title: string
  date: string // YYYY-MM-DD
  notes?: string
  sort_order?: number
  created_at?: string
}

export interface AuthUser {
  id: string
  email: string
  name?: string
  avatar_url?: string
}
