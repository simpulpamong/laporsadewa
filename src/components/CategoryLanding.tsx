import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Moon, Sun, CircleHelp, ArrowLeft, RefreshCw, FileText, LoaderCircle, ChevronRight, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/cn';
import { getKategoriIcon } from './KategoriIcons';
import { APP_NAME, APP_TAGLINE } from '@/lib/constants';
import { resolveKategoriImage, resolveKategoriImageOrNull } from '@/lib/kategoriImage';
import { getCategoryLogoSrc } from '@/lib/categoryLogo';
import { useTheme } from '@/lib/theme';
import { fetchConfigSWR, type DynamicCategory, type DynamicConfig, type DynamicSubcategory } from '@/lib/configCache';
import { getLastCatId, getLastSubSlug, setLastCatId, setLastSubSlug } from '@/lib/navMemory';
import LandingGuideSheet from '@/features/landing/LandingGuideSheet';
import BatikBackdrop from './layout/BatikBackdrop';

function sortItems<T extends { order?: number; name: string; id: string }>(arr: T[]) {
  return [...arr].sort((a, b) => {
    const oa = Number.isFinite(a.order) ? a.order! : Infinity;
    const ob = Number.isFinite(b.order) ? b.order! : Infinity;
    return oa - ob || a.name.localeCompare(b.name);
  });
}

function SkeletonCard() {
  return (
    <div className="flex items-center gap-4 p-4 rounded-2xl border border-white/[0.06] bg-slate-900/60">
      <div className="w-12 h-12 rounded-xl bg-slate-800 animate-shimmer shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 w-2/3 rounded-full bg-slate-800 animate-shimmer" />
        <div className="h-2.5 w-1/2 rounded-full bg-slate-800/60 animate-shimmer" />
      </div>
    </div>
  );
}

