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

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
function clampZoom(v: number) { return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +v.toFixed(2))); }

export default function LightboxViewer({ photos, index, onClose, onNavigate }: Props) {
  const { openMapModal, openViewer, settings } = useApp();
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });
  const panStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const mouseDragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const pinchRef = useRef<{ distance: number; startZoom: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [zoomByIndex, setZoomByIndex] = useState<Record<number, number>>({});
  const photo = index !== null ? photos[index] : null;
  const zoom = index !== null ? (zoomByIndex[index] ?? 1) : 1;

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  const applyTransform = useCallback((value: number, pan = panRef.current) => {
    const img = imgRef.current;
    if (!img) return;
    img.style.transform = `translate(${pan.x}px, ${pan.y}px) scale(${value})`;
  }, []);

  const commitZoom = useCallback((next: number | ((z: number) => number)) => {
    if (index === null) return;
    setZoomByIndex((prev) => {
      const base = prev[index] ?? 1;
      const raw = typeof next === 'function' ? (next as (z: number) => number)(base) : next;
      const value = clampZoom(raw);
      return { ...prev, [index]: value };
    });
  }, [index]);

  const setZoomLive = useCallback((value: number) => {
    const v = clampZoom(value);
    zoomRef.current = v;
    if (v <= 1) { panRef.current = { x: 0, y: 0 }; panStartRef.current = null; }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => applyTransform(v, panRef.current));
  }, [applyTransform]);

  // reset pan on photo change
  useEffect(() => {
    panRef.current = { x: 0, y: 0 };
    panStartRef.current = null;
  }, [index]);

  // sync transform when zoom changes from buttons/keyboard/state
  useEffect(() => {
    if (zoom <= 1) { panRef.current = { x: 0, y: 0 }; panStartRef.current = null; }
    applyTransform(zoom, panRef.current);
  }, [zoom, applyTransform]);

  useEffect(() => {
    if (!photo) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') { onNavigate(-1); }
      if (e.key === 'ArrowRight') { onNavigate(1); }
      if (e.key === '+' || e.key === '=') commitZoom((z) => z + 0.25);
      if (e.key === '-') commitZoom((z) => z - 0.25);
      if (e.key === '0') commitZoom(1);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [photo, onClose, onNavigate, commitZoom]);

  // Native wheel + pinch listeners (non-passive) to prevent browser page zoom / freeze.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.15 : -0.15;
      setZoomLive(zoomRef.current + delta);
      // commit after gesture (debounced by rAF replacement)
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        applyTransform(zoomRef.current, panRef.current);
        commitZoom(zoomRef.current);
      });
    };

    const getDistance = (touches: TouchList) => {
      if (touches.length < 2) return 0;
      const a = touches[0];
      const b = touches[1];
      return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        pinchRef.current = { distance: getDistance(e.touches), startZoom: zoomRef.current };
        panStartRef.current = null;
        return;
      }
      if (e.touches.length === 1 && zoomRef.current > 1) {
        const t = e.touches[0];
        panStartRef.current = { x: t.clientX, y: t.clientY, panX: panRef.current.x, panY: panRef.current.y };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchRef.current) {
        e.preventDefault();
        const distance = getDistance(e.touches);
        const ratio = distance / Math.max(1, pinchRef.current.distance);
        setZoomLive(pinchRef.current.startZoom * ratio);
        return;
      }
      if (e.touches.length === 1 && zoomRef.current > 1 && panStartRef.current) {
        e.preventDefault();
        const t = e.touches[0];
        panRef.current = {
          x: panStartRef.current.panX + (t.clientX - panStartRef.current.x),
          y: panStartRef.current.panY + (t.clientY - panStartRef.current.y),
        };
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => applyTransform(zoomRef.current, panRef.current));
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (pinchRef.current && e.touches.length < 2) {
        pinchRef.current = null;
        commitZoom(zoomRef.current);
      }
      if (e.touches.length === 0) {
        panStartRef.current = null;
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [applyTransform, commitZoom, setZoomLive, index]);

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  if (!photo || index === null) return null;

  const info: string[] = [formatSizeKB(photo.sizeKB)];
  if (photo.exif?.gps) info.push('GPS');
  if (photo.watermarked) info.push('Watermark');
  if (photo.fromDraft) info.push('Dari draft');
  if (photo.source) info.push(photo.source === 'camera' ? 'Kamera' : 'Galeri');
  const mobileMeta = [formatSizeKB(photo.sizeKB), photo.exif?.gps ? 'GPS' : null, photo.ts || null].filter(Boolean).join(' · ');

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

  const zoomIn = () => commitZoom((z) => clampZoom(z + 0.25));
  const zoomOut = () => commitZoom((z) => {
    const next = clampZoom(z - 0.25);
    if (next <= 1) panRef.current = { x: 0, y: 0 };
    return next;
  });
  const zoomReset = () => { panRef.current = { x: 0, y: 0 }; commitZoom(1); };

  const node = (
    <div
      className="animate-overlay-in fixed inset-0 z-[11500] flex flex-col bg-slate-100/98 text-slate-900 backdrop-blur-md dark:bg-slate-950/98 dark:text-slate-100"
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau foto ${index + 1} dari ${photos.length}`}
      onClick={onClose}
      onTouchStart={(event) => {
        if (event.touches.length !== 1) return;
        touchStartX.current = event.touches[0]?.clientX ?? 0;
        touchStartY.current = event.touches[0]?.clientY ?? 0;
      }}
      onTouchEnd={(event) => {
        if (zoomRef.current > 1 || pinchRef.current) return;
        if (event.changedTouches.length !== 1) return;
        const deltaX = (event.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        const deltaY = (event.changedTouches[0]?.clientY ?? 0) - touchStartY.current;
        if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
          onNavigate(deltaX < 0 ? 1 : -1);
        }
      }}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--wa-border)] bg-[var(--wa-panel)]/96 px-4 py-3 shadow-sm sm:px-5" onClick={(e) => e.stopPropagation()}>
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
          <button type="button" onClick={() => onNavigate(-1)} className="absolute left-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)]/95 text-[var(--wa-icon)] shadow-lg hover:bg-[var(--wa-list-hover)] hover:text-[var(--wa-text)] transition-colors sm:left-4" aria-label="Foto sebelumnya">
            <ChevronLeft className="h-6 w-6" />
          </button>
        ) : null}

        <div
          ref={viewportRef}
          className={cn('flex h-full w-full items-center justify-center overflow-hidden touch-none select-none', zoom > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default')}
          onMouseDown={(e) => {
            if (zoomRef.current <= 1 || e.button !== 0) return;
            e.preventDefault();
            mouseDragRef.current = { x: e.clientX, y: e.clientY, panX: panRef.current.x, panY: panRef.current.y };
            setDragging(true);
          }}
          onMouseMove={(e) => {
            const drag = mouseDragRef.current;
            if (!drag || zoomRef.current <= 1) return;
            panRef.current = { x: drag.panX + (e.clientX - drag.x), y: drag.panY + (e.clientY - drag.y) };
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            rafRef.current = requestAnimationFrame(() => applyTransform(zoomRef.current, panRef.current));
          }}
          onMouseUp={() => { mouseDragRef.current = null; setDragging(false); }}
          onMouseLeave={() => { mouseDragRef.current = null; setDragging(false); }}
        >
          {photo.data ? (
            <img
              ref={imgRef}
              src={photo.data}
              alt={`Foto ${index + 1}`}
              className="block max-h-[min(68dvh,720px)] w-auto max-w-full select-none rounded-2xl border border-[var(--wa-border)] bg-[var(--wa-panel)] object-contain shadow-[0_18px_60px_rgba(0,0,0,.18)] transition-transform duration-100 will-change-transform"
              style={{ transform: `translate(0px, 0px) scale(${zoom})`, transformOrigin: 'center center' }}
              draggable={false}
              onDoubleClick={() => commitZoom((z) => (z > 1 ? 1 : 2))}
            />
          ) : (
            <div className="grid h-64 w-64 place-items-center rounded-xl bg-[var(--wa-panel-header)] border border-[var(--wa-border)]">
              <ImageIcon className="h-10 w-10 text-[var(--wa-text-muted)]" />
            </div>
          )}
        </div>

        {canNext ? (
          <button type="button" onClick={() => onNavigate(1)} className="absolute right-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)]/95 text-[var(--wa-icon)] shadow-lg hover:bg-[var(--wa-list-hover)] hover:text-[var(--wa-text)] transition-colors sm:right-4" aria-label="Foto berikutnya">
            <ChevronRight className="h-6 w-6" />
          </button>
        ) : null}
      </div>

      <div className="border-t border-[var(--wa-border)] bg-[var(--wa-panel)]/96 px-4 py-3 sm:px-5 space-y-3" onClick={(e) => e.stopPropagation()}>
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
