import { useEffect, useState } from 'react';
import { Outlet, useMatch, useNavigate } from 'react-router-dom';
import { FileText, LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { APP_NAME } from '@/lib/constants';
import { getLastSubSlug, setLastSubSlug } from '@/lib/navMemory';
import { PortalScopeProvider } from '@/components/ui/PortalScope';
import SadewaHeadIcon from './ui/SadewaHeadIcon';
import CategorySidebar from './CategorySidebar';
import AdminWorkspace from './AdminWorkspace';

export interface ShellContext {
  isDesktop: boolean;
  /** Kunci daftar kategori selama laporan dikirim, supaya pengiriman tidak ditinggalkan di tengah jalan. */
  setLocked: (locked: boolean) => void;
}

/** Subkategori terakhir hanya dibuka otomatis saat aplikasi baru dinyalakan, bukan setiap kali kembali ke menu. */
let restored = false;

/**
 * Kerangka tetap untuk menu dan form laporan. Sidebar dan panel admin berada di
 * sini agar tidak dibuat ulang setiap kali halaman berganti.
 */
export default function WorkspaceShell() {
  const navigate = useNavigate();
  const slug = useMatch('/:category')?.params.category;
  const home = !slug;
  const [restoring, setRestoring] = useState(() => home && !restored);
  const [paneEl, setPaneEl] = useState<HTMLElement | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminMounted, setAdminMounted] = useState(false);
  const [locked, setLocked] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 768px)').matches);

  useEffect(() => {
    const m = window.matchMedia('(min-width: 768px)');
    const on = () => setIsDesktop(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);

  // Form terakhir sudah terbuka; selama belum, menu tidak digambar supaya tidak berkelebat.
  if (restoring && !home) setRestoring(false);

  useEffect(() => {
    if (!restoring) { restored = true; return; }
    let active = true;
    const finish = (last?: string | null) => {
      if (!active) return;
      active = false;
      if (last) navigate(`/${encodeURIComponent(last)}`, { replace: true });
      else setRestoring(false);
    };
    const timer = setTimeout(finish, 1500);
    getLastSubSlug().then(finish, () => finish());
    return () => { active = false; clearTimeout(timer); };
  }, [restoring, navigate]);

  // Pengguna kembali ke menu, jadi pembukaan berikutnya juga mulai dari menu.
  useEffect(() => { if (home && !restoring) void setLastSubSlug(''); }, [home, restoring]);

  if (restoring) {
    return (
      <div className="grid h-dvh w-full place-items-center bg-[var(--wa-app-bg)]">
        {/* Baru terlihat bila pemulihan lambat, jadi tidak berkedip saat cepat. */}
        <div className="flex flex-col items-center gap-5 animate-[overlay-in_.2s_ease-out_.35s_both]">
          <img src="/assets/sadewa.svg" alt={APP_NAME} className="h-16 w-16 object-contain" />
          <LoaderCircle className="h-6 w-6 animate-spin-custom text-[var(--wa-accent)]" />
        </div>
      </div>
    );
  }

  const openAdmin = () => { setAdminMounted(true); setAdminOpen(true); };
  const openLaporan = () => setAdminOpen(false);
  const showList = isDesktop || home;
  const showAdmin = adminOpen && showList;

  return (
    <div className={cn('w-full bg-[var(--wa-app-bg)]', showList ? 'flex h-dvh overflow-hidden' : 'min-h-dvh')}>
      <PortalScopeProvider container={isDesktop ? paneEl : null} scoped={isDesktop && Boolean(paneEl)}>
        {showList ? (
          <div ref={el => { if (el) el.inert = locked; }} className={cn('h-full min-h-0 w-full shrink-0 md:w-[320px] lg:w-[360px] xl:w-[380px]', showAdmin && 'max-md:hidden')}>
            <CategorySidebar activeSlug={slug} onNavigateSub={openLaporan} onOpenAdmin={openAdmin} onOpenLaporan={openLaporan} adminActive={adminOpen} />
          </div>
        ) : null}
        <div ref={setPaneEl} className={cn('relative min-w-0', isDesktop ? 'h-full min-h-0 flex-1 overflow-hidden' : home ? (showAdmin ? 'w-full' : 'hidden') : 'w-full')}>
          {/* Form tetap terpasang saat admin dibuka agar foto dan isian tidak dimuat ulang. */}
          <div className={cn(isDesktop && 'h-full', (showAdmin || (home && !isDesktop)) && 'hidden')}>
            <Outlet context={{ isDesktop, setLocked } satisfies ShellContext} />
          </div>
          {adminMounted && showList ? (
            <div className={cn('h-full', !showAdmin && 'hidden')}><AdminWorkspace embedded={isDesktop} /></div>
          ) : null}
        </div>
      </PortalScopeProvider>

      {home ? (
        <nav className="fixed inset-x-0 bottom-0 z-[130] grid min-h-[68px] grid-cols-2 gap-2 border-t border-[var(--wa-border)] bg-[var(--wa-panel)]/95 px-3 pt-2 pb-[max(10px,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden" aria-label="Navigasi utama">
          {[
            { label: 'Laporan', icon: FileText, active: !adminOpen, onClick: openLaporan },
            { label: 'Admin', icon: SadewaHeadIcon, active: adminOpen, onClick: openAdmin },
          ].map(({ label, icon: Icon, active, onClick }) => (
            <button key={label} type="button" onClick={onClick} aria-current={active ? 'page' : undefined} aria-label={label}
              className={cn('inline-flex h-11 items-center justify-center gap-2 rounded-2xl px-4 text-[13px] font-semibold transition-colors',
                active ? 'bg-[rgba(var(--wa-accent-rgb),0.14)] text-[var(--wa-accent)] shadow-[inset_0_0_0_1px_rgba(var(--wa-accent-rgb),0.18)]' : 'text-[var(--wa-text-muted)] hover:bg-[var(--wa-list-hover)]')}>
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
