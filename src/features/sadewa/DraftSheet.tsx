import { CloudDownload, Inbox, X, LoaderCircle, Image as ImageIcon } from 'lucide-react';
import Sheet from '@/components/ui/Sheet';
import { useApp } from '../core/AppContext';
import { esc } from '@/lib/html';
import { MAX_PHOTOS } from '@/lib/constants';
import DraftCard from './report/DraftCard';
import type { DraftItem } from './useDraftManager';

interface Props {
  open: boolean;
  loading: boolean;
  error: string | null;
  drafts: DraftItem[];
  removing: string | null;
  onClose: () => void;
  onLoad: (id: string) => void;
  onRemove: (id: string) => void;
}

export default function DraftSheet({ open, loading, error, drafts, removing, onClose, onLoad, onRemove }: Props) {
  const { showConfirm, photos, activeDraftId } = useApp();
  const remaining = Math.max(0, MAX_PHOTOS - photos.length);

  const requestLoad = (id: string) => {
    const d = drafts.find(x => x.draftId === id);
    showConfirm({
      title: 'Muat Draft',
      message: `Teks laporan dan foto dari draft akan dimuat. Draft dihapus dari server setelah dimuat.${d && Number(d.jumlahFoto) > 0 ? ` (${esc(String(d.jumlahFoto))} foto akan ditambahkan)` : ''}`,
      confirmLabel: 'Ya, Muat',
      onConfirm: () => onLoad(id),
    });
  };

  const requestRemove = (id: string) => showConfirm({
    title: 'Hapus Draft',
    message: 'Draft dan seluruh fotonya akan dihapus permanen dari server.',
    confirmLabel: 'Ya, Hapus',
    onConfirm: () => onRemove(id),
  });

  return (
    <Sheet
      open={open} onClose={onClose}
      title="Draft Tersimpan" kicker="Lanjutkan laporan"
      icon={<CloudDownload className="w-3.5 h-3.5" />}
      size="md"
      footer={
        <div className="flex items-center justify-between gap-3 w-full">
          <span className="flex items-center gap-1.5 text-xs text-[var(--wa-text-muted)]">
            <ImageIcon className="w-3.5 h-3.5" /> Sisa {remaining} slot foto
          </span>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--wa-border)] text-xs font-semibold text-[var(--wa-text-muted)] hover:bg-[var(--wa-panel-header)] transition-colors"
          >
            <X className="w-3.5 h-3.5" /> Tutup
          </button>
        </div>
      }
    >
      {loading && (
        <div className="flex flex-col items-center gap-3 py-16 text-[var(--wa-text-muted)]">
          <LoaderCircle className="w-8 h-8 animate-spin-custom" />
          <span className="text-sm">Memuat daftar draft…</span>
        </div>
      )}

      {!loading && error && (
        <div className="flex items-start gap-3 p-4 rounded-xl border border-rose-700/40 bg-rose-900/20 text-rose-300 text-sm">
          <X className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && drafts.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-[var(--wa-text-muted)]">
          <Inbox className="w-10 h-10 opacity-30" />
          <strong className="text-sm text-[var(--wa-text-muted)]">Belum ada draft tersimpan</strong>
          <p className="text-xs max-w-xs">Tekan <b>Simpan Draft</b> setelah menambahkan minimal satu foto.</p>
        </div>
      )}

      {!loading && !error && drafts.length > 0 && (
        <ul className="space-y-3">
          {drafts.map((d, i) => (
            <DraftCard
              key={d.draftId}
              draft={d} index={i}
              removing={removing === d.draftId}
              remainingSlots={remaining}
              isActive={activeDraftId === d.draftId}
              onLoad={requestLoad}
              onRemove={requestRemove}
              disabled={removing !== null}
            />
          ))}
        </ul>
      )}
    </Sheet>
  );
}
