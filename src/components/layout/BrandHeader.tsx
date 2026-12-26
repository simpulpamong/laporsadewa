import { Link } from 'react-router-dom';
import { Moon, Sun, Settings, WifiOff } from 'lucide-react';
import { getCategoryLogoSrc } from '@/lib/categoryLogo';
import { useApp, useSettingsVisibility } from '@/features/core/AppContext';
import { APP_NAME, APP_TAGLINE } from '@/lib/constants';

export default function BrandHeader() {
  const { category, settings, toggleTheme, online } = useApp();
  const { setShowSettings } = useSettingsVisibility();
  const parent = (category as any).parentCategory ?? { id: category.slug, name: category.name, slug: category.slug };
  const logo = getCategoryLogoSrc(parent);

  return (
    <header className="sticky top-0 z-40 -mx-[max(18px,env(safe-area-inset-left))] px-[max(18px,env(safe-area-inset-left))] pt-[max(10px,env(safe-area-inset-top))] pb-3 mb-4 border-b border-slate-800/80 bg-slate-950/88 backdrop-blur-xl supports-[backdrop-filter]:bg-slate-950/75">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            to="/"
            className="w-9 h-9 rounded-xl shrink-0 overflow-hidden bg-slate-900/60 border border-slate-800/80 grid place-items-center"
            aria-label="Kembali ke menu kategori"
          >
            <img src="/assets/sadewa.svg" className="w-6 h-6 object-contain" alt={APP_NAME} />
          </Link>

          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[13px] sm:text-sm font-black tracking-[0.08em] text-white leading-none">{APP_NAME}</span>
              <span className="inline-flex items-center gap-1.5 min-w-0 max-w-[42vw] sm:max-w-[220px] px-2 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-[10px] font-bold text-blue-300">
                <img src={logo} alt="" className="w-3.5 h-3.5 object-contain rounded shrink-0" />
                <span className="truncate">{category.slug === 'odnk' ? 'ODNK' : category.name}</span>
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2 min-w-0">
              <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate">{APP_TAGLINE}</span>
              {!online && (
                <span className="inline-flex items-center gap-1 shrink-0 rounded-md border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-bold text-amber-400">
                  <WifiOff className="w-3 h-3" /> Offline
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 rounded-xl grid place-items-center border border-slate-800/80 bg-slate-900/50 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Ganti tema"
          >
            {settings.theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="w-9 h-9 rounded-xl grid place-items-center border border-slate-800/80 bg-slate-900/50 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Pengaturan"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
