import { useState } from 'react';
import { FileText, ClipboardCheck } from 'lucide-react';
import { cn } from '@/lib/cn';
import FormActions from './form/FormActions';
import FormPreviewSheet from './form/FormPreviewSheet';
import FormQuestions from './form/FormQuestions';
import FormReviewSheet from './form/FormReviewSheet';
import type { SadewaFormController } from './form/useSadewaForm';

interface Props {
  className?: string;
  controller: SadewaFormController;
  disabled?: boolean;
  onContinue?: () => void;
}

export default function SadewaForm({ className, controller, disabled = false, onContinue }: Props) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [reviewOpen,  setReviewOpen]  = useState(false);
  const [reviewKey,   setReviewKey]   = useState(0);

  const goToPhotos = () => {
    if (onContinue) { onContinue(); return; }
    document.getElementById('dokumentasi-foto')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const hasMissing = controller.missingRequired.length > 0;

  return (
    <div className={cn('flex min-w-0 flex-col gap-2.5', className)}>
      {/* Bubble chat diterima: ringkasan Form Laporan (di luar bubble field terkirim) */}
      <div className="wa-bubble wa-bubble-in flex w-full max-w-[460px] min-w-0 flex-col gap-2.5 self-start px-3.5 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)]" aria-hidden="true">
            <FileText className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-[14px] font-semibold leading-tight text-[var(--wa-text)]">Form Laporan</h2>
          </div>
          {controller.totalCount > 0 ? (
            <button
              type="button"
              onClick={() => setReviewOpen(true)}
              className={cn(
                'shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors border',
                hasMissing
                  ? 'bg-[var(--wa-chip-bg)] border-[var(--wa-border)] text-[var(--wa-text-muted)] hover:bg-[var(--wa-list-hover)]'
                  : 'bg-[rgba(var(--wa-accent-rgb),0.12)] border-[rgba(var(--wa-accent-rgb),0.25)] text-[var(--wa-accent)]',
              )}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>{controller.filledCount}/{controller.totalCount} terisi</span>
            </button>
          ) : null}
        </div>

        <FormActions
          controller={controller}
          onPreview={() => setPreviewOpen(true)}
          onReview={() => { setReviewKey(k => k + 1); setReviewOpen(true); }}
        />
      </div>

      {/* Bubble chat terkirim: tiap field berdiri sendiri di chat */}
      <FormQuestions controller={controller} disabled={disabled} />

      <FormPreviewSheet open={previewOpen} onClose={() => setPreviewOpen(false)} controller={controller} />
      <FormReviewSheet
        key={reviewKey}
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        controller={controller}
        onPreview={() => { setReviewOpen(false); setTimeout(() => setPreviewOpen(true), 180); }}
        onContinue={() => { setReviewOpen(false); goToPhotos(); }}
      />
    </div>
  );
}
