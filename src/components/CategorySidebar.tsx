import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CircleHelp, FileText, Moon, Search, Sun, X } from 'lucide-react';
import SadewaHeadIcon from './ui/SadewaHeadIcon';
import { cn } from '@/lib/cn';
import { getKategoriIcon } from './KategoriIcons';
import { APP_NAME, APP_TAGLINE } from '@/lib/constants';
import { resolveKategoriImage, resolveKategoriImageOrNull } from '@/lib/kategoriImage';
import { getCategoryLogoSrc } from '@/lib/categoryLogo';
import { useTheme } from '@/lib/theme';
import { fetchConfigSWR, peekConfig, type DynamicCategory, type DynamicConfig, type DynamicSubcategory } from '@/lib/configCache';
import { getLastCatId, peekLastCatId, setLastCatId, setLastSubSlug } from '@/lib/navMemory';
import LandingGuideSheet from '@/features/landing/LandingGuideSheet';

function sortItems<T extends { order?: number; name: string; id: string }>(arr: T[]) {
  return [...arr].sort((a, b) => {
    const oa = Number.isFinite(a.order) ? a.order! : Infinity;
    const ob = Number.isFinite(b.order) ? b.order! : Infinity;
    return oa - ob || a.name.localeCompare(b.name);
  });
}

const isActive = (item: { active?: boolean }) => item.active !== false;

/** Kategori yang harus terbuka: induk subkategori aktif, atau kategori terakhir yang dibuka. */
function openedCategory(cats: DynamicCategory[], subs: DynamicSubcategory[], activeSlug?: string, lastCatId?: string | null) {
  const sub = activeSlug ? subs.find(s => s.slug === activeSlug || s.id === activeSlug) : undefined;
  return cats.find(c => c.id === (sub?.categoryId ?? lastCatId)) ?? null;
}

