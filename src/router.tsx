import { createHashRouter } from "react-router"
import Layout from "./components/Layout"
import AnnualLeavePage from "./pages/AnnualLeavePage"
import EventPage from "./pages/EventPage"
import MinePage from "./pages/MinePage"

export const router = createHashRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <EventPage />,
      },
      {
        path: "statistics",
        element: <AnnualLeavePage />,
      },
      {
        path: "mine",
        element: <MinePage />,
      },
    ],
  },
])
