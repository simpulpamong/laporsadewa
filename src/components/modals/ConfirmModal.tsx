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
            className="px-4 py-2 rounded-xl border border-slate-600 text-sm font-semibold text-slate-200 hover:bg-slate-700/60 transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => { config.onConfirm(); onClose(); }}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors"
          >
            {config.confirmLabel ?? 'Ya'}
          </button>
        </>
      }
    >
      <p className="text-sm text-slate-300 leading-relaxed">{config.message}</p>
    </Modal>
  );
}