export default function CategoryLanding() {
  const navigate = useNavigate();
  const { theme, toggleTheme, mounted: themeMounted } = useTheme();

  const [restoring, setRestoring] = useState(true);
  const [cats, setCats]     = useState<DynamicCategory[]>([]);
  const [subs, setSubs]     = useState<DynamicSubcategory[]>([]);
  const [selCat, setSelCat] = useState<DynamicCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');
  const [retry, setRetry]   = useState(0);
  const [guideOpen, setGuideOpen] = useState(false);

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

  useEffect(() => {
    if (restoring) return;
    let off = false;
    const apply = (cfg: DynamicConfig) => {
      if (off) return;
      setError('');
      const nextCats = sortItems(cfg.categories.filter(c => c.active !== false));
      const nextSubs = sortItems(cfg.subcategories.filter(s => s.active !== false));
      setCats(nextCats); setSubs(nextSubs); setLoading(false);
      getLastCatId().then(id => {
        if (!id || off) return;
        const found = nextCats.find(c => c.id === id);
        if (found) setSelCat(found);
      }).catch(() => {});
    };
    const refresh = (force = false) => {
      fetchConfigSWR({ force }).then(apply).catch((e: unknown) => {
        if (off) return;
        setLoading(false);
        setError(e instanceof Error ? e.message : 'Gagal memuat kategori laporan.');
      });
    };
    refresh(retry > 0);
    const onVis   = () => { if (document.visibilityState === 'visible') refresh(true); };
    const onFocus = () => refresh(true);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', onFocus);
    return () => { off = true; document.removeEventListener('visibilitychange', onVis); window.removeEventListener('focus', onFocus); };
  }, [restoring, retry]);

  /* ── Splash screen ── */
  if (restoring) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-6 bg-slate-950 px-6">
        <div className="relative">
          <div className="absolute inset-0 rounded-3xl bg-blue-500/10 blur-2xl scale-150" />
          <img src="/assets/sadewa.svg" alt={APP_NAME} className="relative w-20 h-20 rounded-2xl shadow-2xl" />
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-black text-white tracking-tight">{APP_NAME}</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">{APP_TAGLINE}</p>
        </div>
        <LoaderCircle className="w-5 h-5 text-blue-400 animate-spin-custom" />
      </div>
    );
  }

  const filteredSubs = selCat ? subs.filter(s => s.categoryId === selCat.id) : [];

  return (
    <main className="relative isolate min-h-dvh w-full bg-slate-950 px-5 py-[clamp(24px,6vw,72px)] sm:px-[max(24px,calc((100vw-1040px)/2))]">
      <BatikBackdrop />
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(37,99,235,.1),transparent),radial-gradient(ellipse_60%_40%_at_85%_110%,rgba(217,154,43,.06),transparent)]" />

      {/* Header */}
      <header className="relative z-10 mb-8">
        <div className="mx-auto flex w-full max-w-[820px] items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src="/assets/sadewa.svg" alt={APP_NAME} className="w-8 h-8 rounded-xl shadow-sm shrink-0" />
            <span className="font-black text-sm text-white tracking-wide truncate">{APP_NAME}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-800 bg-slate-900/60 text-slate-300 hover:text-white hover:border-slate-700 hover:bg-slate-800 text-xs font-semibold transition-colors"
            >
              <CircleHelp className="w-4 h-4" />
              <span className="hidden sm:inline">Panduan</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="w-10 h-10 inline-flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900/60 text-slate-300 hover:text-white hover:border-slate-700 hover:bg-slate-800 transition-colors"
              aria-label="Ganti tema"
            >
              {themeMounted
                ? theme === 'light' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />
                : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto w-full max-w-[820px]">
        {/* Hero */}
        <div className="mb-10 text-center">
          <div className="mx-auto mb-5 flex w-full max-w-[520px] flex-col items-center gap-1">
            <img src="/assets/sadewa-full.svg" alt={`${APP_NAME} — ${APP_TAGLINE}`} className="w-full max-w-[400px] invert dark:invert" />
            <p className="w-full max-w-[420px] text-center text-[clamp(.58rem,1.6vw,.7rem)] font-semibold uppercase tracking-[.16em] text-slate-500">
              {APP_TAGLINE}
            </p>
          </div>
          <div className="flex flex-col items-center text-center gap-1.5">
            <h2 className="font-display text-2xl sm:text-[28px] font-normal leading-none tracking-wide text-slate-100">SATUAN POLISI PAMONG PRAJA</h2>
            <p className="font-script -rotate-1 text-3xl sm:text-[34px] font-normal leading-tight text-amber-400">Kabupaten Ponorogo</p>
          </div>
        </div>

        {/* Back button (sub mode) */}
        {selCat && (
          <div className="mb-4 animate-fade-up">
            <button
              type="button"
              onClick={() => { setSelCat(null); void setLastCatId(''); }}
              className="inline-flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-sm text-slate-300 hover:text-white hover:border-slate-700 hover:bg-slate-800 transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <img src={getCategoryLogoSrc(selCat)} alt="" className="w-5 h-5 rounded object-contain" />
              <span className="font-semibold">Kembali ke kategori</span>
            </button>
          </div>
        )}

        {/* Section label */}
        <div className="mb-4 flex items-center gap-3">
          <div className="inline-flex items-center gap-2 min-w-0">
            <span className="shrink-0 w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 flex items-center justify-center">
              <LayoutGrid className="w-3.5 h-3.5" />
            </span>
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-slate-500 truncate">
              {selCat ? `${selCat.name} — Pilih subkategori` : 'Pilih kategori laporan'}
            </span>
          </div>
          <div className="flex-1 h-px bg-slate-800/90" />
          {!loading && !error && (
            <span className="shrink-0 text-[11px] font-semibold text-slate-600">
              {selCat ? `${filteredSubs.length} item` : `${cats.length} kategori`}
            </span>
          )}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 min-[560px]:grid-cols-2 gap-3.5">
            {[0, 1, 2, 3].map(i => <SkeletonCard key={i} />)}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center animate-fade-up rounded-2xl border border-slate-800 bg-slate-900/40 px-6">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
              <RefreshCw className="w-6 h-6 text-rose-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-rose-300 mb-1">Gagal memuat</p>
              <p className="text-xs text-slate-500 max-w-xs leading-relaxed">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => { setLoading(true); setError(''); setRetry(r => r + 1); }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
            >
              <RefreshCw className="w-4 h-4" /> Coba lagi
            </button>
          </div>
        ) : selCat ? (
          filteredSubs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 px-6 py-14 text-center">
              <p className="text-sm font-medium text-slate-400">Belum ada subkategori aktif untuk {selCat.name}.</p>
              <p className="mt-1 text-xs text-slate-600">Silakan pilih kategori lain atau hubungi admin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 min-[560px]:grid-cols-2 gap-3.5 animate-fade-up">
              {filteredSubs.map(sub => {
                const SubIcon = getKategoriIcon(sub.image);
                const img = resolveKategoriImageOrNull(sub.image) ?? resolveKategoriImage(sub.image, getCategoryLogoSrc(selCat));
                return (
                  <Link
                    key={sub.id}
                    to={`/${encodeURIComponent(sub.slug)}`}
                    onClick={() => void setLastSubSlug(sub.slug)}
                    className={cn(
                      'group flex min-h-[96px] items-center gap-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4',
                      'shadow-[0_1px_2px_rgba(0,0,0,.2)] transition-all duration-200',
                      'hover:-translate-y-0.5 hover:border-blue-500/35 hover:bg-slate-900 hover:shadow-lg hover:shadow-black/20',
                    )}
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-700/60 bg-slate-800/80">
                      {SubIcon
                        ? <SubIcon />
                        : img
                          ? <img src={img} alt="" className="w-8 h-8 object-contain" />
                          : <FileText className="w-5 h-5 text-slate-500" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[15px] font-bold text-slate-100 group-hover:text-blue-200 transition-colors leading-snug line-clamp-2">
                        {sub.name}
                      </div>
                      {sub.description ? (
                        <div className="mt-1 text-xs text-slate-400 leading-relaxed line-clamp-2">{sub.description}</div>
                      ) : (
                        <div className="mt-1 text-xs text-slate-500">Buka formulir laporan</div>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>
                );
              })}
            </div>
          )
        ) : cats.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-400">Belum ada kategori aktif.</p>
            <p className="mt-1 text-xs text-slate-600">Coba muat ulang beberapa saat lagi.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[560px]:grid-cols-2 gap-3.5 animate-fade-up">
            {cats.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => { setSelCat(cat); void setLastCatId(cat.id); }}
                className={cn(
                  'group flex min-h-[96px] w-full items-center gap-4 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 text-left',
                  'shadow-[0_1px_2px_rgba(0,0,0,.2)] transition-all duration-200',
                  'hover:-translate-y-0.5 hover:border-blue-500/35 hover:bg-slate-900 hover:shadow-lg hover:shadow-black/20',
                )}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-700/60 bg-slate-800/80">
                  <img src={getCategoryLogoSrc(cat)} alt="" className="w-8 h-8 object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-bold text-slate-100 group-hover:text-blue-200 transition-colors leading-snug line-clamp-2">
                    {cat.name}
                  </div>
                  {cat.description ? (
                    <div className="mt-1 text-xs text-slate-400 leading-relaxed line-clamp-2">{cat.description}</div>
                  ) : (
                    <div className="mt-1 text-xs text-slate-500">Lihat subkategori</div>
                  )}
                </div>
                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>

      <LandingGuideSheet open={guideOpen} onClose={() => setGuideOpen(false)} />
    </main>
  );
}
