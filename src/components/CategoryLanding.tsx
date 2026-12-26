import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { useNavigate } from 'react-router-dom';
import { FileText, LoaderCircle } from 'lucide-react';
import SadewaHeadIcon from './ui/SadewaHeadIcon';
import { APP_NAME, APP_TAGLINE } from '@/lib/constants';
import { getLastSubSlug } from '@/lib/navMemory';
import CategorySidebar from './CategorySidebar';
import { PortalScopeProvider } from '@/components/ui/PortalScope';
import AdminWorkspace from './AdminWorkspace';

export default function CategoryLanding() {
  const navigate = useNavigate();
  const [restoring, setRestoring] = useState(true);
  const paneRef = useRef<HTMLDivElement>(null);
  const [paneEl, setPaneEl] = useState<HTMLElement | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches);
  useEffect(() => { setPaneEl(paneRef.current); }, [restoring]);
  useEffect(() => {
    const m = window.matchMedia('(min-width: 768px)');
    const on = () => setIsDesktop(m.matches);
    on();
    m.addEventListener?.('change', on);
    return () => m.removeEventListener?.('change', on);
  }, []);

  useEffect(() => {
    let active = true;
    const fb = setTimeout(() => { if (active) setRestoring(false); }, 1500);
    (async () => {
      try {
        const slug = await getLastSubSlug();
        if (!active) return;
        if (slug) { clearTimeout(fb); navigate(`/${encodeURIComponent(slug)}`, { replace: true }); return; }
      } catch {}
      if (active) { clearTimeout(fb); setRestoring(false); }
    })();
    return () => { active = false; clearTimeout(fb); };
  }, [navigate]);

  if (restoring) {
    return (
      <div className="h-dvh w-full flex flex-col items-center justify-center gap-5 bg-[var(--wa-panel)]">
        <div className="w-[84px] h-[84px] rounded-full bg-[var(--wa-panel-header)] flex items-center justify-center shadow-lg">
          <img src="/assets/sadewa.svg" alt={APP_NAME} className="w-14 h-14 object-contain" />
        </div>
        <div className="text-center">
          <h1 className="text-[28px] font-light text-[var(--wa-text)] tracking-wide">{APP_NAME}</h1>
          <p className="text-[13px] text-[var(--wa-text-muted)] mt-2">{APP_TAGLINE}</p>
        </div>
        <div className="mt-6 flex flex-col items-center gap-3 text-[var(--wa-text-muted)]">
          <LoaderCircle className="w-7 h-7 animate-spin-custom text-[var(--wa-accent)]" />
          <span className="text-xs tracking-wide">Memuat...</span>
        </div>
        <div className="absolute bottom-8 flex items-center gap-2 text-[11px] text-[var(--wa-text-muted)]">
          <span className="inline-block w-2 h-2 rounded-full bg-[var(--wa-accent)]" />
          <span>aman &middot; cepat &middot; resmi</span>
        </div>
      </div>
    );
  }

  const MobileNav = () => (
    <nav className="fixed inset-x-0 bottom-0 z-[130] grid min-h-[68px] grid-cols-2 gap-2 border-t border-[var(--wa-border)] bg-[var(--wa-panel)]/95 px-3 pt-2 pb-[max(10px,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden" aria-label="Navigasi utama">
      {[
        { label: 'Laporan', icon: FileText, active: !adminOpen, onClick: () => setAdminOpen(false) },
        { label: 'Admin', icon: SadewaHeadIcon, active: adminOpen, onClick: () => setAdminOpen(true) },
      ].map(({ label, icon: Icon, active, onClick }) => (
        <button key={label} type="button" onClick={onClick} aria-current={active ? 'page' : undefined} aria-label={label}
          className={cn('inline-flex h-11 items-center justify-center gap-2 rounded-2xl px-4 text-[13px] font-semibold transition-all',
            active ? 'bg-[rgba(var(--wa-accent-rgb),0.14)] text-[var(--wa-accent)] shadow-[inset_0_0_0_1px_rgba(var(--wa-accent-rgb),0.18)]' : 'text-[var(--wa-text-muted)] hover:bg-[var(--wa-list-hover)]')}>
          <Icon className="h-[18px] w-[18px] shrink-0" />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );

  return (
    <div className="h-dvh w-full bg-[var(--wa-app-bg)] overflow-hidden">
      {adminOpen && !isDesktop ? (
        <div className="h-full w-full animate-[wa-route-enter_.16s_ease-out_both]">
          <AdminWorkspace />
        </div>
      ) : (
        <div className="h-full w-full flex">
          <PortalScopeProvider container={paneEl} scoped={Boolean(paneEl) && isDesktop}>
            <div className="w-full md:w-[320px] lg:w-[360px] xl:w-[380px] h-full min-h-0 shrink-0">
              <CategorySidebar onOpenAdmin={() => setAdminOpen(true)} onOpenLaporan={() => setAdminOpen(false)} adminActive={adminOpen} />
            </div>
            <section ref={paneRef} className="hidden md:flex flex-1 min-w-0 flex-col bg-[var(--wa-intro-bg)] relative overflow-hidden">
              {adminOpen ? <AdminWorkspace embedded /> : (
                <div className="relative flex min-h-0 flex-1 flex-col animate-[wa-route-enter_.16s_ease-out_both]">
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
              )}
            </section>
          </PortalScopeProvider>
        </div>
      )}
      <MobileNav />
    </div>
  );
}
