import { useState } from 'react';
import { FileText, ClipboardCheck } from 'lucide-react';
import { cn } from '@/lib/cn';
import { SectionCard, SectionCardHeader, SectionCardBody } from '@/components/ui/SectionCard';
import { useApp } from '../core/AppContext';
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
  const { showConfirm } = useApp();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [reviewOpen,  setReviewOpen]  = useState(false);
  const [reviewKey,   setReviewKey]   = useState(0);

  const clearAll = () => showConfirm({
    title: 'Bersihkan Form',
    message: 'Semua isian form akan dikosongkan. Foto dan draft tidak terpengaruh.',
    confirmLabel: 'Ya, Bersihkan',
    onConfirm: () => controller.clearForm(),
  });

  const goToPhotos = () => {
    if (onContinue) { onContinue(); return; }
    document.getElementById('dokumentasi-foto')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const hasMissing = controller.missingRequired.length > 0;

  return (
    <SectionCard className={className}>
      <SectionCardHeader
        icon={<FileText className="w-4 h-4" />}
        iconClassName="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
        title="Form Laporan"
        subtitle={`${controller.totalCount} kolom tersedia`}
        action={controller.totalCount > 0 ? (
          <button
            type="button"
            onClick={() => setReviewOpen(true)}
            className={cn(
              'shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border',
              hasMissing
                ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                : 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:border-blue-600',
            )}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{hasMissing ? `${controller.missingRequired.length} belum diisi` : 'Lengkap'}</span>
          </button>
        ) : undefined}
      />

      <div className="px-5 py-3 border-b border-white/[0.04] bg-slate-950/20">
        <FormActions
          controller={controller}
          onPreview={() => setPreviewOpen(true)}
          onReview={() => { setReviewKey(k => k + 1); setReviewOpen(true); }}
          onClear={clearAll}
        />
      </div>

      <SectionCardBody>
        <FormQuestions controller={controller} disabled={disabled} />
      </SectionCardBody>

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
  );
}
