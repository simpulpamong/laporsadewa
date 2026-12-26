import { AlertTriangle } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import type { ConfirmConfig } from '@/features/core/types';

interface Props {
  config: ConfirmConfig | null;
  onClose: () => void;
}

export default function ConfirmModal({ config, onClose }: Props) {
  if (!config) return null;
  return (
    <Modal
      open
      onClose={onClose}
      title={config.title ?? 'Konfirmasi'}
      icon={<AlertTriangle className="w-4 h-4 text-amber-400" />}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[var(--wa-border)] text-sm font-semibold text-[var(--wa-text)] hover:bg-[var(--wa-list-active)]/60 transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => { config.onConfirm(); onClose(); }}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[var(--wa-accent)] hover:bg-[var(--wa-accent)] transition-colors"
          >
            {config.confirmLabel ?? 'Ya'}
          </button>
        </>
      }
    >
      <p className="text-sm text-[var(--wa-text-muted)] leading-relaxed">{config.message}</p>
    </Modal>
  );
}
