import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CloudDownload, CloudUpload, Lock } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { cn } from '@/lib/cn';
import type { ShellContext } from '@/components/WorkspaceShell';
import BrandHeader from '@/components/layout/BrandHeader';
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
import { setLastSubSlug } from '@/lib/navMemory';
import { PortalScopeProvider } from '@/components/ui/PortalScope';

export default function SadewaReportPage({ template = '', format = null, embedded = false }: { template?: string; format?: any; embedded?: boolean }) {
  const { activeDraftId, isProcessing, photoCount, category, online, ready } = useApp();
  const buildContext = useSadewaWatermarkContext();
  const controller = useSadewaForm({ template, format, categoryName: category.name });
  const drafts = useDraftManager(controller);
  const { submit, busy } = useSadewaSubmit(controller);
  const formatIssues = useMemo(() => controller.issues.filter(i => i.severity === 'format').length, [controller.issues]);
  const formReady = controller.missingRequired.length === 0 && formatIssues === 0;
  const { setLocked } = useOutletContext<ShellContext>();
  useEffect(() => { setLocked(busy); return () => setLocked(false); }, [busy, setLocked]);
  const paneRef = useRef<HTMLDivElement>(null);
  const [paneEl, setPaneEl] = useState<HTMLElement | null>(null);
  useEffect(() => { setPaneEl(paneRef.current); }, []);

  useEffect(() => { if (category.slug) void setLastSubSlug(category.slug); }, [category.slug]);
  useEffect(() => {
    if (!busy && !isProcessing) return;
    const fn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', fn);
    return () => window.removeEventListener('beforeunload', fn);
  }, [busy, isProcessing]);
  const jumpToPhotos = useCallback(() => document.getElementById('dokumentasi-foto')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), []);
  const jumpToIncomplete = useCallback(() => {
    const issues = controller.revealIssues();
    const firstMissing = controller.formFields
      .map((field) => issues.find((issue) => issue.key === field.key))
      .find(Boolean);
    const fallback = issues[0] || controller.missingRequired[0];
    const target = firstMissing || fallback;
    if (target?.key) {
      controller.focusField(target.key);
      return;
    }
    if (photoCount === 0) jumpToPhotos();
  }, [controller, photoCount, jumpToPhotos]);

  const draftButton = 'inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-full border border-[var(--wa-sent-surface-border)] bg-[var(--wa-sent-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--wa-bubble-out-text)] transition-colors hover:bg-[var(--wa-sent-surface-hover)] disabled:cursor-not-allowed disabled:opacity-50';

  const chatIntro = (
    <div className="mb-3 flex flex-col items-center gap-2.5 pt-1">
      <span className="wa-date-chip">HARI INI</span>
      <div className="wa-notice-bubble max-w-[min(92%,520px)] rounded-[10px] px-3 py-1.5 text-center shadow-sm">
        <p className="m-0 text-[11px] leading-snug">
          <span className="inline-flex items-start justify-center gap-1.5">
            <Lock className="mt-[2px] h-3 w-3 shrink-0 text-[var(--wa-text-muted)]" aria-hidden="true" />
            <span><span className="font-medium">{category.name}</span> — isi data dengan lengkap, lalu lampirkan foto dan kirim.</span>
          </span>
        </p>
      </div>
    </div>
  );


  if (embedded) {
    return (
      <PortalScopeProvider container={paneEl} scoped={Boolean(paneEl)}>
        <div ref={paneRef} className="relative isolate h-full min-h-0 overflow-hidden bg-[var(--wa-app-bg)] flex flex-col">
          <div className="wa-chat-pattern pointer-events-none absolute inset-0 z-0 opacity-60" />
          <BrandHeader />
          <div className="relative z-[1] flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden wa-scroll overscroll-contain">
            <main className="wa-page-enter mx-auto flex min-h-full w-full min-w-0 max-w-[1320px] flex-col overflow-x-clip px-[max(14px,env(safe-area-inset-left))] pb-32 md:pb-6">
              <div className="h-4" />
              {chatIntro}
              <div className="grid flex-1 grid-cols-1 items-start gap-4 pb-2 xl:grid-cols-[minmax(340px,.95fr)_minmax(0,1.05fr)]">
                <PhotoManager className="slot-photos" buildContext={buildContext}>
                  <div className="flex gap-2">
                    <button type="button" className={draftButton} onClick={drafts.saveDraft} disabled={drafts.saving || busy || !ready}>
                      <CloudUpload className="h-4 w-4" /> {drafts.saving ? 'Menyimpan…' : 'Simpan Draft'}
                    </button>
                    <button type="button" className={cn(draftButton, 'relative')} onClick={drafts.openSheet} disabled={busy}>
                      <CloudDownload className="h-4 w-4" /> Draft
                      {activeDraftId && <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[var(--wa-accent)]" />}
                    </button>
                  </div>
                </PhotoManager>
                <SadewaForm className="slot-form" controller={controller} disabled={busy} onContinue={jumpToPhotos} />
              </div>
            </main>
          </div>
          <div className="relative z-[2] shrink-0">
            <SubmitBar onSubmit={submit} busy={busy} disabled={photoCount === 0 || isProcessing} formReady={formReady && online} photoBusy={isProcessing} label="KIRIM LAPORAN" onFixForm={jumpToIncomplete} onJumpToPhotos={jumpToPhotos} />
          </div>
          <DraftSheet open={drafts.sheetOpen} loading={drafts.listing} error={drafts.listError} drafts={drafts.drafts} removing={drafts.removing} onClose={drafts.closeSheet} onLoad={drafts.loadDraft} onRemove={drafts.removeDraft} />
          <Modals />
          <SettingsSheet />
        </div>
      </PortalScopeProvider>
    );
  }

  return (
    <div className="relative isolate min-h-dvh bg-[var(--wa-app-bg)]">
      <div className="wa-chat-pattern pointer-events-none absolute inset-0 -z-10 opacity-60" />
      <div className="flex min-h-dvh w-full flex-col">
        <BrandHeader />
        <main className="wa-page-enter mx-auto flex min-h-0 w-full max-w-[1240px] flex-1 flex-col px-[max(14px,env(safe-area-inset-left))] pb-24 md:pb-8">
        <div className="h-4" />
        {chatIntro}
        <div className="grid flex-1 grid-cols-1 items-start gap-4 pb-2 xl:grid-cols-[minmax(340px,.95fr)_minmax(0,1.05fr)]">
          <PhotoManager className="slot-photos" buildContext={buildContext}>
            <div className="flex gap-2">
              <button type="button" className={draftButton} onClick={drafts.saveDraft} disabled={drafts.saving || busy || !ready}>
                <CloudUpload className="h-4 w-4" /> {drafts.saving ? 'Menyimpan…' : 'Simpan Draft'}
              </button>
              <button type="button" className={cn(draftButton, 'relative')} onClick={drafts.openSheet} disabled={busy}>
                <CloudDownload className="h-4 w-4" /> Draft
                {activeDraftId && <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[var(--wa-accent)]" />}
              </button>
            </div>
          </PhotoManager>
          <SadewaForm className="slot-form" controller={controller} disabled={busy} onContinue={jumpToPhotos} />
        </div>
        <SubmitBar onSubmit={submit} busy={busy} disabled={photoCount === 0 || isProcessing} formReady={formReady && online} photoBusy={isProcessing} label="KIRIM LAPORAN" onFixForm={jumpToIncomplete} onJumpToPhotos={jumpToPhotos} />
        </main>
      </div>
      <DraftSheet open={drafts.sheetOpen} loading={drafts.listing} error={drafts.listError} drafts={drafts.drafts} removing={drafts.removing} onClose={drafts.closeSheet} onLoad={drafts.loadDraft} onRemove={drafts.removeDraft} />
      <Modals />
      <SettingsSheet />
    </div>
  );
}
