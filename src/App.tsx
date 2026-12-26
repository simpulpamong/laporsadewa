import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ThemeFrameSync from './components/layout/ThemeFrameSync';
import PwaInstall from './components/pwa/PwaInstall';
import { LoaderCircle } from 'lucide-react';

const CategoryPage  = lazy(() => import('./pages/CategoryPage'));
const NotFoundPage  = lazy(() => import('./pages/NotFoundPage'));
const LaporRedirect = lazy(() => import('./pages/LaporRedirect'));

function RouteFallback() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-slate-950">
      <LoaderCircle className="w-8 h-8 text-blue-400 animate-spin-custom" />
    </div>
  );
}

export default function App() {
  return (
    <>
      <ThemeFrameSync />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/"           element={<HomePage />} />
          <Route path="/lapor"      element={<LaporRedirect />} />
          <Route path="/laporan"    element={<Navigate to="/" replace />} />
          <Route path="/:category"  element={<CategoryPage />} />
          <Route path="*"           element={<NotFoundPage />} />
        </Routes>
      </Suspense>
      <PwaInstall />
    </>
  );
}
