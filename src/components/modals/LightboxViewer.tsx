import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, Download, MapPin, Crosshair, Clock, ImageIcon, ZoomIn, ZoomOut } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatSizeKB } from '@/lib/format';
import { stripTags } from '@/lib/html';
import type { PhotoData } from '@/features/core/types';
import { useApp } from '@/features/core/AppContext';
import { WhatsAppIcon } from '@/components/ui/Icon';

interface Props {
  photos: PhotoData[];
  index: number | null;
  onClose: () => void;
  onNavigate: (dir: -1 | 1) => void;
}

export default function LightboxViewer({ photos, index, onClose, onNavigate }: Props) {
  const { openMapModal, openViewer, settings } = useApp();
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const pinchDistance = useRef<number | null>(null);
  const [zoomByIndex, setZoomByIndex] = useState<Record<number, number>>({});
  const photo = index !== null ? photos[index] : null;
  const zoom = index !== null ? (zoomByIndex[index] ?? 1) : 1;
  const setZoom = useCallback((next: number | ((z: number) => number)) => {
    if (index === null) return;
    setZoomByIndex((prev) => {
      const base = prev[index] ?? 1;
      const value = typeof next === 'function' ? (next as (z: number) => number)(base) : next;
      return { ...prev, [index]: Math.min(4, Math.max(1, +value.toFixed(2))) };
    });
  }, [index]);

  useEffect(() => {
    if (!photo) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') { onNavigate(-1); }
      if (e.key === 'ArrowRight') { onNavigate(1); }
      if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(4, +(z + 0.25).toFixed(2)));
      if (e.key === '-') setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)));
      if (e.key === '0') setZoom(1);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [photo, onClose, onNavigate, setZoom]);

  if (!photo || index === null) return null;

  const info: string[] = [formatSizeKB(photo.sizeKB)];
  if (photo.exif?.gps) info.push('GPS');
  if (photo.watermarked) info.push('Watermark');
  if (photo.fromDraft) info.push('Dari draft');
  if (photo.source) info.push(photo.source === 'camera' ? 'Kamera' : 'Galeri');
  const mobileMeta = [
    formatSizeKB(photo.sizeKB),
    photo.exif?.gps ? 'GPS' : null,
    photo.ts || null,
  ].filter(Boolean).join(' · ');

  const canPrev = index > 0;
  const canNext = index < photos.length - 1;
  const hasMap = Boolean(photo.exif?.gps) && settings.minimap;
  const downloadName = `SADEWA_Foto${index + 1}.jpg`;

  const sharePhoto = async () => {
    if (!photo?.data) return;
    const caption = `Laporan SADEWA - Foto ${index + 1}`;
    try {
      const res = await fetch(photo.data);
      const blob = await res.blob();
      const file = new File([blob], downloadName, { type: blob.type || 'image/jpeg' });
      const nav = navigator as Navigator & { canShare?: (data?: ShareData) => boolean };
      if (nav.share && (!nav.canShare || nav.canShare({ files: [file] }))) {
        await nav.share({ files: [file], text: caption, title: 'Foto Laporan SADEWA' });
        return;
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
    }
    try {
      const a = document.createElement('a');
      a.href = photo.data;
      a.download = downloadName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch { /* ignore */ }
    window.open(`https://wa.me/?text=${encodeURIComponent(caption)}`, '_blank', 'noopener,noreferrer');
  };

  const zoomIn = () => setZoom((z) => Math.min(4, +(z + 0.25).toFixed(2)));
  const zoomOut = () => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)));
  const zoomReset = () => setZoom(1);

  const node = (
    <div
      className="animate-overlay-in fixed inset-0 z-[11500] flex flex-col bg-slate-50/98 text-slate-900 backdrop-blur-md dark:bg-slate-950/98 dark:text-slate-100"
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau foto ${index + 1} dari ${photos.length}`}
      onClick={onClose}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? 0;
        touchStartY.current = event.touches[0]?.clientY ?? 0;
      }}
      onTouchEnd={(event) => {
        if (zoom > 1) return;
        const deltaX = (event.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        const deltaY = (event.changedTouches[0]?.clientY ?? 0) - touchStartY.current;
        if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
          onNavigate(deltaX < 0 ? 1 : -1);
        }
      }}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--wa-border)] bg-[var(--wa-panel)]/95 px-4 py-3 sm:px-5" onClick={(e) => e.stopPropagation()}>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[var(--wa-text)]">Foto {index + 1} / {photos.length}</p>
          <p className="truncate text-[11px] text-[var(--wa-text-muted)]"><span className="sm:hidden">{mobileMeta}</span><span className="hidden sm:inline">{photo.source === 'camera' ? 'Kamera' : 'Galeri'}{photo.ts ? ` · ${photo.ts}` : ''}</span></p>
        </div>
        <div className="flex items-center gap-1">
          <div className="mr-1 hidden items-center gap-1 sm:flex">
            <button type="button" onClick={zoomOut} className="grid h-9 w-9 place-items-center rounded-xl text-[var(--wa-icon)] hover:bg-[var(--wa-list-hover)] transition-colors" aria-label="Perkecil"><ZoomOut className="h-4.5 w-4.5" /></button>
            <button type="button" onClick={zoomReset} className="min-w-[52px] rounded-xl px-2 py-2 text-[11px] font-semibold text-[var(--wa-text-muted)] hover:bg-[var(--wa-list-hover)] transition-colors" aria-label="Reset zoom">{Math.round(zoom * 100)}%</button>
            <button type="button" onClick={zoomIn} className="grid h-9 w-9 place-items-center rounded-xl text-[var(--wa-icon)] hover:bg-[var(--wa-list-hover)] transition-colors" aria-label="Perbesar"><ZoomIn className="h-4.5 w-4.5" /></button>
          </div>
          <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-xl text-[var(--wa-icon)] hover:bg-[var(--wa-list-hover)] hover:text-[var(--wa-text)] transition-colors" aria-label="Tutup">
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3 py-3 sm:px-16 sm:py-4" onClick={(e) => e.stopPropagation()}>
        {canPrev ? (
          <button type="button" onClick={() => onNavigate(-1)} className="absolute left-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)]/90 text-[var(--wa-icon)] shadow-lg hover:bg-[var(--wa-list-hover)] hover:text-[var(--wa-text)] transition-colors sm:left-4" aria-label="Foto sebelumnya">
            <ChevronLeft className="h-6 w-6" />
          </button>
        ) : null}

        <div className={cn('flex h-full w-full items-center justify-center overflow-auto', zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default')} onWheel={(e) => { e.preventDefault(); setZoom((z) => Math.min(4, Math.max(1, +(z + (e.deltaY < 0 ? 0.15 : -0.15)).toFixed(2)))); }}>
          {photo.data ? (
            <img
              src={photo.data}
              alt={`Foto ${index + 1}`}
              className="block max-h-[min(68dvh,720px)] w-auto max-w-full select-none rounded-2xl touch-none border border-[var(--wa-border)] bg-[var(--wa-panel)] object-contain shadow-[0_18px_60px_rgba(0,0,0,.18)] transition-transform duration-150"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
              draggable={false}
              onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
              onTouchStart={(event) => {
                if (event.touches.length === 2) {
                  const [a, b] = Array.from(event.touches);
                  pinchDistance.current = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
                }
              }}
              onTouchMove={(event) => {
                if (event.touches.length !== 2 || pinchDistance.current === null) return;
                event.preventDefault();
                const [a, b] = Array.from(event.touches);
                const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
                if (Math.abs(distance - pinchDistance.current) > 4) {
                  setZoom((z) => z + (distance - pinchDistance.current!) / 180);
                  pinchDistance.current = distance;
                }
              }}
              onTouchEnd={() => { pinchDistance.current = null; }}
            />
          ) : (
            <div className="grid h-64 w-64 place-items-center rounded-xl bg-[var(--wa-panel-header)] border border-[var(--wa-border)]">
              <ImageIcon className="h-10 w-10 text-[var(--wa-text-muted)]" />
            </div>
          )}
        </div>

        {canNext ? (
          <button type="button" onClick={() => onNavigate(1)} className="absolute right-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)]/90 text-[var(--wa-icon)] shadow-lg hover:bg-[var(--wa-list-hover)] hover:text-[var(--wa-text)] transition-colors sm:right-4" aria-label="Foto berikutnya">
            <ChevronRight className="h-6 w-6" />
          </button>
        ) : null}

        <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 text-[10px] font-medium text-[var(--wa-text-muted)] sm:hidden" aria-hidden="true">Cubit untuk memperbesar</div>
      </div>

      <div className="border-t border-[var(--wa-border)] bg-[var(--wa-panel)]/95 px-4 py-3 sm:px-5 space-y-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-wrap items-center gap-1.5">
          {info.map((item) => (
            <span key={item} className="hidden items-center rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)] px-2.5 py-1 text-[10px] font-semibold text-[var(--wa-text-muted)] sm:inline-flex">
              {item}
            </span>
          ))}
          {photo.ts ? (
            <span className="hidden items-center gap-1 rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)] px-2.5 py-1 text-[10px] font-semibold text-[var(--wa-text-muted)] sm:inline-flex">
              <Clock className="w-3 h-3" /> {photo.ts}
            </span>
          ) : null}
        </div>

        {(photo.exifAddr?.full || photo.exif?.gps) ? (
          <div className="space-y-1">
            {photo.exifAddr?.full ? (
              <p className="flex items-start gap-2 text-[12px] leading-relaxed text-[var(--wa-text)]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--wa-accent)]" />
                <span className="break-words">{stripTags(photo.exifAddr.full)}</span>
              </p>
            ) : null}
            {photo.exif?.gps ? (
              <p className="flex items-center gap-2 text-[11px] text-[var(--wa-text-muted)]">
                <Crosshair className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>{photo.exif.gps.lat.toFixed(6)}, {photo.exif.gps.lng.toFixed(6)}</span>
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {hasMap ? (
              <button type="button" onClick={() => index !== null && openMapModal(index)} className="inline-flex items-center gap-2 rounded-xl border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)] px-3 py-2 text-xs font-semibold text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)] transition-colors">
                <MapPin className="h-4 w-4" /> Peta
              </button>
            ) : null}
            {photo.data ? (
              <a href={photo.data} download={downloadName} className="inline-flex items-center gap-2 rounded-xl border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)] px-3 py-2 text-xs font-semibold text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)] transition-colors">
                <Download className="h-4 w-4" /> Unduh
              </a>
            ) : null}
            {photo.data ? (
              <button type="button" onClick={() => void sharePhoto()} className="inline-flex items-center gap-2 rounded-xl border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)] px-3 py-2 text-xs font-semibold text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)] transition-colors">
                <WhatsAppIcon className="h-4 w-4" /> Bagikan
              </button>
            ) : null}
          </div>
          <span className="text-[11px] font-medium text-[var(--wa-text-muted)]">{index + 1} / {photos.length}</span>
        </div>

        {photos.length > 1 ? (
          <div className="flex gap-2 overflow-x-auto pb-0.5">
            {photos.map((item, photoIndex) => (
              <button
                key={item.id}
                type="button"
                onClick={() => { openViewer(photoIndex); }}
                className={cn(
                  'h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition-all',
                  photoIndex === index ? 'border-[var(--wa-accent)] shadow-[0_0_0_1px_rgba(var(--wa-accent-rgb),0.25)]' : 'border-[var(--wa-border)] opacity-75 hover:opacity-100',
                )}
                aria-label={`Buka foto ${photoIndex + 1}`}
              >
                {item.data ? <img src={item.data} alt="" className="h-full w-full object-cover" loading="lazy" /> : <div className="h-full w-full bg-[var(--wa-panel-header)]" />}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );

  const target = typeof document !== 'undefined' ? document.body : null;
  return target ? createPortal(node, target) : node;
}
