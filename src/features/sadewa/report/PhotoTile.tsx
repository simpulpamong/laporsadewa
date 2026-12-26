import type { DragEvent, KeyboardEvent, MouseEvent } from 'react';
import { X, Download, Map, ChevronLeft, ChevronRight, Maximize2, LoaderCircle, GripVertical } from 'lucide-react';
import { cn } from '@/lib/cn';
import { stampCompact } from '@/lib/format';
import type { AppSettings, PhotoData } from '@/features/core/types';

interface PhotoTileProps {
  photo: PhotoData;
  index: number;
  total: number;
  settings: AppSettings;
  dragging: boolean;
  dragOver: boolean;
  onOpen: () => void;
  onRemove: () => void;
  onMap: () => void;
  onMove: (from: number, to: number) => void;
  onDragStart: (e: DragEvent, i: number) => void;
  onDragOver: (e: DragEvent, i: number) => void;
  onDrop: (e: DragEvent, i: number) => void;
  onDragEnd: () => void;
}

function stop(handler: () => void) {
  return (e: MouseEvent) => { e.stopPropagation(); handler(); };
}

export default function PhotoTile({
  photo, index, total, settings, dragging, dragOver,
  onOpen, onRemove, onMap, onMove,
  onDragStart, onDragOver, onDrop, onDragEnd,
}: PhotoTileProps) {
  const hasMap = Boolean(photo.exif?.gps) && settings.minimap;

  const onKey = (e: KeyboardEvent) => {
    if (photo.processing) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); }
    if (e.key === 'ArrowLeft'  && e.altKey && index > 0) { e.preventDefault(); onMove(index, index - 1); }
    if (e.key === 'ArrowRight' && e.altKey && index < total - 1) { e.preventDefault(); onMove(index, index + 1); }
  };

  return (
    <figure
      className={cn(
        'group relative aspect-square select-none overflow-hidden rounded-[14px] border bg-slate-100 dark:bg-slate-800',
        'border-slate-200 dark:border-slate-700/60 shadow-[0_1px_2px_rgba(15,23,42,.06)]',
        'transition-all duration-150',
        !photo.processing && 'cursor-pointer',
        dragging && 'opacity-40 scale-[0.97]',
        dragOver && 'ring-2 ring-blue-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-950 scale-[1.01]',
        photo.processing && 'cursor-wait',
      )}
      draggable={!photo.processing}
      role="button"
      tabIndex={photo.processing ? -1 : 0}
      aria-label={`Buka foto ${index + 1} dari ${total}`}
      onDragStart={e => onDragStart(e, index)}
      onDragOver={e => onDragOver(e, index)}
      onDrop={e => onDrop(e, index)}
      onDragEnd={onDragEnd}
      onKeyDown={onKey}
      onClick={() => { if (!photo.processing) onOpen(); }}
    >
      {photo.processing ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 px-3">
          <LoaderCircle className="w-6 h-6 text-blue-500 dark:text-blue-400 animate-spin-custom" />
          <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium text-center leading-snug">{photo.procLabel || 'Memproses…'}</span>
        </div>
      ) : (
        <>
          <img
            src={photo.data ?? ''}
            alt={`Foto ${index + 1}`}
            className="h-full w-full object-cover"
            loading="lazy" decoding="async"
          />

          {/* subtle overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10 pointer-events-none" />

          {/* top row: index + delete */}
          <div className="absolute inset-x-1.5 top-1.5 flex items-start justify-between gap-2">
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-black/55 px-1.5 text-[10px] font-bold text-white backdrop-blur-sm">
              {index + 1}
            </span>
            <button
              type="button"
              onClick={stop(onRemove)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-rose-500"
              aria-label={`Hapus foto ${index + 1}`}
              title="Hapus foto"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* center hint */}
          <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-black/35 text-white backdrop-blur-sm">
              <Maximize2 className="w-5 h-5" />
            </span>
          </span>

          {/* draft tag */}
          {photo.fromDraft && (
            <span className="absolute left-1.5 top-9 px-1.5 py-0.5 rounded-md bg-amber-500/90 text-white text-[10px] font-bold shadow-sm">
              Draft
            </span>
          )}

          {/* bottom controls */}
          <div className="absolute inset-x-1.5 bottom-1.5 flex items-end justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={stop(() => {
                  if (!photo.data) return;
                  const a = document.createElement('a');
                  a.href = photo.data;
                  a.download = `SADEWA_Foto${index + 1}_${stampCompact()}.jpg`;
                  a.click();
                })}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-slate-700"
                aria-label={`Unduh foto ${index + 1}`}
                title="Unduh"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              {hasMap && (
                <button
                  type="button"
                  onClick={stop(onMap)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-blue-600"
                  aria-label={`Lokasi foto ${index + 1}`}
                  title="Lihat peta"
                >
                  <Map className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {total > 1 && (
              <div className="flex items-center gap-1 rounded-lg bg-black/40 p-0.5 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={stop(() => onMove(index, index - 1))}
                  disabled={index === 0}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-white/95 transition-colors hover:bg-white/15 disabled:opacity-35 disabled:hover:bg-transparent"
                  aria-label={`Geser foto ${index + 1} ke kiri`}
                  title="Geser kiri"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-0.5 text-white/70" aria-hidden="true">
                  <GripVertical className="w-3 h-3" />
                </span>
                <button
                  type="button"
                  onClick={stop(() => onMove(index, index + 1))}
                  disabled={index === total - 1}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-white/95 transition-colors hover:bg-white/15 disabled:opacity-35 disabled:hover:bg-transparent"
                  aria-label={`Geser foto ${index + 1} ke kanan`}
                  title="Geser kanan"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </figure>
  );
}
