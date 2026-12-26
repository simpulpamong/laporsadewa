import { useState } from 'react';
import { ImageIcon } from 'lucide-react';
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
      <div className={cn(
        'col-span-full flex flex-col items-center justify-center gap-2 py-8 px-4 text-center',
        'rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/30 text-slate-500',
      )}>
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-white border border-slate-200 text-slate-400 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-500">
          <ImageIcon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Belum ada foto</p>
          <p className="mt-0.5 text-xs text-slate-500">Foto yang dipilih akan tampil di sini</p>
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
