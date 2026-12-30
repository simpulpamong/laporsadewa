import { Routes, Route, Navigate } from 'react-router-dom';
import WorkspaceShell from './components/WorkspaceShell';
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import LaporRedirect from './pages/LaporRedirect';
import NotFoundPage from './pages/NotFoundPage';
import ThemeFrameSync from './components/layout/ThemeFrameSync';
import PwaInstall from './components/pwa/PwaInstall';

/** Halaman tidak dipecah per rute: form adalah inti aplikasi, dan jeda `lazy` membuat panelnya sempat kosong. */
export default function App() {
  return (
    <>
      <ThemeFrameSync />
      <Routes>
        <Route element={<WorkspaceShell />}>
          <Route path="/"          element={<HomePage />} />
          <Route path="/:category" element={<CategoryPage />} />
        </Route>
        <Route path="/lapor"      element={<LaporRedirect />} />
        <Route path="/laporan"    element={<Navigate to="/" replace />} />
        <Route path="*"           element={<NotFoundPage />} />
      </Routes>
      <PwaInstall />
    </>
  );
}
