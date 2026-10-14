import { RouterProvider } from "react-router"
import { AuthProvider } from "./auth/AuthProvider"
import { AuthGate } from "./components/AuthGate"
import { ToastProvider } from "./components/ui/Toast"
import { router } from "./router"

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AuthGate>
          <RouterProvider router={router} />
        </AuthGate>
      </ToastProvider>
    </AuthProvider>
  )
}
