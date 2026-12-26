import { createElement } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Moon, Sun, Settings, WifiOff } from 'lucide-react';
import { cn } from '@/lib/cn';
import { getCategoryLogoSrc } from '@/lib/categoryLogo';
import { getKategoriIcon } from '@/components/KategoriIcons';
import { useApp, useSettingsVisibility } from '@/features/core/AppContext';
import { APP_NAME, APP_TAGLINE } from '@/lib/constants';
import { setLastCatId, setLastSubSlug } from '@/lib/navMemory';

export default function BrandHeader({ embedded = false }: { embedded?: boolean }) {
  const { category, settings, toggleTheme, online } = useApp();
  const { setShowSettings } = useSettingsVisibility();
  const parent = (category as any).parentCategory ?? { id: category.slug, name: category.name, slug: category.slug, image: (category as any).image };
  const logo = getCategoryLogoSrc(parent);
  const subIcon = getKategoriIcon((category as any).image);
  const title = category.slug === 'odnk' ? 'ODNK' : category.name;
  const subtitle = category.description || APP_TAGLINE;

  return (
    <header
      className={cn(
        'wa-mobile-header z-40 mb-0 border-b border-[var(--wa-border)] px-[max(14px,env(safe-area-inset-left))] pt-[max(8px,env(safe-area-inset-top))] pb-2',
        embedded
          ? 'relative shrink-0 w-full'
          : 'sticky top-0 -mx-[max(14px,env(safe-area-inset-left))]',
      )}
    >
      <div className="flex items-center justify-between gap-2 min-h-[52px]">
        <div className="flex items-center gap-1.5 min-w-0">
          <Link
            to="/"
            onClick={() => { void setLastSubSlug(''); void setLastCatId(''); }}
            className="wa-mobile-header-icon w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-full text-[var(--wa-icon)] hover:bg-[rgba(134,150,160,0.1)] transition-colors"
            aria-label="Kembali ke menu kategori"
            title="Kembali"
          >
            <ArrowLeft className="w-6 h-6" />
          </Link>

          <Link
            to="/"
            onClick={() => { void setLastSubSlug(''); void setLastCatId(''); }}
            className="w-10 h-10 rounded-full shrink-0 overflow-hidden bg-[var(--wa-avatar-bg)] border border-[var(--wa-border)] grid place-items-center"
            aria-label={APP_NAME}
          >
            {subIcon ? createElement(subIcon, { size: 40, 'aria-hidden': 'true' }) : <img src={logo} className="w-full h-full object-cover" alt="" />}
          </Link>

          <div className="min-w-0 pl-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="wa-mobile-header-title text-[16px] font-medium text-[var(--wa-text)] leading-tight truncate">{title}</span>
              {!online && (
                <span className="inline-flex items-center gap-1 shrink-0 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-400">
                  <WifiOff className="w-3 h-3" /> Offline
                </span>
              )}
            </div>
            <div className="wa-mobile-header-muted text-[12px] text-[var(--wa-text-muted)] truncate leading-tight mt-0.5">
              {subtitle}
            </div>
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
            {settings.theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => { document.dispatchEvent(new Event('sadewa:close-guide')); setShowSettings(true); }}
            className="wa-mobile-header-icon w-10 h-10 rounded-full grid place-items-center text-[var(--wa-icon)] hover:bg-[rgba(134,150,160,0.1)] transition-colors"
            aria-label="Pengaturan"
            title="Pengaturan"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
