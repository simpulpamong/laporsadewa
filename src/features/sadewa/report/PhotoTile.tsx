import type { DragEvent, KeyboardEvent, MouseEvent } from 'react';
import { X, Download, Map, ChevronLeft, ChevronRight, Maximize2, GripVertical } from 'lucide-react';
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
        'group relative aspect-square select-none overflow-hidden rounded-[14px] border bg-[var(--wa-panel-header)]',
        'border-[var(--wa-border)] shadow-[0_1px_2px_rgba(15,23,42,.10)]',
        'transition-all duration-200 wa-bubble-in',
        !photo.processing && 'cursor-pointer hover:shadow-[0_6px_18px_rgba(0,0,0,.18)]',
        dragging && 'opacity-40 scale-[0.97]',
        dragOver && 'ring-2 ring-[var(--wa-accent)] ring-offset-2 ring-offset-[var(--wa-panel)] scale-[1.01]',
        photo.processing && 'cursor-wait',
      )}
      style={{ animationDelay: `${Math.min(index, 10) * 25}ms` }}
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
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[var(--wa-panel)] px-3">
          <div className="relative">
            <div className="h-10 w-10 rounded-full border-2 border-[rgba(var(--wa-accent-rgb),0.2)] border-t-[var(--wa-accent)] animate-spin-custom" />
          </div>
          <span className="text-[11px] text-[var(--wa-text-muted)] font-medium text-center leading-snug">{photo.procLabel || 'Memproses…'}</span>
        </div>
      ) : (
        <>
          <img
            src={photo.data ?? ''}
            alt={`Foto ${index + 1}`}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            loading="lazy" decoding="async"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10 pointer-events-none" />

          <div className="absolute inset-x-1.5 top-1.5 flex items-start justify-between gap-2">
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[rgba(var(--wa-accent-rgb),0.95)] px-1.5 text-[10px] font-bold text-white shadow-sm ring-1 ring-black/5 dark:ring-white/20">
              {index + 1}
            </span>
            <button
              type="button"
              onClick={stop(onRemove)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/92 text-slate-700 ring-1 ring-black/10 shadow-sm backdrop-blur-sm transition-all hover:bg-rose-500 hover:text-white hover:scale-105 dark:bg-slate-950/60 dark:text-white dark:ring-white/20"
              aria-label={`Hapus foto ${index + 1}`}
              title="Hapus foto"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white/92 text-slate-700 ring-1 ring-black/10 shadow-sm backdrop-blur-sm dark:bg-slate-950/60 dark:text-white dark:ring-white/20">
              <Maximize2 className="w-5 h-5" />
            </span>
          </span>

          {photo.fromDraft && (
            <span className="absolute left-1.5 top-9 px-1.5 py-0.5 rounded-md bg-amber-500/90 text-white text-[10px] font-bold shadow-sm">
              Draft
            </span>
          )}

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
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/92 text-slate-700 ring-1 ring-black/10 shadow-sm backdrop-blur-sm transition-colors hover:bg-white dark:bg-slate-950/60 dark:text-white dark:ring-white/20 dark:hover:bg-slate-950/80"
                aria-label={`Unduh foto ${index + 1}`}
                title="Unduh"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              {hasMap && (
                <button
                  type="button"
                  onClick={stop(onMap)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/92 text-slate-700 ring-1 ring-black/10 shadow-sm backdrop-blur-sm transition-colors hover:bg-[var(--wa-accent)] hover:text-white dark:bg-slate-950/60 dark:text-white dark:ring-white/20"
                  aria-label={`Lokasi foto ${index + 1}`}
                  title="Lihat peta"
                >
                  <Map className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {total > 1 && (
              <div className="flex items-center gap-1 rounded-full bg-white/92 p-0.5 ring-1 ring-black/10 shadow-sm backdrop-blur-sm dark:bg-slate-950/60 dark:ring-white/20">
                <button
                  type="button"
                  onClick={stop(() => onMove(index, index - 1))}
                  disabled={index === 0}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-black/5 disabled:opacity-35 disabled:hover:bg-transparent dark:text-white/95 dark:hover:bg-white/15"
                  aria-label={`Geser foto ${index + 1} ke kiri`}
                  title="Geser kiri"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-0.5 text-slate-500 dark:text-white/70" aria-hidden="true">
                  <GripVertical className="w-3 h-3" />
                </span>
                <button
                  type="button"
                  onClick={stop(() => onMove(index, index + 1))}
                  disabled={index === total - 1}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-black/5 disabled:opacity-35 disabled:hover:bg-transparent dark:text-white/95 dark:hover:bg-white/15"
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
