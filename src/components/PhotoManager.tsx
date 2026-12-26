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
        drop && 'border-blue-400/60 ring-2 ring-blue-400/20',
        className,
      )}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <SectionCardHeader
        icon={<Camera className="w-4 h-4" />}
        iconClassName="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
        title="Dokumentasi Foto"
        subtitle={photos.length === 0 ? 'Belum ada foto' : <>{photos.length} foto dipilih{full && <span className="text-slate-500 ml-1">— penuh</span>}</>}
        action={
          <div className="flex items-center gap-2 shrink-0">
            {procCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 font-semibold">
                <LoaderCircle className="w-3.5 h-3.5 animate-spin-custom" />
                {procCount}
              </span>
            )}
            <span className={cn(
              'px-2.5 py-1 rounded-full text-xs font-bold border',
              full
                ? 'bg-slate-200 border-slate-300 text-slate-700 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100'
                : 'bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700/60 dark:text-slate-400',
            )}>
              {photos.length}/{MAX_PHOTOS}
            </span>
          </div>
        }
      />

      <SectionCardBody className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            disabled={full}
            className={cn(
              'flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-2xl border px-3 py-3.5 text-[11px] font-bold uppercase tracking-[0.08em] transition-colors duration-150',
              full
                ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-600'
                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-200 dark:hover:border-slate-500',
            )}
          >
            <span className={cn(
              'grid h-10 w-10 place-items-center rounded-xl border',
              full
                ? 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600'
                : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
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
                ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-600'
                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-200 dark:hover:border-slate-500',
            )}
          >
            <span className={cn(
              'grid h-10 w-10 place-items-center rounded-xl border',
              full
                ? 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600'
                : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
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
          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-500"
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
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-blue-950/80 backdrop-blur-sm pointer-events-none rounded-2xl">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/20 border-2 border-dashed border-blue-400 flex items-center justify-center">
              <ImagePlus className="w-7 h-7 text-blue-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-blue-300">Lepaskan foto di sini</p>
              <p className="text-xs text-blue-400/70 mt-1">Sisa {MAX_PHOTOS - photos.length} slot</p>
            </div>
          </div>
        )}

        {children}
      </SectionCardBody>
    </section>
  );
}
