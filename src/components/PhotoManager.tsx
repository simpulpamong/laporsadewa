import { useRef, useState, type DragEvent, type ReactNode } from 'react';
import { Camera, Images, ImagePlus, LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useApp } from '@/features/core/AppContext';
import { usePhotoProcessor, type BuildContext } from '@/features/core/usePhotoProcessor';
import { MAX_PHOTOS } from '@/lib/constants';
import PhotoGrid from '@/features/sadewa/report/PhotoGrid';

interface PhotoManagerProps {
  buildContext: BuildContext;
  children?: ReactNode;
  className?: string;
}

export default function PhotoManager({ buildContext, children, className }: PhotoManagerProps) {
  const { photos, removePhoto, reorderPhotos, openViewer, openMapModal, settings, showConfirm } = useApp();
  const { handleFiles } = usePhotoProcessor();
  const cameraRef  = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [drop, setDrop] = useState(false);

  const full      = photos.length >= MAX_PHOTOS;
  const procCount = photos.filter(p => p.processing).length;
  const pct       = Math.round((photos.length / MAX_PHOTOS) * 100);

  const onDragEnter = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault(); setDrop(true);
  };
  const onDragOver = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault(); e.dataTransfer.dropEffect = 'copy';
    if (!drop) setDrop(true);
  };
  const onDragLeave = (e: DragEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrop(false);
  };
  const onDrop = (e: DragEvent) => {
    if (!e.dataTransfer.files.length) return;
    e.preventDefault(); setDrop(false);
    void handleFiles(e.dataTransfer.files, 'gallery', buildContext);
  };

  const confirmRemove = (id: string, index: number) => showConfirm({
    title: 'Hapus Foto',
    message: `Yakin ingin menghapus foto ${index + 1}?`,
    onConfirm: () => removePhoto(id),
  });

  return (
    <section
      id="dokumentasi-foto"
      className={cn(
        'relative flex min-w-0 flex-col gap-2.5',
        className,
      )}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {/* Bubble chat diterima: ringkasan Dokumentasi Foto + info */}
      <div className="wa-bubble wa-bubble-in flex w-full max-w-[460px] min-w-0 flex-col gap-2.5 self-start px-3.5 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)]" aria-hidden="true">
            <Camera className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-[14px] font-semibold leading-tight text-[var(--wa-text)]">Dokumentasi Foto</h2>
            <p className="m-0 mt-0.5 text-[11.5px] leading-snug text-[var(--wa-text-muted)]">
              {photos.length === 0 ? 'Belum ada foto' : <>{photos.length} foto dipilih{full && <span className="ml-1 text-[var(--wa-text-muted)]">— penuh</span>}</>}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {procCount > 0 && (
              <span className="flex items-center gap-1 text-xs font-semibold text-[var(--wa-accent)]">
                <LoaderCircle className="h-3.5 w-3.5 animate-spin-custom" />
                {procCount}
              </span>
            )}
            <span className={cn(
              'rounded-full border px-2.5 py-1 text-[11px] font-bold',
              full
                ? 'border-[rgba(var(--wa-accent-rgb),0.25)] bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)]'
                : 'border-[var(--wa-border)] bg-[var(--wa-chip-bg)] text-[var(--wa-text-muted)]',
            )}>
              {photos.length}/{MAX_PHOTOS}
            </span>
          </div>
        </div>

      </div>

      {/* Bubble chat terkirim: aksi unggah + galeri foto */}
      <div
        className={cn(
          'wa-bubble-sent wa-bubble-in flex w-full min-w-0 flex-col gap-3 px-3.5 py-3 transition-shadow',
          drop && 'ring-2 ring-[var(--wa-accent)]/30',
        )}
      >
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            disabled={full}
            className={cn(
              'flex min-h-[78px] flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-[11px] font-bold uppercase tracking-[0.08em] transition-colors duration-150',
              full
                ? 'cursor-not-allowed border-[var(--wa-sent-surface-border)] bg-transparent text-[var(--wa-bubble-out-muted)] opacity-50'
                : 'border-[var(--wa-sent-surface-border)] bg-[var(--wa-sent-surface)] text-[var(--wa-bubble-out-accent)] hover:bg-[var(--wa-sent-surface-hover)]',
            )}
          >
            <span className={cn(
              'grid h-9 w-9 place-items-center rounded-full border',
              full
                ? 'border-[var(--wa-sent-surface-border)] bg-transparent text-[var(--wa-bubble-out-muted)]'
                : 'border-[var(--wa-sent-surface-border)] bg-[var(--wa-sent-surface-strong)] text-[var(--wa-bubble-out-accent)]'
            )}>
              <Camera className="h-[18px] w-[18px]" />
            </span>
            <span>Kamera</span>
          </button>
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            disabled={full}
            className={cn(
              'flex min-h-[78px] flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-[11px] font-bold uppercase tracking-[0.08em] transition-colors duration-150',
              full
                ? 'cursor-not-allowed border-[var(--wa-sent-surface-border)] bg-transparent text-[var(--wa-bubble-out-muted)] opacity-50'
                : 'border-[var(--wa-sent-surface-border)] bg-[var(--wa-sent-surface)] text-[var(--wa-bubble-out-text)] hover:bg-[var(--wa-sent-surface-hover)]',
            )}
          >
            <span className={cn(
              'grid h-9 w-9 place-items-center rounded-full border',
              full
                ? 'border-[var(--wa-sent-surface-border)] bg-transparent text-[var(--wa-bubble-out-muted)]'
                : 'border-[var(--wa-sent-surface-border)] bg-[var(--wa-sent-surface-strong)] text-[var(--wa-bubble-out-accent)]'
            )}>
              <Images className="h-[18px] w-[18px]" />
            </span>
            <span>Galeri</span>
          </button>
        </div>

        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only"
          onChange={e => { if (e.target.files) void handleFiles(e.target.files, 'camera', buildContext); e.target.value = ''; }} />
        <input ref={galleryRef} type="file" accept="image/*" multiple className="sr-only"
          onChange={e => { if (e.target.files) void handleFiles(e.target.files, 'gallery', buildContext); e.target.value = ''; }} />

        {photos.length > 0 && (
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--wa-border)]">
            <div
              className="h-full rounded-full bg-[var(--wa-accent)] transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        )}

        <PhotoGrid
          photos={photos} settings={settings}
          onOpen={openViewer}
          onRemove={id => { const i = photos.findIndex(p => p.id === id); confirmRemove(id, Math.max(0, i)); }}
          onMap={openMapModal}
          onReorder={reorderPhotos}
        />
      </div>

      {children ? (
        <div className="wa-bubble-sent wa-bubble-in w-full min-w-0 px-3.5 py-3">
          {children}
        </div>
      ) : null}

      {drop && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-[rgba(11,20,26,0.82)] backdrop-blur-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-dashed border-[var(--wa-accent)] bg-[rgba(var(--wa-accent-rgb),0.15)]">
            <ImagePlus className="h-7 w-7 text-[var(--wa-accent)]" />
          </div>
          <div className="text-center">
            <p className="text-sm font-bold text-[var(--wa-accent-strong)]">Lepaskan foto di sini</p>
            <p className="mt-1 text-xs text-[var(--wa-text-muted)]">Sisa {MAX_PHOTOS - photos.length} slot</p>
          </div>
        </div>
      )}
    </section>
  );
}
