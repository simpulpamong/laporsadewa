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
}

/**
 * Bilah aksi bawah (mirip sadewa-backup): tombol hapus + kirim, tidak full-width.
 */
export default function SubmitBar({
  onSubmit, disabled = false, busy = false,
  label = 'KIRIM LAPORAN', children, hint,
  formReady = true, photoBusy = false,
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

  return (
    <div
      className="sticky bottom-0 z-30 mt-auto flex flex-col items-center px-3 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 pointer-events-none"
      role="region"
      aria-label="Kirim laporan"
    >
      <div className="pointer-events-auto inline-flex max-w-full flex-wrap items-center justify-center gap-[9px] rounded-[20px] border border-slate-700/70 bg-slate-900/95 p-[7px] shadow-[0_12px_30px_rgba(0,0,0,.32)] backdrop-blur-xl">
        {children}

        <button
          type="button"
          onClick={reset}
          disabled={busyState}
          title="Reset laporan"
          aria-label="Reset laporan"
          className={cn(
            'grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl border border-slate-300 bg-white text-slate-700 transition-colors duration-150',
            'hover:bg-slate-50 hover:border-slate-400',
            'dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800',
            'disabled:pointer-events-none disabled:opacity-45',
          )}
        >
          <Trash2 className="h-[18px] w-[18px]" />
        </button>

        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className={cn(
            'inline-flex min-h-[52px] min-w-[220px] sm:min-w-[248px] items-center justify-center gap-2.5 rounded-2xl px-6 py-3',
            'text-[0.82rem] font-extrabold tracking-[0.05em] text-white transition-colors duration-150',
            'bg-blue-600 hover:bg-blue-700 border border-blue-700/20',
            'disabled:cursor-not-allowed disabled:opacity-55 disabled:bg-slate-400 disabled:border-slate-400 dark:disabled:bg-slate-700 dark:disabled:border-slate-700',
          )}
        >
          {busy ? (
            <><LoaderCircle className="h-[18px] w-[18px] animate-spin-custom" /> MENGIRIM…</>
          ) : (
            <><Send className="h-[18px] w-[18px]" /> {label}</>
          )}
        </button>
      </div>

      {hint ? <p className="pointer-events-auto mt-2 text-xs text-slate-500 text-center">{hint}</p> : null}
    </div>
  );
}
