import { ClipboardList, ClipboardCheck, Trash2 } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/Icon';
import type { SadewaFormController } from './useSadewaForm';

interface Props {
  controller: SadewaFormController;
  onPreview: () => void;
  onReview: () => void;
  onClear: () => void;
}

/**
 * Aksi ringkas formulir: pratinjau WA, periksa isian, dan bersihkan.
 * Styling mandiri di TSX.
 */
export default function FormActions({ controller, onPreview, onReview, onClear }: Props) {
  const { formFields, filledCount, previewText } = controller;

  if (!formFields.length) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-dashed border-slate-700/80 bg-slate-900/40 px-3.5 py-3.5 text-slate-400" role="status">
        <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] bg-blue-500/10 text-blue-400">
          <ClipboardList className="h-[17px] w-[17px]" />
        </span>
        <div className="min-w-0">
          <strong className="block text-[13px] font-semibold text-slate-200">Format laporan belum diatur admin.</strong>
          <p className="mt-0.5 text-[12px] leading-relaxed text-slate-500">Kolom akan muncul otomatis setelah admin menyimpan format subkategori ini.</p>
        </div>
      </div>
    );
  }

  const ghostBtn = 'inline-flex min-h-[38px] flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-[10px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/40 px-2.5 sm:px-3 py-2 text-[11px] sm:text-[12px] font-semibold text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-600 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap';

  return (
    <div className="flex items-center gap-2" aria-label="Aksi formulir">
      <button
        type="button"
        onClick={onPreview}
        disabled={!previewText.trim()}
        className={ghostBtn}
      >
        <WhatsAppIcon width={13} height={13} /> <span>Pratinjau WA</span>
      </button>

      <button
        type="button"
        onClick={onReview}
        className={ghostBtn}
      >
        <ClipboardCheck className="h-3.5 w-3.5" /> <span>Periksa</span>
      </button>

      <button
        type="button"
        onClick={onClear}
        disabled={filledCount === 0}
        className={ghostBtn}
      >
        <Trash2 className="h-3.5 w-3.5" /> <span>Bersihkan</span>
      </button>
    </div>
  );
}
