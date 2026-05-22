import { BrowserRouter, Routes, Route } from "react-router"
import Layout from "./components/Layout"
import RecordPage from "./pages/RecordPage"
import StatisticsPage from "./pages/StatisticsPage"
import MinePage from "./pages/MinePage"

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<RecordPage />} />
          <Route path="/statistics" element={<StatisticsPage />} />
          <Route path="/mine" element={<MinePage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
