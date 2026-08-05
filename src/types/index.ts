export type { CreateEventInput, TimelineEvent } from "../contracts/events"

export interface AuthUser {
  id: string
  email: string
  name?: string
  avatar_url?: string
}
