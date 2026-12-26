import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Moon, Send, Settings, Sun, Trash2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { AppProvider } from '@/features/core/AppContext';
import SadewaReportPage from '@/features/sadewa/SadewaReportPage';
import CategorySidebar from '@/components/CategorySidebar';
import AdminWorkspace from '@/components/AdminWorkspace';
import type { CategoryDef } from '@/lib/constants';
import { fetchConfigSWR, findSubcategory, type DynamicFormat } from '@/lib/configCache';
import { getCategoryIdentity } from '@/lib/categoryLogo';
import { useTheme } from '@/lib/theme';
import NotFoundPage from './NotFoundPage';
import { PortalScopeProvider } from '@/components/ui/PortalScope';

function Shimmer({ className }: { className?: string }) {
  return <div className={cn('rounded-xl bg-[var(--wa-panel-header)] animate-shimmer', className)} />;
}

function humanizeSlug(slug?: string) {
  const raw = (slug || '').replace(/[-_]+/g, ' ').trim();
  if (!raw) return 'Laporan';
  return raw.replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Topbar loading: sudah berbentuk topbar asli (bukan skeleton). */
function LoadingTopbar({ title, subtitle, embedded }: { title: string; subtitle: string; embedded?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <header className="wa-mobile-header relative z-40 w-full shrink-0 px-[max(14px,env(safe-area-inset-left))] pt-[max(8px,env(safe-area-inset-top))] pb-2 mb-0 border-b border-[var(--wa-border)]">
      <div className="flex items-center justify-between gap-2 min-h-[52px]">
        <div className="flex items-center gap-1.5 min-w-0">
          <Link
            to="/"
            className="wa-mobile-header-icon w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-full text-[var(--wa-icon)] hover:bg-[rgba(134,150,160,0.1)] transition-colors"
            aria-label="Kembali ke menu kategori"
            title="Kembali"
          >
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <span className="w-10 h-10 rounded-full shrink-0 overflow-hidden bg-[var(--wa-avatar-bg)] border border-[var(--wa-border)] grid place-items-center">
            <img src="/assets/sadewa.svg" className="w-full h-full object-cover" alt="" />
          </span>
          <div className="min-w-0 pl-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="wa-mobile-header-title text-[16px] font-medium text-[var(--wa-text)] leading-tight truncate">{title}</span>
            </div>
            <div className="wa-mobile-header-muted text-[12px] text-[var(--wa-text-muted)] truncate leading-tight mt-0.5">{subtitle}</div>
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className={cn('wa-mobile-header-icon w-10 h-10 rounded-full grid place-items-center text-[var(--wa-icon)] hover:bg-[rgba(134,150,160,0.1)] transition-colors', embedded && 'md:hidden')}
            aria-label="Ganti tema"
            title="Ganti tema"
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>
          <span
            className="wa-mobile-header-icon w-10 h-10 rounded-full grid place-items-center text-[var(--wa-icon)]"
            aria-hidden="true"
            title="Pengaturan"
          >
            <Settings className="w-5 h-5" />
          </span>
        </div>
      </div>
    </header>
  );
}

/** Submit bar loading: tombol kirim sudah terbentuk, hanya nonaktif sementara. */
function LoadingSubmitBar({ embedded }: { embedded?: boolean }) {
  return (
    <div className={cn('relative z-[2] shrink-0 border-t border-[var(--wa-border)] bg-[var(--wa-panel)]/96 backdrop-blur-sm', embedded && 'border-t-0 bg-transparent backdrop-blur-none')}>
      <div className="mx-auto flex w-full max-w-[980px] min-w-0 items-end gap-2 px-3 pb-[calc(10px+env(safe-area-inset-bottom))] pt-3">
        <button
          type="button"
          disabled
          aria-label="Reset laporan"
          className="grid h-[48px] w-[48px] shrink-0 place-items-center rounded-full border border-[var(--wa-sent-surface-border)] bg-[var(--wa-panel)] text-[var(--wa-icon)] shadow-[0_2px_8px_rgba(11,20,26,.14)] opacity-45"
        >
          <Trash2 className="h-[20px] w-[20px]" />
        </button>

        <div className="flex min-h-[48px] min-w-0 flex-1 items-center rounded-[24px] border border-[var(--wa-sent-surface-border)] bg-[var(--wa-panel)] px-4 py-2 shadow-[0_2px_8px_rgba(11,20,26,.14)]">
          <span className="block min-w-0 truncate text-[13px] sm:text-[14px] text-[var(--wa-text-muted)]">
            Memuat laporan...
          </span>
        </div>

        <button
          type="button"
          disabled
          aria-label="Kirim"
          className="wa-send-btn inline-flex h-[48px] shrink-0 cursor-not-allowed items-center justify-center gap-2 rounded-full px-4 text-white opacity-60 shadow-[var(--wa-shadow)] sm:px-5"
        >
          <Send className="h-[20px] w-[20px] translate-x-[1px]" />
          <span className="hidden sm:inline text-[13px] font-bold tracking-wide">Kirim</span>
        </button>
      </div>
    </div>
  );
}

/** Hanya isi form/foto di bawah topbar yang skeleton (bentuk bubble chat). */
function LoadingChatIntro({ title }: { title: string }) {
  return (
    <div className="mb-3 flex flex-col items-center gap-2.5 pt-1">
      <span className="wa-date-chip">HARI INI</span>
      <div className="wa-notice-bubble max-w-[min(92%,520px)] rounded-[10px] px-3 py-1.5 text-center shadow-sm">
        <p className="m-0 text-[11px] leading-snug">
          <span className="font-medium">{title}</span> — isi data dengan lengkap, lalu lampirkan foto dan kirim.
        </p>
      </div>
    </div>
  );
}

function FormContentSkeleton() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 items-start gap-4 pb-2 xl:grid-cols-[minmax(0,1.05fr)_minmax(340px,.95fr)]">
      <div className="flex min-w-0 flex-col gap-2.5">
        <div className="wa-bubble flex w-full max-w-[460px] min-w-0 flex-col gap-2.5 self-start px-3.5 py-3">
          <div className="flex items-center gap-2.5">
            <Shimmer className="h-8 w-8 shrink-0 !rounded-full" />
            <div className="flex-1 space-y-1.5">
              <Shimmer className="h-3.5 w-28" />
              <Shimmer className="h-2.5 w-16" />
            </div>
            <Shimmer className="h-6 w-24 !rounded-full" />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Shimmer className="h-2.5 w-24" />
              <Shimmer className="h-2.5 w-8" />
            </div>
            <Shimmer className="h-1.5 w-full !rounded-full" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Shimmer className="h-9 w-full !rounded-full" />
            <Shimmer className="h-9 w-full !rounded-full" />
          </div>
        </div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="wa-bubble-sent w-full space-y-2 px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-3">
              <Shimmer className="h-3 w-24" />
              <Shimmer className="h-3 w-3 !rounded-full" />
            </div>
            <Shimmer className={i >= 3 ? 'h-20 w-full' : 'h-10 w-full'} />
          </div>
        ))}
      </div>

      <div className="flex min-w-0 flex-col gap-2.5">
        <div className="wa-bubble flex w-full max-w-[460px] min-w-0 flex-col gap-2.5 self-start px-3.5 py-3">
          <div className="flex items-center gap-2.5">
            <Shimmer className="h-8 w-8 shrink-0 !rounded-full" />
            <div className="flex-1 space-y-1.5">
              <Shimmer className="h-3.5 w-32" />
              <Shimmer className="h-2.5 w-20" />
            </div>
            <Shimmer className="h-6 w-12 !rounded-full" />
          </div>
          <Shimmer className="h-8 w-full" />
        </div>
        <div className="wa-bubble-sent flex w-full min-w-0 flex-col gap-3 px-3.5 py-3">
          <div className="grid grid-cols-2 gap-2.5">
            <Shimmer className="h-[78px] w-full !rounded-xl" />
            <Shimmer className="h-[78px] w-full !rounded-xl" />
          </div>
          <Shimmer className="h-36 w-full !rounded-2xl" />
        </div>
        <div className="wa-bubble-sent w-full min-w-0 px-3.5 py-3">
          <div className="grid grid-cols-2 gap-2.5">
            <Shimmer className="h-10 w-full !rounded-full" />
            <Shimmer className="h-10 w-full !rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CategoryPage() {
  const { category: slug } = useParams<{ category: string }>();
  const [adminOpen, setAdminOpen] = useState(false);
  const [paneEl, setPaneEl] = useState<HTMLElement | null>(null);
  const paneRef = useCallback((node: HTMLDivElement | null) => { setPaneEl(node); }, []);
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches);
  useEffect(() => {
    const m = window.matchMedia('(min-width: 768px)');
    const on = () => setIsDesktop(m.matches);
    on();
    m.addEventListener?.('change', on);
    return () => m.removeEventListener?.('change', on);
  }, []);
  const [state, setState] = useState<{
    status: 'loading' | 'ready' | 'notfound';
    cat?: CategoryDef;
    template?: string;
    format?: DynamicFormat | null;
  }>({ status: 'loading' });

  useEffect(() => {
    let off = false;
    (async () => {
      try {
        let cfg;
        try { cfg = await fetchConfigSWR({ force: true }); }
        catch { cfg = await fetchConfigSWR(); }
        if (off) return;
        const sub = findSubcategory(cfg, slug);
        if (!sub) { setState({ status: 'notfound' }); return; }
        const cat = cfg.categories.find(c => c.id === sub.categoryId);
        const identity = getCategoryIdentity({
          id: cat?.id,
          slug: `${cat?.slug ?? ''} ${sub.slug ?? ''}`.trim(),
          name: `${cat?.name ?? ''} ${sub.name ?? ''}`.trim(),
          description: `${cat?.description ?? ''} ${sub.description ?? ''}`.trim(),
        });
        const catDef: CategoryDef = {
          slug: sub.slug,
          name: sub.name,
          description: sub.description || cat?.description || '',
          href: `/${sub.slug}`,
          flow: 'sadewa',
          photoHint: 'Foto lokasi dan dokumentasi',
          image: sub.image || cat?.image || '/assets/sadewa.svg',
          parentCategory: cat ? { id: cat.id, name: cat.name, slug: cat.slug, image: cat.image } : undefined,
          watermarkLogo: identity.logo,
          watermarkBrand: identity.brand,
        };
        document.title = `SADEWA — ${sub.name}`;
        setState({ status: 'ready', cat: catDef, template: sub.format?.template || '', format: (sub.format as DynamicFormat) || null });
      } catch {
        if (!off) setState({ status: 'notfound' });
      }
    })();
    return () => { off = true; };
  }, [slug]);

  if (state.status === 'loading') {
    const loadingTitle = humanizeSlug(slug);
    const loadingSubtitle = 'Memuat formulir laporan...';
    if (isDesktop) {
      return (
        /* Desktop: sidebar + chat pane; topbar & composer sudah terbentuk */
        <div className="flex h-dvh w-full bg-[var(--wa-app-bg)] overflow-hidden">
          <div className="w-[320px] lg:w-[360px] xl:w-[380px] h-full min-h-0 shrink-0">
            <CategorySidebar activeSlug={slug} onOpenAdmin={() => setAdminOpen(true)} onOpenLaporan={() => setAdminOpen(false)} adminActive={adminOpen} />
          </div>
          <div className="relative flex flex-1 min-w-0 h-full min-h-0 flex-col overflow-hidden bg-[var(--wa-app-bg)]">
            <div className="wa-chat-pattern pointer-events-none absolute inset-0 z-0 opacity-60" />
            <LoadingTopbar title={loadingTitle} subtitle={loadingSubtitle} embedded />
            <div className="relative z-[1] flex-1 min-h-0 overflow-y-auto overflow-x-hidden wa-scroll overscroll-contain">
              <main className="mx-auto flex min-h-full w-full min-w-0 max-w-[1320px] flex-col overflow-x-clip px-[max(14px,env(safe-area-inset-left))] pb-6">
                <div className="h-4" />
                <LoadingChatIntro title={loadingTitle} />
                <FormContentSkeleton />
              </main>
            </div>
            <LoadingSubmitBar embedded />
          </div>
        </div>
      );
    }
    return (
      /* Mobile: topbar + submit bar sudah terbentuk, hanya isi form yang skeleton */
      <div className="relative isolate flex h-dvh flex-col overflow-hidden bg-[var(--wa-app-bg)]">
        <div className="wa-chat-pattern pointer-events-none absolute inset-0 z-0 opacity-60" />
        <LoadingTopbar title={loadingTitle} subtitle={loadingSubtitle} />
        <div className="relative z-[1] flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden wa-scroll overscroll-contain">
          <main className="mx-auto flex min-h-full w-full min-w-0 flex-col overflow-x-clip px-[max(14px,env(safe-area-inset-left))] pb-6">
            <div className="h-4" />
            <FormContentSkeleton />
          </main>
        </div>
        <LoadingSubmitBar />
      </div>
    );
  }

  if (state.status === 'notfound' || !state.cat) return <NotFoundPage />;

  return (
    <AppProvider scope={state.cat.slug} category={state.cat}>
      {isDesktop ? (
        /* Desktop: WhatsApp Web shell (sidebar + chat/form pane) */
        <div className="flex h-dvh w-full bg-[var(--wa-app-bg)] overflow-hidden">
          <PortalScopeProvider container={paneEl} scoped={Boolean(paneEl)}>
            <div className="w-[320px] lg:w-[360px] xl:w-[380px] h-full min-h-0 shrink-0">
              <CategorySidebar activeSlug={slug} onOpenAdmin={() => setAdminOpen(true)} onOpenLaporan={() => setAdminOpen(false)} adminActive={adminOpen} />
            </div>
            <div ref={paneRef} className="relative flex-1 min-w-0 h-full min-h-0">
              {adminOpen ? <AdminWorkspace embedded /> : <SadewaReportPage template={state.template ?? ''} format={state.format} embedded />}
            </div>
          </PortalScopeProvider>
        </div>
      ) : (
        /* Mobile: full screen form like WhatsApp chat */
        <div className="min-h-dvh">
          <SadewaReportPage template={state.template ?? ''} format={state.format} />
        </div>
      )}
    </AppProvider>
  );
}
