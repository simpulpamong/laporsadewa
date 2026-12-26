import { useEffect, useRef, useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/cn';
import { getStoredTheme, useTheme } from '@/lib/theme';

const ADMIN_URL = 'https://sadewaadmin.vercel.app/';

export default function AdminWorkspace({ embedded = false }: { embedded?: boolean }) {
  const { theme } = useTheme();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' ? true : navigator.onLine);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [frameUrl] = useState(() => `${ADMIN_URL}?theme=${getStoredTheme()}`);
  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    const timer = window.setTimeout(() => { if (!loaded) setFailed(true); }, 12000);
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); window.clearTimeout(timer); };
  }, [loaded, frameUrl]);

  useEffect(() => {
    frameRef.current?.contentWindow?.postMessage({ type: 'SADEWA_THEME_CHANGE', theme }, '*');
  }, [theme, loaded]);
  return (
    <section className={cn(
      'relative flex min-h-0 flex-col overflow-hidden bg-[var(--wa-app-bg)] animate-[wa-route-enter_.18s_ease-out_both]',
      embedded ? 'h-full w-full flex-1' : 'h-dvh w-full pb-[calc(76px+env(safe-area-inset-bottom))]',
    )}>

      <div className="relative min-h-0 flex-1 bg-[var(--wa-app-bg)]">
        {!online || failed ? (
          <div className="absolute inset-0 z-20 grid place-items-center bg-[var(--wa-app-bg)] p-6">
            <div className="w-full max-w-sm rounded-2xl border border-[var(--wa-border)] bg-[var(--wa-panel)] p-6 text-center shadow-xl">
              <WifiOff className="mx-auto mb-3 h-8 w-8 text-amber-500" />
              <h2 className="m-0 text-base font-semibold text-[var(--wa-text)]">Admin belum dapat dibuka</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--wa-text-muted)]">Periksa koneksi internet atau coba lagi beberapa saat. Laporan tetap dapat disiapkan saat koneksi belum stabil.</p>
              <button type="button" onClick={() => { setFailed(false); setLoaded(false); }} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--wa-accent)] px-4 py-2 text-sm font-semibold text-white"><RefreshCw className="h-4 w-4" /> Coba lagi</button>
            </div>
          </div>
        ) : null}
        {!loaded && online && !failed ? (
          <div className="absolute inset-0 z-10 grid place-items-center bg-[var(--wa-app-bg)]">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="relative grid h-20 w-20 place-items-center">
                <div className="absolute inset-0 rounded-full border-[3px] border-[rgba(var(--wa-accent-rgb),0.18)] border-t-[var(--wa-accent)] animate-spin" />
                <img src="/assets/sadewa.svg" alt="SADEWA" className="h-11 w-11 object-contain" />
              </div>
              <p className="m-0 text-[13px] font-medium text-[var(--wa-text-muted)]">Membuka Admin SADEWA...</p>
            </div>
          </div>
        ) : null}
        <iframe ref={frameRef} src={frameUrl} title="Admin SADEWA" onLoad={() => setLoaded(true)} className={cn('h-full min-h-0 w-full border-0 bg-[var(--wa-app-bg)] transition-opacity duration-300', loaded ? 'opacity-100' : 'opacity-0')} allow="clipboard-read; clipboard-write" />
      </div>
    </section>
  );
}
