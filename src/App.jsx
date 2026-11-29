import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import CpuSchedulerPage from './pages/CpuSchedulerPage';
import MemoryPagingPage from './pages/MemoryPagingPage';
import DeadlockPage from './pages/DeadlockPage';
import DiskSchedulerPage from './pages/DiskSchedulerPage';
import PerformanceComparisonPage from './pages/PerformanceComparisonPage';
import SimulationHistoryPage from './pages/SimulationHistoryPage';
import LearningHubPage from './pages/LearningHubPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/cpu-scheduler" element={<CpuSchedulerPage />} />
            <Route path="/memory-paging" element={<MemoryPagingPage />} />
            <Route path="/deadlock" element={<DeadlockPage />} />
            <Route path="/disk-scheduler" element={<DiskSchedulerPage />} />
            <Route path="/benchmark" element={<PerformanceComparisonPage />} />
            <Route path="/simulation-history" element={<SimulationHistoryPage />} />
            <Route path="/learning-hub" element={<LearningHubPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
