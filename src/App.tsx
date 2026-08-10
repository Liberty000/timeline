import { RouterProvider } from "react-router"
import { AuthProvider } from "./auth/AuthProvider"
import { AuthGate } from "./components/AuthGate"
import { router } from "./router"

export default function App() {
  return (
    <AuthProvider>
      <AuthGate>
        <RouterProvider router={router} />
      </AuthGate>
    </AuthProvider>
  )
}
