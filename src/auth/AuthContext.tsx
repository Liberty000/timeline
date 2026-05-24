import React from "react"
import { AuthContext } from "../context/Context"
import type { AuthUser } from "../types"

interface AuthMeResponse {
  user: AuthUser
}

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [user, setUser] = React.useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)

  const refreshUser = React.useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me")
      if (res.status === 401) {
        setUser(null)
        return
      }
      if (!res.ok) {
        throw new Error("Failed to load current user")
      }
      const data = (await res.json()) as AuthMeResponse
      setUser(data.user)
    } catch (error) {
      console.error("Failed to refresh authenticated user:", error)
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // setTimeout(fn, 0) defers the setState call (inside refreshUser) out of the effect's
  // synchronous body, which is required to satisfy the react-hooks/set-state-in-effect rule.
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshUser()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refreshUser])

  const login = React.useCallback(() => {
    window.location.href = "/api/auth/google/start"
  }, [])

  const logout = React.useCallback(async function logout() {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" })
      if (!res.ok) {
        throw new Error("Failed to logout")
      }
    } finally {
      // Always clear local state so the user is not stuck in a logged-in UI,
      // even if the network request failed.
      setUser(null)
      window.location.hash = "/"
    }
  }, [])

  const value = React.useMemo(() => ({ user, isLoading, login, logout, refreshUser }), [isLoading, login, logout, refreshUser, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
