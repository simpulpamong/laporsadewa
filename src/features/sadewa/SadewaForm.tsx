import { useState } from 'react';
import { FileText, ClipboardCheck } from 'lucide-react';
import { cn } from '@/lib/cn';
import { SectionCard, SectionCardHeader, SectionCardBody } from '@/components/ui/SectionCard';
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
  const progress = controller.totalCount > 0 ? Math.round((controller.filledCount / controller.totalCount) * 100) : 0;

  return (
    <div className={cn('min-w-0', className)}>
      <SectionCard>
        <SectionCardHeader
          icon={<FileText className="w-4 h-4" />}
          title="Form Laporan"
          subtitle={`${controller.filledCount}/${controller.totalCount} terisi`}
          action={controller.totalCount > 0 ? (
            <button
              type="button"
              onClick={() => setReviewOpen(true)}
              className={cn(
                'shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors border',
                hasMissing
                  ? 'bg-[var(--wa-chip-bg)] border-[var(--wa-border)] text-[var(--wa-text-muted)] hover:bg-[var(--wa-list-hover)]'
                  : 'bg-[rgba(var(--wa-accent-rgb),0.12)] border-[rgba(var(--wa-accent-rgb),0.25)] text-[var(--wa-accent)]',
              )}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{hasMissing ? `${controller.missingRequired.length} belum diisi` : 'Lengkap'}</span>
            </button>
          ) : undefined}
        />

        <div className="px-4 sm:px-5 py-2.5 border-b border-[var(--wa-border)] bg-[var(--wa-panel)]">
          <div className="flex items-center justify-between gap-3 mb-2">
            <span className="text-[11px] text-[var(--wa-text-muted)]">Progres pengisian</span>
            <span className="text-[11px] font-semibold text-[var(--wa-accent)]">{progress}%</span>
          </div>
          <div className="wa-progress-track mb-3">
            <div className="wa-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <FormActions
            controller={controller}
            onPreview={() => setPreviewOpen(true)}
            onReview={() => { setReviewKey(k => k + 1); setReviewOpen(true); }}
          />
        </div>

        <div className="wa-chat-pattern border-t border-[var(--wa-border)]">
          <SectionCardBody className="gap-3">
            <FormQuestions controller={controller} disabled={disabled} />
          </SectionCardBody>
        </div>

        <FormPreviewSheet open={previewOpen} onClose={() => setPreviewOpen(false)} controller={controller} />
        <FormReviewSheet
          key={reviewKey}
          open={reviewOpen}
          onClose={() => setReviewOpen(false)}
          controller={controller}
          onPreview={() => { setReviewOpen(false); setTimeout(() => setPreviewOpen(true), 180); }}
          onContinue={() => { setReviewOpen(false); goToPhotos(); }}
        />
      </SectionCard>
    </div>
  );
}
