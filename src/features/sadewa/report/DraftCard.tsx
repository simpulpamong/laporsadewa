import { useState } from 'react';
import { Clock, Camera, FileText, Bookmark, ChevronDown, ChevronUp, TriangleAlert, CircleAlert, CloudDownload, Trash2, LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { MAX_PHOTOS } from '@/lib/constants';
import type { DraftItem } from '../useDraftManager';

interface Props {
  draft: DraftItem;
  index: number;
  removing: boolean;
  remainingSlots: number;
  isActive: boolean;
  onLoad: (id: string) => void;
  onRemove: (id: string) => void;
  disabled: boolean;
}

export default function DraftCard({ draft, index, removing, remainingSlots, isActive, onLoad, onRemove, disabled }: Props) {
  const [expanded, setExpanded] = useState(false);
  const photoCount  = Number(draft.jumlahFoto) || 0;
  const tooMany     = photoCount > remainingSlots;
  const text        = draft.teksPreview || '';
  const isLong      = text.length > 160;
  const canLoad     = !disabled && !tooMany && (remainingSlots > 0 || photoCount === 0);

  return (
    <li className={cn(
      'rounded-xl border p-4 flex flex-col gap-3 transition-opacity',
      isActive ? 'border-blue-500/40 bg-[var(--wa-accent)]/5' : 'border-[var(--wa-border)] bg-[var(--wa-panel-header)]/40',
      removing && 'opacity-50',
    )}>
      {/* Head */}
      <div className="flex items-start gap-3">
        <span className="shrink-0 w-7 h-7 rounded-lg bg-[var(--wa-list-active)]/60 flex items-center justify-center text-xs font-bold text-[var(--wa-text-muted)]">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <strong className="text-sm font-semibold text-[var(--wa-text)]">Draft {index + 1}</strong>
            {isActive && (
              <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[var(--wa-accent)]/15 text-[var(--wa-accent)] text-[10px] font-bold">
                <Bookmark className="w-2.5 h-2.5" /> Aktif
              </span>
            )}
          </div>
          <span className="flex items-center gap-1 text-xs text-[var(--wa-text-muted)] mt-0.5">
            <Clock className="w-3 h-3" /> {draft.createdAt ? new Date(draft.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : 'Waktu tidak tercatat'}
          </span>
        </div>
      </div>

      {/* Chips */}
      <div className="flex flex-wrap gap-1.5">
        <span className={cn(
          'flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold',
          photoCount > 0 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-[var(--wa-list-active)]/50 text-[var(--wa-text-muted)]',
        )}>
          <Camera className="w-3 h-3" /> {photoCount} foto
        </span>
        <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--wa-list-active)]/50 text-[var(--wa-text-muted)] text-[11px] font-semibold">
          <FileText className="w-3 h-3" /> {text.trim() ? `${text.trim().length} karakter` : 'Tanpa teks'}
        </span>
        {tooMany && (
          <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-900/30 text-amber-400 border border-amber-700/30 text-[11px] font-semibold">
            <TriangleAlert className="w-3 h-3" /> Perlu {photoCount}/{MAX_PHOTOS} slot
          </span>
        )}
      </div>

      {/* Text preview */}
      {text.trim() ? (
        <div className="text-xs text-[var(--wa-text-muted)] leading-relaxed">
          <p className={cn(!expanded && isLong && 'line-clamp-3')}>{text}</p>
          {isLong && (
            <button
              type="button"
              onClick={() => setExpanded(v => !v)}
              className="flex items-center gap-1 mt-1 text-[var(--wa-accent)] hover:text-[var(--wa-accent)] font-semibold transition-colors"
            >
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {expanded ? 'Ringkas' : 'Tampilkan semua'}
            </button>
          )}
        </div>
      ) : (
        <p className="text-xs text-[var(--wa-text-muted)] italic">Tidak ada teks laporan.</p>
      )}

      {/* Warning */}
      {tooMany && (
        <p className="flex items-start gap-2 text-xs text-amber-400 bg-amber-900/20 border border-amber-700/30 rounded-lg px-3 py-2">
          <CircleAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          Sisa kapasitas hanya {remainingSlots} slot foto. Hapus beberapa foto dulu.
        </p>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={() => onLoad(draft.draftId)}
          disabled={!canLoad || disabled}
          className={cn(
            'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-colors',
            canLoad && !disabled
              ? 'bg-[var(--wa-accent)] hover:bg-[var(--wa-accent)] text-white'
              : 'bg-[var(--wa-list-active)]/50 text-[var(--wa-text-muted)] cursor-not-allowed',
          )}
        >
          <CloudDownload className="w-3.5 h-3.5" /> Muat
        </button>
        <button
          type="button"
          onClick={() => onRemove(draft.draftId)}
          disabled={disabled}
          className={cn(
            'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-colors',
            !disabled
              ? 'bg-rose-900/40 hover:bg-rose-800/60 text-rose-400 border border-rose-700/30'
              : 'bg-[var(--wa-list-active)]/50 text-[var(--wa-text-muted)] cursor-not-allowed',
          )}
        >
          {removing
            ? <><LoaderCircle className="w-3.5 h-3.5 animate-spin-custom" /> Menghapus…</>
            : <><Trash2 className="w-3.5 h-3.5" /> Hapus</>}
        </button>
      </div>
    </li>
  );
}
