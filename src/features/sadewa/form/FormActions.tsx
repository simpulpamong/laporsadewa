import { ClipboardList, ClipboardCheck } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/Icon';
import type { SadewaFormController } from './useSadewaForm';

interface Props {
  controller: SadewaFormController;
  onPreview: () => void;
  onReview: () => void;
}

export default function FormActions({ controller, onPreview, onReview }: Props) {
  const { formFields, previewText } = controller;

  if (!formFields.length) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-dashed border-[var(--wa-border)] bg-[var(--wa-panel-header)]/30 px-3.5 py-3.5 text-[var(--wa-text-muted)]" role="status">
        <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)]">
          <ClipboardList className="h-[17px] w-[17px]" />
        </span>
        <div className="min-w-0">
          <strong className="block text-[13px] font-semibold text-[var(--wa-text)]">Format laporan belum diatur admin.</strong>
          <p className="mt-0.5 text-[12px] leading-relaxed text-[var(--wa-text-muted)]">Kolom akan muncul otomatis setelah admin menyimpan format subkategori ini.</p>
        </div>
      </div>
    );
  }

  const ghostBtn = 'inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-full border border-[var(--wa-border)] bg-transparent px-3 py-2 text-[12px] font-medium text-[var(--wa-text-muted)] transition-colors hover:bg-[var(--wa-list-hover)] hover:text-[var(--wa-text)] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap';

  return (
    <div className="grid grid-cols-2 gap-2" aria-label="Aksi formulir">
      <button type="button" onClick={onPreview} disabled={!previewText.trim()} className={ghostBtn} aria-label="Pratinjau WhatsApp" title="Pratinjau WhatsApp">
        <WhatsAppIcon width={14} height={14} /> <span>Pratinjau<span className="hidden sm:inline"> WhatsApp</span></span>
      </button>
      <button type="button" onClick={onReview} className={ghostBtn} aria-label="Periksa isian" title="Periksa isian">
        <ClipboardCheck className="h-4 w-4" /> <span>Periksa</span>
      </button>
    </div>
  );
}
