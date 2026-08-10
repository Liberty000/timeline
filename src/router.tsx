import { createHashRouter } from "react-router"
import Layout from "./components/Layout"
import EventPage from "./pages/EventPage"
import MinePage from "./pages/MinePage"
import StatisticsPage from "./pages/StatisticsPage"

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
        element: <StatisticsPage />,
      },
      {
        path: "mine",
        element: <MinePage />,
      },
    ],
  },
])
