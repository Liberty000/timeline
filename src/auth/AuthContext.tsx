import React from "react"
import type { AuthUser } from "../types"

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  login: () => void
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

export const AuthContext = React.createContext<AuthContextValue | null>(null)