function Avatar({ src, alt }: { src?: string | null; alt: string }) {
  const [broken, setBroken] = useState(false);
  const showImg = src && !broken;
  return (
    <div className="grid h-[49px] w-[49px] shrink-0 place-items-center rounded-2xl border border-[var(--wa-border)] bg-[var(--wa-panel-header)] p-1.5 shadow-sm">
      {showImg ? (
        <img src={src} alt={alt} className="h-full w-full object-contain" onError={() => setBroken(true)} />
      ) : (
        <span className="text-[18px] font-bold uppercase text-[var(--wa-text-muted)]">{(alt || '?').slice(0, 1)}</span>
      )}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="px-2.5 pt-1.5 space-y-1">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-2xl">
          <div className="h-[49px] w-[49px] shrink-0 rounded-2xl bg-[var(--wa-panel-header)] animate-shimmer" />
          <div className="flex-1 min-w-0 py-1 space-y-2.5">
            <div className="h-3.5 w-2/3 rounded bg-[var(--wa-panel-header)] animate-shimmer" />
            <div className="h-2.5 w-5/6 rounded bg-[var(--wa-panel-header)] animate-shimmer opacity-70" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CategorySidebar({ activeSlug, onNavigateSub, onOpenAdmin, onOpenLaporan, adminActive = false }: { activeSlug?: string; onNavigateSub?: (slug: string) => void; onOpenAdmin?: () => void; onOpenLaporan?: () => void; adminActive?: boolean }) {
  const { theme, toggleTheme, mounted: themeMounted } = useTheme();

  const [cats, setCats] = useState<DynamicCategory[]>(() => sortItems((peekConfig()?.categories ?? []).filter(isActive)));
  const [subs, setSubs] = useState<DynamicSubcategory[]>(() => sortItems((peekConfig()?.subcategories ?? []).filter(isActive)));
  const [selCat, setSelCat] = useState<DynamicCategory | null>(() => openedCategory(cats, subs, activeSlug, peekLastCatId()));
  // Daftar baru tampil setelah kategori terakhir diketahui, supaya tidak berganti isi sesaat setelah muncul.
  const [loading, setLoading] = useState(() => !cats.length || (!activeSlug && peekLastCatId() === undefined));
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [guideOpen, setGuideOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const closeGuide = () => setGuideOpen(false);
    document.addEventListener('sadewa:close-guide', closeGuide);
    return () => document.removeEventListener('sadewa:close-guide', closeGuide);
  }, []);

  useEffect(() => {
    let off = false;
    const apply = async (cfg: DynamicConfig) => {
      const lastCatId = await getLastCatId().catch(() => null);
      if (off) return;
      setError('');
      const nextCats = sortItems(cfg.categories.filter(isActive));
      const nextSubs = sortItems(cfg.subcategories.filter(isActive));
      setCats(nextCats); setSubs(nextSubs); setLoading(false);

      const opened = openedCategory(nextCats, nextSubs, activeSlug, lastCatId);
      setSelCat(opened);
      if (activeSlug && opened) void setLastCatId(opened.id);
    };
    const refresh = (force = false) => {
      fetchConfigSWR({ force }).then(apply).catch((e: unknown) => {
        if (off) return;
        setLoading(false);
        setError(e instanceof Error ? e.message : 'Gagal memuat kategori laporan.');
      });
    };
    refresh(retry > 0);
    // Do not refetch on every focus/visibility change: on desktop this causes
    // the sidebar list to briefly remount and look duplicated while opening a form.
    return () => { off = true; };
  }, [retry, activeSlug]);

  const filteredSubs = useMemo(() => {
    const base = selCat ? subs.filter(s => s.categoryId === selCat.id) : [];
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(s => `${s.name} ${s.description || ''}`.toLowerCase().includes(q));
  }, [subs, selCat, query]);

  const filteredCats = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cats;
    return cats.filter(c => `${c.name} ${c.description || ''}`.toLowerCase().includes(q));
  }, [cats, query]);

  const openCat = (cat: DynamicCategory) => { setSelCat(cat); setQuery(''); void setLastCatId(cat.id); };
  const backToCats = () => { setSelCat(null); setQuery(''); void setLastCatId(''); };

  return (
    <section className="flex flex-col h-full min-h-0 bg-[var(--wa-panel)] border-r border-[var(--wa-border)]">
      <header className="wa-mobile-header shrink-0 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3 md:pt-3 md:pb-3 bg-[var(--wa-panel-header)]">
        <div className="flex items-center justify-between gap-3 min-h-[44px]">
          <div className="flex items-center gap-2.5 min-w-0">
            {selCat ? (
              <button type="button" onClick={backToCats} className="-ml-1 w-10 h-10 inline-flex items-center justify-center rounded-full text-[var(--wa-icon)] hover:bg-[rgba(134,150,160,0.1)]" aria-label="Kembali">
                <ArrowLeft className="w-6 h-6 wa-mobile-header-icon" />
              </button>
            ) : (
              <img src="/assets/sadewa.svg" alt="" className="h-10 w-10 shrink-0 rounded-xl md:hidden" />
            )}
            <div className="min-w-0">
              <h1 className={cn('wa-mobile-header-title truncate text-[var(--wa-text)] tracking-tight', selCat ? 'text-[20px] md:text-[21px] font-bold' : 'text-[17px] font-bold leading-tight')}>
                {selCat ? selCat.name : APP_NAME}
              </h1>
              <p className="wa-mobile-header-muted mt-0.5 truncate text-[11px] leading-tight text-[var(--wa-text-muted)] md:hidden">
                {selCat ? 'Pilih subkategori laporan' : APP_TAGLINE}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            <button type="button" onClick={() => setGuideOpen(true)} className="w-10 h-10 inline-flex items-center justify-center rounded-full text-[var(--wa-icon)] hover:bg-[rgba(134,150,160,0.1)] transition-colors wa-mobile-header-icon" aria-label="Panduan" title="Panduan">
              <CircleHelp className="w-[22px] h-[22px]" />
            </button>
            <button type="button" onClick={toggleTheme} className="w-10 h-10 inline-flex items-center justify-center rounded-full text-[var(--wa-icon)] hover:bg-[rgba(134,150,160,0.1)] transition-colors wa-mobile-header-icon" aria-label="Ganti tema" title="Ganti tema">
              {themeMounted && theme === 'light' ? <Moon className="w-[22px] h-[22px]" /> : <Sun className="w-[22px] h-[22px]" />}
            </button>
          </div>
        </div>
      </header>

      <div className="shrink-0 px-3 py-2 bg-[var(--wa-panel)]">
        <div className="flex items-center gap-3 h-[38px] px-4 rounded-full bg-[var(--wa-search-bg)] border border-[var(--wa-search-border)]">
          <Search className="w-[18px] h-[18px] text-[var(--wa-text-muted)] shrink-0" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={selCat ? 'Cari subkategori...' : 'Cari kategori laporan...'} className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[14px] text-[var(--wa-input-text)] placeholder:text-[var(--wa-text-muted)]" />
          {query && <button type="button" onClick={() => setQuery('')} className="text-[var(--wa-text-muted)] hover:text-[var(--wa-text)]" aria-label="Hapus pencarian"><X className="w-4 h-4" /></button>}
        </div>
      </div>

      <div className="shrink-0 px-3 pb-2 flex items-center gap-2 overflow-x-auto scrollbar-hide">
        <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[var(--wa-chip-active-bg)] text-[var(--wa-chip-active-text)] text-[13px] font-medium whitespace-nowrap">{selCat ? 'Subkategori' : 'Semua'}</span>
        <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[var(--wa-chip-bg)] text-[var(--wa-chip-text)] text-[13px] font-medium whitespace-nowrap">{loading ? 'Memuat…' : selCat ? `${filteredSubs.length} item` : `${filteredCats.length} kategori`}</span>
      </div>

      <div className="h-px bg-[var(--wa-border)] mx-0" />

      <div className="flex-1 min-h-0 overflow-y-auto wa-scroll transition-opacity duration-200" key={selCat ? `sub-${selCat.id}` : 'cats'}>
        {loading ? (
          <ListSkeleton />
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-4 py-16 px-6 text-center">
            <div className="w-14 h-14 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-400"><X className="w-7 h-7" /></div>
            <div>
              <p className="text-[15px] font-medium text-[var(--wa-text)] mb-1">Gagal memuat</p>
              <p className="text-[13px] text-[var(--wa-text-muted)] leading-relaxed">{error}</p>
            </div>
            <button type="button" onClick={() => { setLoading(true); setError(''); setRetry(r => r + 1); }} className="px-5 py-2.5 rounded-full bg-[var(--wa-accent)] text-[#111b21] text-sm font-semibold hover:brightness-110 transition">Coba lagi</button>
          </div>
        ) : selCat ? (
          filteredSubs.length === 0 ? (
            <div className="py-16 px-6 text-center">
              <p className="text-[15px] text-[var(--wa-text)] mb-1">{query ? 'Tidak ditemukan' : 'Belum ada subkategori'}</p>
              <p className="text-[13px] text-[var(--wa-text-muted)]">{query ? `Tidak ada hasil untuk "${query}"` : `Subkategori untuk ${selCat.name} belum tersedia.`}</p>
            </div>
          ) : (
            <ul className="px-2.5 pt-1.5 pb-4 space-y-1">
              {filteredSubs.map((sub) => {
                const SubIcon = getKategoriIcon(sub.image);
                const img = resolveKategoriImageOrNull(sub.image) ?? resolveKategoriImage(sub.image, getCategoryLogoSrc(selCat));
                const active = activeSlug === sub.slug || activeSlug === sub.id;
                return (
                  <li key={sub.id}>
                    <Link
                      to={`/${encodeURIComponent(sub.slug)}`}
                      onClick={() => { void setLastSubSlug(sub.slug); onNavigateSub?.(sub.slug); }}
                      className={cn(
                        'group flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition-all duration-150',
                        active
                          ? 'border-[rgba(var(--wa-accent-rgb),0.28)] bg-[var(--wa-list-active)] shadow-[var(--wa-shadow)]'
                          : 'border-transparent hover:bg-[var(--wa-list-hover)] active:bg-[var(--wa-list-active)]'
                      )}
                    >
                      <div className="w-[49px] h-[49px] rounded-full overflow-hidden shrink-0 bg-[var(--wa-chip-bg)] border border-[var(--wa-border)] flex items-center justify-center">
                        {SubIcon ? (
                          <span className="w-full h-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"><SubIcon size={49} /></span>
                        ) : img ? (
                          <img src={img} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <FileText className="w-5 h-5 text-[var(--wa-text-muted)]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-[16px] text-[var(--wa-text)] truncate leading-snug">{sub.name}</span>
                          <span className={cn('text-[11px] shrink-0', active ? 'text-[var(--wa-accent)] font-medium' : 'text-[var(--wa-text-muted)]')}>{active ? 'Aktif' : 'Buka'}</span>
                        </div>
                        <p className="text-[13px] text-[var(--wa-text-muted)] truncate mt-0.5 leading-snug">{sub.description || 'Ketuk untuk membuka formulir laporan'}</p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )
        ) : filteredCats.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="text-[15px] text-[var(--wa-text)] mb-1">{query ? 'Tidak ditemukan' : 'Belum ada kategori'}</p>
            <p className="text-[13px] text-[var(--wa-text-muted)]">{query ? `Tidak ada hasil untuk "${query}"` : 'Coba muat ulang beberapa saat lagi.'}</p>
          </div>
        ) : (
          <ul className="px-2.5 pt-1.5 pb-4 space-y-1">
            {filteredCats.map((cat) => {
              const count = subs.filter(s => s.categoryId === cat.id).length;
              const logo = getCategoryLogoSrc(cat);
              return (
                <li key={cat.id}>
                  <button type="button" onClick={() => openCat(cat)} className="group w-full flex items-center gap-3 rounded-2xl border border-transparent px-3 py-2.5 text-left hover:bg-[var(--wa-list-hover)] active:bg-[var(--wa-list-active)] transition-all duration-150">
                    <Avatar src={logo} alt={cat.name} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[16px] text-[var(--wa-text)] truncate leading-snug font-normal">{cat.name}</span>
                        <span className="text-[12px] text-[var(--wa-accent)] shrink-0 font-medium">{count > 0 ? count : ''}</span>
                      </div>
                      <p className="text-[13px] text-[var(--wa-text-muted)] truncate mt-0.5 leading-snug">{cat.description || 'Ketuk untuk melihat subkategori'}</p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {onOpenAdmin ? (
        <div className="shrink-0 border-t border-[var(--wa-border)] bg-[var(--wa-panel)] p-2.5">
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Laporan', icon: FileText, active: !adminActive, onClick: onOpenLaporan },
              { label: 'Admin', icon: SadewaHeadIcon, active: adminActive, onClick: onOpenAdmin },
            ].map(({ label, icon: Icon, active, onClick }) => (
              <button key={label} type="button" onClick={onClick} aria-current={active ? 'page' : undefined}
                className={cn('inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-[13px] font-semibold transition-all',
                  active ? 'bg-[rgba(var(--wa-accent-rgb),0.14)] text-[var(--wa-accent)] shadow-[inset_0_0_0_1px_rgba(var(--wa-accent-rgb),0.18)]' : 'text-[var(--wa-text-muted)] hover:bg-[var(--wa-list-hover)] hover:text-[var(--wa-text)]')}>
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="md:hidden shrink-0 px-4 py-2.5 border-t border-[var(--wa-border)] bg-[var(--wa-panel)] flex items-center justify-center gap-2 text-[11px] text-[var(--wa-text-muted)]">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--wa-accent)]" />
          <span>Satpol PP Kabupaten Ponorogo</span>
        </div>
      )}

      <LandingGuideSheet open={guideOpen} onClose={() => setGuideOpen(false)} />
    </section>
  );
}
