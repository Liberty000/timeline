import { createHashRouter } from "react-router"
import Layout from "./components/Layout"
import RecordPage from "./pages/RecordPage"
import StatisticsPage from "./pages/StatisticsPage"
import MinePage from "./pages/MinePage"

export const router = createHashRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <RecordPage />,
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
