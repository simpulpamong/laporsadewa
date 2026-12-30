import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Kembalikan posisi gulir ke atas setiap pindah halaman SPA, sebelum halaman baru digambar. */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    // Tanpa ini browser ikut mengembalikan posisi lama saat tombol kembali ditekan, sehingga halaman melompat.
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
