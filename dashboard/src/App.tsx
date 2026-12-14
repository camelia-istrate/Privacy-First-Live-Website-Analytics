import { BrowserRouter, Route, Routes } from 'react-router'
import DashboardLayout from './layouts/DashboardLayout'
import { WebsiteProvider } from './shared/WebsiteContext'
import TrafficSimulatorPage from './features/simulator/TrafficSimulatorPage'
import {
  ConversionFunnelsPage,
  LiveActivityPage,
  NavigationPathsPage,
  NotFoundPage,
  PrivacyCenterPage,
  TrafficOverviewPage,
  TrafficSourcesPage,
  TopPagesPage,
  WebsiteIntegrationPage,
  WebsiteManagementPage,
} from './pages'

export default function App() {
  return (
    <WebsiteProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route index element={<TrafficOverviewPage />} />
            <Route path="pages" element={<TopPagesPage />} />
            <Route path="sources" element={<TrafficSourcesPage />} />
            <Route path="navigation" element={<NavigationPathsPage />} />
            <Route path="funnels" element={<ConversionFunnelsPage />} />
            <Route path="live" element={<LiveActivityPage />} />
            <Route path="simulator" element={<TrafficSimulatorPage />} />
            <Route path="privacy" element={<PrivacyCenterPage />} />
            <Route path="integration" element={<WebsiteIntegrationPage />} />
            <Route path="websites" element={<WebsiteManagementPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </WebsiteProvider>
  )
}
