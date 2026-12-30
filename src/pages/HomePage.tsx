import { useEffect } from 'react';
import { APP_NAME, APP_TAGLINE } from '@/lib/constants';

/** Isi panel kanan desktop saat belum ada subkategori terbuka. Di HP layar ini diisi daftar kategori. */
export default function HomePage() {
  useEffect(() => {
    document.title = `${APP_NAME} - ${APP_TAGLINE}`;
  }, []);
  return (
    <div className="wa-page-enter relative flex h-full min-h-0 flex-col bg-[var(--wa-intro-bg)]">
      <div className="wa-chat-pattern absolute inset-0 opacity-100" />
      <div className="relative flex-1 flex flex-col items-center justify-center px-10 text-center">
        <div className="w-[280px] max-w-full mb-8 select-none">
          <img src="/assets/sadewa-full.svg" alt={APP_NAME} className="w-full h-auto wa-intro-logo" />
        </div>
        <h2 className="text-[32px] font-light text-[var(--wa-text)] tracking-tight mb-3">{APP_NAME} Web</h2>
        <p className="text-[14px] leading-7 text-[var(--wa-text-muted)] max-w-[560px]">
          Kirim laporan Satpol PP Ponorogo dengan cepat dan mudah.
          Pilih kategori di panel kiri, lalu pilih subkategori untuk membuka formulir laporan.
        </p>
        <div className="mt-10 flex items-center gap-6 text-[13px] text-[var(--wa-text-muted)]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--wa-accent)]" />
            <span>Terenkripsi & aman</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--wa-accent)]" />
            <span>Mudah digunakan</span>
          </div>
        </div>
        <div className="absolute bottom-10 text-[13px] text-[var(--wa-text-muted)] flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current opacity-70" aria-hidden="true"><path d="M12 1a9 9 0 00-9 9v3a3 3 0 003 3h1v-7H6a7 7 0 0114 0h-1v7h1a3 3 0 003-3v-3a9 9 0 00-9-9zm-1 19h2v2h-2z"/></svg>
          <span>{APP_TAGLINE}</span>
        </div>
      </div>
    </div>
  );
}
