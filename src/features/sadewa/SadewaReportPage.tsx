import { useCallback, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CloudDownload, CloudUpload } from 'lucide-react';
import { cn } from '@/lib/cn';
import BrandHeader from '@/components/layout/BrandHeader';
import BatikBackdrop from '@/components/layout/BatikBackdrop';
import Modals from '@/components/Modals';
import SettingsSheet from '@/components/SettingsSheet';
import PhotoManager from '@/components/PhotoManager';
import SubmitBar from '@/components/SubmitBar';
import SadewaForm from './SadewaForm';
import DraftSheet from './DraftSheet';
import { useDraftManager } from './useDraftManager';
import { useSadewaSubmit } from './useSadewaSubmit';
import { useSadewaWatermarkContext } from './watermarkContext';
import { useSadewaForm } from './form/useSadewaForm';
import { useApp } from '../core/AppContext';
import { setLastSubSlug, setLastCatId } from '@/lib/navMemory';

export default function SadewaReportPage({ template = '', format = null }: { template?: string; format?: any }) {
  const { activeDraftId, isProcessing, photoCount, category, online, ready } = useApp();
  const buildContext = useSadewaWatermarkContext();
  const drafts = useDraftManager();
  const controller = useSadewaForm({ template, format, categoryName: category.name });
  const { submit, busy } = useSadewaSubmit({ controller, format });
  const formatIssues = useMemo(() => controller.issues.filter(i => i.severity === 'format').length, [controller.issues]);
  const formReady = controller.missingRequired.length === 0 && formatIssues === 0;

  useEffect(() => { if (category.slug) void setLastSubSlug(category.slug); }, [category.slug]);
  useEffect(() => {
    if (!busy && !isProcessing) return;
    const fn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', fn);
    return () => window.removeEventListener('beforeunload', fn);
  }, [busy, isProcessing]);
  const jumpToPhotos = useCallback(() => document.getElementById('dokumentasi-foto')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), []);

  const draftButton = 'inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3.5 py-2.5 text-xs font-bold text-slate-300 transition-all hover:-translate-y-0.5 hover:border-blue-500/50 hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <div className="relative isolate min-h-dvh bg-slate-950">
      <BatikBackdrop />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_40%_at_50%_-10%,rgba(37,99,235,.08),transparent)]" />
      <main className="mx-auto flex min-h-dvh w-full max-w-[1240px] flex-col px-[max(18px,env(safe-area-inset-left))] pb-8">
        <BrandHeader />
        <div className="mb-3 flex items-center gap-3 px-0.5">
          <Link to="/" onClick={() => { void setLastSubSlug(''); void setLastCatId(''); }} className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/70 px-3 py-2 text-xs font-bold text-slate-400 transition-all hover:-translate-y-0.5 hover:border-blue-500/40 hover:text-blue-300">
            <ArrowLeft className="h-3.5 w-3.5" /> Menu kategori
          </Link>
        </div>
        <div className="grid flex-1 grid-cols-1 items-start gap-4 pb-2 xl:grid-cols-[minmax(0,1.05fr)_minmax(340px,.95fr)]">
          <SadewaForm className="slot-form" controller={controller} disabled={busy} onContinue={jumpToPhotos} />
          <PhotoManager className="slot-photos" buildContext={buildContext}>
            <div className="flex gap-2">
              <button type="button" className={draftButton} onClick={drafts.saveDraft} disabled={drafts.saving || busy || !ready}>
                <CloudUpload className="h-4 w-4" /> {drafts.saving ? 'Menyimpan…' : 'Simpan Draft'}
              </button>
              <button type="button" className={cn(draftButton, 'relative')} onClick={drafts.openSheet} disabled={busy}>
                <CloudDownload className="h-4 w-4" /> Draft
                {activeDraftId && <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-blue-400" />}
              </button>
            </div>
          </PhotoManager>
        </div>
        <SubmitBar onSubmit={submit} busy={busy} disabled={photoCount === 0 || isProcessing} formReady={formReady && online} photoBusy={isProcessing} label="KIRIM LAPORAN" />
      </main>
      <DraftSheet open={drafts.sheetOpen} loading={drafts.listing} error={drafts.listError} drafts={drafts.drafts} removing={drafts.removing} onClose={drafts.closeSheet} onLoad={drafts.loadDraft} onRemove={drafts.removeDraft} />
      <Modals />
      <SettingsSheet />
    </div>
  );
}
