import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';

// Pages
import Dashboard from './pages/Dashboard';
import ClientAccounts from './pages/ClientAccounts';
import ClientDetail from './pages/ClientDetail';
import AlertsNotifications from './pages/AlertsNotifications';
import Onboarding from './pages/Onboarding';
import Reports from './pages/Reports';

// Analytics
import CampaignPerformance from './pages/analytics/CampaignPerformance';
import AdSetAnalysis from './pages/analytics/AdSetAnalysis';
import CreativeAnalysis from './pages/analytics/CreativeAnalysis';
import LeadTracking from './pages/analytics/LeadTracking';

// Research
import CompetitorIntel from './pages/research/CompetitorIntel';
import ServiceAreaAnalysis from './pages/research/ServiceAreaAnalysis';
import SeasonalTrends from './pages/research/SeasonalTrends';

// Studio
import StaticImageCreator from './pages/studio/StaticImageCreator';
import VideoAdCreator from './pages/studio/VideoAdCreator';
import AssetLibrary from './pages/studio/AssetLibrary';
import TemplateLibrary from './pages/studio/TemplateLibrary';

// Settings
import Integrations from './pages/settings/Integrations';
import Benchmarks from './pages/settings/Benchmarks';
import UserManagement from './pages/settings/UserManagement';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />

        {/* Clients */}
        <Route path="clients" element={<ClientAccounts />} />
        <Route path="clients/:id" element={<ClientDetail />} />

        {/* Alerts */}
        <Route path="alerts" element={<AlertsNotifications />} />

        {/* Reports */}
        <Route path="reports" element={<Reports />} />

        {/* Onboarding */}
        <Route path="onboarding" element={<Onboarding />} />

        {/* Analytics */}
        <Route path="analytics/campaigns" element={<CampaignPerformance />} />
        <Route path="analytics/adsets" element={<AdSetAnalysis />} />
        <Route path="analytics/creatives" element={<CreativeAnalysis />} />
        <Route path="analytics/leads" element={<LeadTracking />} />

        {/* Research */}
        <Route path="research/competitors" element={<CompetitorIntel />} />
        <Route path="research/service-areas" element={<ServiceAreaAnalysis />} />
        <Route path="research/seasonal" element={<SeasonalTrends />} />

        {/* Studio */}
        <Route path="studio/images" element={<StaticImageCreator />} />
        <Route path="studio/video" element={<VideoAdCreator />} />
        <Route path="studio/library" element={<AssetLibrary />} />
        <Route path="studio/templates" element={<TemplateLibrary />} />

        {/* Settings */}
        <Route path="settings/integrations" element={<Integrations />} />
        <Route path="settings/benchmarks" element={<Benchmarks />} />
        <Route path="settings/users" element={<UserManagement />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
