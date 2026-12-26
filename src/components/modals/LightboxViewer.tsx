import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, Download, MapPin, Crosshair, Clock, ImageIcon } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';
import { formatSizeKB } from '@/lib/format';
import { stripTags } from '@/lib/html';
import type { PhotoData } from '@/features/core/types';
import { useApp } from '@/features/core/AppContext';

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
  const photo = index !== null ? photos[index] : null;

  useEffect(() => {
    if (!photo) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onNavigate(-1);
      if (e.key === 'ArrowRight') onNavigate(1);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [photo, onClose, onNavigate]);

  if (!photo || index === null) return null;

  const info: string[] = [formatSizeKB(photo.sizeKB)];
  if (photo.exif?.gps) info.push('GPS + QR');
  if (photo.watermarked) info.push('Watermark');
  if (photo.fromDraft) info.push('Dari draft');
  if (photo.source) info.push(photo.source === 'camera' ? 'Kamera' : 'Galeri');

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
      // Fallback below for unsupported share or other errors.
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

  const node = (
    <div
      className="animate-overlay-in fixed inset-0 z-[11500] flex flex-col bg-black/92"
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau foto ${index + 1} dari ${photos.length}`}
      onClick={onClose}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? 0;
        touchStartY.current = event.touches[0]?.clientY ?? 0;
      }}
      onTouchEnd={(event) => {
        const deltaX = (event.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        const deltaY = (event.changedTouches[0]?.clientY ?? 0) - touchStartY.current;
        if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
          onNavigate(deltaX < 0 ? 1 : -1);
        }
      }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 border-b border-white/10 bg-black/30 backdrop-blur-sm" onClick={(e) => e.stopPropagation()}>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">Foto {index + 1} / {photos.length}</p>
          <p className="text-[11px] text-white/60 truncate">{photo.source === 'camera' ? 'Kamera' : 'Galeri'}{photo.ts ? ` · ${photo.ts}` : ''}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid h-10 w-10 place-items-center rounded-xl text-white/75 hover:text-[var(--wa-text)] hover:bg-white/10 transition-colors"
          aria-label="Tutup"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Stage */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center px-4 sm:px-16 py-4" onClick={(e) => e.stopPropagation()}>
        {canPrev ? (
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 grid h-11 w-11 place-items-center rounded-full bg-black/40 text-white/80 hover:text-[var(--wa-text)] hover:bg-black/60 border border-white/10 transition-colors"
            aria-label="Foto sebelumnya"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        ) : null}

        {photo.data ? (
          <img
            src={photo.data}
            alt={`Foto ${index + 1}`}
            className="block h-auto w-auto max-w-full max-h-[min(68dvh,720px)] rounded-2xl border border-white/10 object-contain shadow-[0_18px_60px_rgba(0,0,0,.45)] select-none"
            draggable={false}
          />
        ) : (
          <div className="w-64 h-64 rounded-xl bg-[var(--wa-panel-header)] flex items-center justify-center">
            <ImageIcon className="w-10 h-10 text-[var(--wa-text-muted)]" />
          </div>
        )}

        {canNext ? (
          <button
            type="button"
            onClick={() => onNavigate(1)}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 grid h-11 w-11 place-items-center rounded-full bg-black/40 text-white/80 hover:text-[var(--wa-text)] hover:bg-black/60 border border-white/10 transition-colors"
            aria-label="Foto berikutnya"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        ) : null}
      </div>

      {/* Bottom info */}
      <div className="border-t border-white/10 bg-black/45 backdrop-blur-sm px-4 py-3 sm:px-5 space-y-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-wrap items-center gap-1.5">
          {info.map((item) => (
            <span key={item} className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-white/80">
              {item}
            </span>
          ))}
          {photo.ts ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-white/80">
              <Clock className="w-3 h-3" /> {photo.ts}
            </span>
          ) : null}
        </div>

        {(photo.exifAddr?.full || photo.exif?.gps) ? (
          <div className="space-y-1">
            {photo.exifAddr?.full ? (
              <p className="flex items-start gap-2 text-[12px] text-white/75 leading-relaxed">
                <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--wa-accent)]" />
                <span className="break-words">{stripTags(photo.exifAddr.full)}</span>
              </p>
            ) : null}
            {photo.exif?.gps ? (
              <p className="flex items-center gap-2 text-[11px] text-white/60">
                <Crosshair className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                <span>{photo.exif.gps.lat.toFixed(6)}, {photo.exif.gps.lng.toFixed(6)}</span>
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {hasMap ? (
              <button
                type="button"
                onClick={() => index !== null && openMapModal(index)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/85 hover:bg-white/10 transition-colors"
              >
                <MapPin className="w-4 h-4" /> Peta
              </button>
            ) : null}
            {photo.data ? (
              <a
                href={photo.data}
                download={downloadName}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/85 hover:bg-white/10 transition-colors"
              >
                <Download className="w-4 h-4" /> Unduh
              </a>
            ) : null}
            {photo.data ? (
              <button
                type="button"
                onClick={() => void sharePhoto()}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/85 hover:bg-white/10 transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" /> Bagikan
              </button>
            ) : null}
          </div>
          <span className="text-[11px] text-white/50 font-medium">{index + 1} / {photos.length}</span>
        </div>

        {photos.length > 1 ? (
          <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Pilih foto">
            {photos.map((item, i) => {
              const usable = Boolean(item.data) && !item.processing;
              const active = i === index;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Foto ${i + 1}`}
                  disabled={!usable}
                  onClick={() => { if (usable) openViewer(i); }}
                  className={cn(
                    'relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border transition-all',
                    active ? 'border-blue-400 ring-2 ring-blue-400/30' : 'border-white/10 opacity-70 hover:opacity-100',
                    !usable && 'opacity-40 cursor-not-allowed'
                  )}
                >
                  {usable ? (
                    <img src={item.data ?? ''} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full grid place-items-center bg-[var(--wa-panel-header)] text-[var(--wa-text-muted)]">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );

  return typeof document === 'undefined' ? node : createPortal(node, document.body);
}
