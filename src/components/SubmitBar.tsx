import { Send, Trash2, LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useApp } from '@/features/core/AppContext';

interface SubmitBarProps {
  onSubmit: () => void;
  disabled?: boolean;
  busy?: boolean;
  label?: string;
  children?: React.ReactNode;
  hint?: string;
  formReady?: boolean;
  photoBusy?: boolean;
  onFixForm?: () => void;
  onJumpToPhotos?: () => void;
}

export default function SubmitBar({
  onSubmit, disabled = false, busy = false,
  label = 'KIRIM LAPORAN', children, hint,
  formReady = true, photoBusy = false,
  onFixForm,
  onJumpToPhotos,
}: SubmitBarProps) {
  const { showConfirm, resetReport, flow, photoCount, isProcessing, online } = useApp();

  const reset = () => showConfirm({
    title: 'Reset Laporan',
    message: flow === 'sadewa'
      ? 'Hapus semua foto, isian form, dan teks laporan ini? Draft di server tidak terpengaruh.'
      : 'Hapus semua foto dan data laporan ini?',
    onConfirm: () => void resetReport(),
  });

  const processing  = isProcessing || photoBusy;
  const noPhotos    = photoCount === 0;
  const canSubmit   = !disabled && !busy && !noPhotos && !processing && online && formReady;
  const busyState   = processing || busy;
  const canFixForm  = !busyState && !noPhotos && !formReady && typeof onFixForm === 'function';
  const canJumpToPhotos = !busyState && noPhotos && typeof onJumpToPhotos === 'function';
  const statusAction = canJumpToPhotos ? onJumpToPhotos : canFixForm ? onFixForm : null;
  const statusLabel = busy ? 'Mengirim laporan...' : noPhotos ? 'Tambahkan foto dulu...' : !formReady ? 'Lengkapi form dulu...' : !online ? 'Menunggu koneksi...' : 'Laporan siap dikirim';

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 mt-auto w-full bg-gradient-to-t from-[var(--wa-app-bg)] via-[var(--wa-app-bg)]/90 to-transparent px-3 pb-[calc(10px+env(safe-area-inset-bottom))] pt-5 md:sticky md:inset-x-auto md:bg-none"
      role="region"
      aria-label="Kirim laporan"
    >
      <div className="pointer-events-auto mx-auto flex w-full max-w-[980px] items-end gap-2 min-w-0">
        {children}

        <button
          type="button"
          onClick={reset}
          disabled={busyState}
          title="Reset laporan"
          aria-label="Reset laporan"
          className={cn(
            'grid h-[48px] w-[48px] shrink-0 place-items-center rounded-full border border-[var(--wa-sent-surface-border)] bg-[var(--wa-panel)] text-[var(--wa-icon)] shadow-[0_2px_8px_rgba(11,20,26,.14)] transition-colors',
            'hover:bg-[var(--wa-list-hover)] hover:text-rose-400',
            'disabled:pointer-events-none disabled:opacity-45',
          )}
        >
          <Trash2 className="h-[20px] w-[20px]" />
        </button>

        {statusAction ? (
          <button
            type="button"
            onClick={statusAction}
            className="flex min-h-[48px] min-w-0 flex-1 items-center rounded-[24px] border border-[var(--wa-sent-surface-border)] bg-[var(--wa-panel)] px-4 py-2 text-left shadow-[0_2px_8px_rgba(11,20,26,.14)] transition-colors hover:bg-[var(--wa-list-hover)] active:scale-[0.995]"
            aria-label={statusLabel}
            title={statusLabel}
          >
            <span className="block min-w-0 truncate text-[13px] sm:text-[14px] text-[var(--wa-text-muted)]">
              {statusLabel}
            </span>
          </button>
        ) : (
          <div className="flex min-h-[48px] min-w-0 flex-1 items-center rounded-[24px] border border-[var(--wa-sent-surface-border)] bg-[var(--wa-panel)] px-4 py-2 shadow-[0_2px_8px_rgba(11,20,26,.14)]">
            <span className="block min-w-0 truncate text-[13px] sm:text-[14px] text-[var(--wa-text-muted)]">
              {statusLabel}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          title={label}
          aria-label={label}
          className={cn(
            'wa-send-btn inline-flex h-[48px] shrink-0 items-center justify-center gap-2 rounded-full text-white shadow-[var(--wa-shadow)] transition-all duration-150 px-4 sm:px-5',
            'hover:brightness-105 active:scale-[0.97]',
            'disabled:cursor-not-allowed disabled:opacity-60',
          )}
        >
          {busy ? <LoaderCircle className="h-[20px] w-[20px] animate-spin-custom" /> : <Send className="h-[20px] w-[20px] translate-x-[1px]" />}
          <span className="hidden md:inline text-[13px] font-bold tracking-wide">{busy ? 'Mengirim...' : 'Kirim'}</span>
        </button>
      </div>

      {hint ? <p className="pointer-events-auto mt-2 text-xs text-[var(--wa-text-muted)] text-center">{hint}</p> : null}
    </div>
  );
}
