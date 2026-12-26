import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Kembalikan posisi gulir ke atas setiap pindah halaman SPA. */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const root = document.getElementById('root');
    if (!root) return;
    root.classList.remove('route-changing');
    // Force a clean animation restart without flashing the page background.
    void root.offsetWidth;
    root.classList.add('route-changing');
    const timer = window.setTimeout(() => root.classList.remove('route-changing'), 180);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
