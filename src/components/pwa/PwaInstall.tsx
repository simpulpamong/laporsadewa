import { Download, Share, X } from 'lucide-react';
import { useInstallPrompt } from './useInstallPrompt';
import { APP_NAME } from '@/lib/constants';

/**
 * Notif/prompt install PWA SADEWA (ala JANAKA) — hanya muncul jika belum terinstal.
 * Minimalis, rapi, tidak mengganggu alur laporan.
 */
export default function PwaInstall() {
  const { showBanner, canPrompt, isiOS, installing, install, dismiss } = useInstallPrompt();
  if (!showBanner) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[120] flex justify-center p-3 sm:justify-end sm:p-4"
      role="status"
      aria-live="polite"
    >
      <div className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-[var(--wa-border)] bg-[var(--wa-panel)] p-3.5 text-[var(--wa-text)] shadow-2xl shadow-[var(--wa-shadow)] backdrop-blur-md">
        <div className="shrink-0 rounded-xl border border-[rgba(var(--wa-accent-rgb),0.25)] bg-[rgba(var(--wa-accent-rgb),0.12)] p-1.5 shadow-sm">
          <img
            src="/assets/sadewa.svg"
            alt=""
            className="h-8 w-8 rounded-lg object-contain"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold leading-snug text-[var(--wa-text)]">Pasang {APP_NAME}</p>
          {isiOS && !canPrompt ? (
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--wa-text-muted)]/90">
              Di iPhone/iPad: ketuk{' '}
              <Share className="inline h-3 w-3 -translate-y-px" aria-hidden="true" />{' '}
              <b>Bagikan</b>, lalu pilih <b>Tambah ke Layar Utama</b>.
            </p>
          ) : (
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--wa-text-muted)]/90">
              Akses cepat dari layar utama, lebih ringan dan tetap bisa dipakai saat sinyal lemah.
            </p>
          )}

          <div className="mt-2.5 flex items-center gap-2">
            {canPrompt ? (
              <button
                type="button"
                onClick={() => void install()}
                disabled={installing}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--wa-accent)] px-3 py-1.5 text-[11px] font-bold text-white shadow-sm transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" />
                {installing ? 'Memasang…' : 'Pasang'}
              </button>
            ) : null}
            <button
              type="button"
              onClick={dismiss}
              className="rounded-lg border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--wa-text)] transition-colors hover:bg-[var(--wa-list-hover)]"
            >
              Nanti dulu
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Tutup ajakan pasang aplikasi"
          className="shrink-0 rounded-lg p-1 text-[var(--wa-text-muted)] transition-colors hover:bg-[var(--wa-list-hover)] hover:text-[var(--wa-text)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
