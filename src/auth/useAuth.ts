import React from "react"
import { AuthContext } from "./AuthContext"

export const useAuth = () => {
  const value = React.useContext(AuthContext)
  if (!value) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return value
}
