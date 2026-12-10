import { Navigate, Route, Routes } from 'react-router-dom';
import Shell from './components/Shell';
import Overview from './pages/Overview';
import Campaigns from './pages/Campaigns';
import AdSets from './pages/AdSets';
import Creatives from './pages/Creatives';
import Audience from './pages/Audience';
import History from './pages/History';
import CallCenter from './pages/CallCenter';
import Appointments from './pages/Appointments';
import LeadQuality from './pages/LeadQuality';
import Pipeline from './pages/Pipeline';
import Attribution from './pages/Attribution';
import CallAI from './pages/CallAI';
import Clients from './pages/Clients';
import ClientDetail from './pages/ClientDetail';
import Agency from './pages/Agency';
import Integrations from './pages/Integrations';

export default function App() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Overview />} />
        <Route path="campaigns" element={<Campaigns />} />
        <Route path="ad-sets" element={<AdSets />} />
        <Route path="creatives" element={<Creatives />} />
        <Route path="audience" element={<Audience />} />
        <Route path="history" element={<History />} />
        <Route path="call-center" element={<CallCenter />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="lead-quality" element={<LeadQuality />} />
        <Route path="pipeline" element={<Pipeline />} />
        <Route path="attribution" element={<Attribution />} />
        <Route path="call-ai" element={<CallAI />} />
        <Route path="clients" element={<Clients />} />
        <Route path="clients/:id" element={<ClientDetail />} />
        <Route path="agency" element={<Agency />} />
        <Route path="integrations" element={<Integrations />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
