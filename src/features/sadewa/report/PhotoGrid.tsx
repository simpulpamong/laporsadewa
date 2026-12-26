import { useState } from 'react';
import { Camera, ImagePlus } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { AppSettings, PhotoData } from '@/features/core/types';
import PhotoTile from './PhotoTile';

interface Props {
  photos: PhotoData[];
  settings: AppSettings;
  onOpen: (i: number) => void;
  onRemove: (id: string) => void;
  onMap: (i: number) => void;
  onReorder: (from: number, to: number) => void;
}

function useDrag() {
  const [state, set] = useState<{ from: number | null; over: number | null }>({ from: null, over: null });
  return {
    from: state.from, over: state.over,
    setFrom: (from: number | null) => set(s => ({ ...s, from })),
    setOver: (over: number | null) => set(s => ({ ...s, over })),
    reset: () => set({ from: null, over: null }),
  };
}

export default function PhotoGrid({ photos, settings, onOpen, onRemove, onMap, onReorder }: Props) {
  const drag = useDrag();

  if (photos.length === 0) {
    return (
      <div className="col-span-full flex flex-col items-center justify-center gap-3 py-9 px-5 text-center rounded-2xl border border-dashed border-[var(--wa-sent-surface-border)] bg-[var(--wa-sent-surface)]">
        <div className="relative">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-[var(--wa-sent-surface-strong)] border border-[var(--wa-sent-surface-border)] text-[var(--wa-bubble-out-accent)]">
            <Camera className="w-7 h-7" />
          </div>
          <span className="absolute -right-1 -bottom-1 grid h-7 w-7 place-items-center rounded-full bg-[var(--wa-bubble-out-bg)] border border-[var(--wa-sent-surface-border)] text-[var(--wa-bubble-out-muted)] shadow-sm">
            <ImagePlus className="w-3.5 h-3.5" />
          </span>
        </div>
        <div>
          <p className="text-[14px] font-semibold text-[var(--wa-bubble-out-text)]">Belum ada foto</p>
          <p className="mt-1 text-[12px] leading-relaxed text-[var(--wa-bubble-out-muted)] max-w-[260px]">
            Tambahkan foto dokumentasi lewat tombol Kamera atau Galeri.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(145px,1fr))] gap-2.5">
      {photos.map((photo, i) => (
        <PhotoTile
          key={photo.id}
          photo={photo} index={i} total={photos.length}
          settings={settings}
          dragging={drag.from === i} dragOver={drag.over === i}
          onOpen={() => onOpen(i)}
          onRemove={() => onRemove(photo.id)}
          onMap={() => onMap(i)}
          onMove={onReorder}
          onDragStart={(e, from) => {
            if (photos[from].processing) { e.preventDefault(); return; }
            drag.setFrom(from);
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', String(from));
          }}
          onDragOver={(e, over) => {
            if (drag.from === null) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (drag.from !== over) drag.setOver(over);
          }}
          onDrop={(e, to) => {
            e.preventDefault();
            if (drag.from !== null && drag.from !== to) onReorder(drag.from, to);
            drag.reset();
          }}
          onDragEnd={drag.reset}
        />
      ))}
    </div>
  );
}
