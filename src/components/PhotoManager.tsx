import { useRef, useState, type DragEvent, type ReactNode } from 'react';
import { Camera, Images, ImagePlus, LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { sectionCardClass, SectionCardHeader, SectionCardBody } from '@/components/ui/SectionCard';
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
        sectionCardClass,
        'overflow-hidden relative',
        drop && 'border-[var(--wa-accent)] ring-2 ring-[var(--wa-accent)]/20',
        className,
      )}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <SectionCardHeader
        icon={<Camera className="w-4 h-4" />}
        title="Dokumentasi Foto"
        subtitle={photos.length === 0 ? 'Belum ada foto' : <>{photos.length} foto dipilih{full && <span className="text-[var(--wa-text-muted)] ml-1">— penuh</span>}</>}
        action={
          <div className="flex items-center gap-2 shrink-0">
            {procCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-[var(--wa-accent)] font-semibold">
                <LoaderCircle className="w-3.5 h-3.5 animate-spin-custom" />
                {procCount}
              </span>
            )}
            <span className={cn(
              'px-2.5 py-1 rounded-full text-xs font-bold border',
              full
                ? 'bg-[rgba(var(--wa-accent-rgb),0.12)] border-[rgba(var(--wa-accent-rgb),0.25)] text-[var(--wa-accent)]'
                : 'bg-[var(--wa-chip-bg)] border-[var(--wa-border)] text-[var(--wa-text-muted)]',
            )}>
              {photos.length}/{MAX_PHOTOS}
            </span>
          </div>
        }
      />

      <SectionCardBody className="space-y-4">
        <div className="flex justify-start">
          <div className="wa-bubble px-3 py-2 max-w-[92%]">
            <p className="text-[12.5px] leading-relaxed text-[var(--wa-text-muted)]">
              <span className="inline-flex items-center gap-1.5 align-middle text-[var(--wa-accent)] font-medium">
                <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Dokumentasi
              </span>{' '}
              — tambahkan foto lokasi/kejadian. Foto akan diproses otomatis.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            disabled={full}
            className={cn(
              'flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-2xl border px-3 py-3.5 text-[11px] font-bold uppercase tracking-[0.08em] transition-colors duration-150',
              full
                ? 'border-[var(--wa-border)] bg-[var(--wa-panel)] text-[var(--wa-text-muted)] opacity-50 cursor-not-allowed'
                : 'border-[rgba(var(--wa-accent-rgb),0.25)] bg-[rgba(var(--wa-accent-rgb),0.08)] text-[var(--wa-accent)] hover:bg-[rgba(var(--wa-accent-rgb),0.14)]',
            )}
          >
            <span className={cn(
              'grid h-10 w-10 place-items-center rounded-full border',
              full
                ? 'border-[var(--wa-border)] bg-[var(--wa-panel)] text-[var(--wa-text-muted)]'
                : 'border-[rgba(var(--wa-accent-rgb),0.25)] bg-[rgba(var(--wa-accent-rgb),0.14)] text-[var(--wa-accent)]'
            )}>
              <Camera className="w-5 h-5" />
            </span>
            <span>Kamera</span>
          </button>
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            disabled={full}
            className={cn(
              'flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-2xl border px-3 py-3.5 text-[11px] font-bold uppercase tracking-[0.08em] transition-colors duration-150',
              full
                ? 'border-[var(--wa-border)] bg-[var(--wa-panel)] text-[var(--wa-text-muted)] opacity-50 cursor-not-allowed'
                : 'border-[var(--wa-border)] bg-[var(--wa-panel)] text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)]',
            )}
          >
            <span className={cn(
              'grid h-10 w-10 place-items-center rounded-full border',
              full
                ? 'border-[var(--wa-border)] bg-[var(--wa-panel)] text-[var(--wa-text-muted)]'
                : 'border-[rgba(var(--wa-accent-rgb),0.25)] bg-[rgba(var(--wa-accent-rgb),0.10)] text-[var(--wa-accent)]'
            )}>
              <Images className="w-5 h-5" />
            </span>
            <span>Galeri</span>
          </button>
        </div>

        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only"
          onChange={e => { if (e.target.files) void handleFiles(e.target.files, 'camera', buildContext); e.target.value = ''; }} />
        <input ref={galleryRef} type="file" accept="image/*" multiple className="sr-only"
          onChange={e => { if (e.target.files) void handleFiles(e.target.files, 'gallery', buildContext); e.target.value = ''; }} />

        {photos.length > 0 && (
          <div className="h-1.5 rounded-full bg-[var(--wa-border)] overflow-hidden">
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

        {drop && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[rgba(11,20,26,0.82)] backdrop-blur-sm pointer-events-none rounded-2xl">
            <div className="w-16 h-16 rounded-2xl bg-[rgba(var(--wa-accent-rgb),0.15)] border-2 border-dashed border-[var(--wa-accent)] flex items-center justify-center">
              <ImagePlus className="w-7 h-7 text-[var(--wa-accent)]" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-[var(--wa-accent-strong)]">Lepaskan foto di sini</p>
              <p className="text-xs text-[var(--wa-text-muted)] mt-1">Sisa {MAX_PHOTOS - photos.length} slot</p>
            </div>
          </div>
        )}

        {children}
      </SectionCardBody>
    </section>
  );
}
