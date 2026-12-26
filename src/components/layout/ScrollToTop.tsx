import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Kembalikan posisi gulir ke atas setiap pindah halaman SPA. */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
