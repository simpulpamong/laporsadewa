import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import WhatsAppMessagePreview from '@/components/ui/WhatsAppMessagePreview';
import { WhatsAppIcon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';
import type { AlertConfig } from '@/features/core/types';

const ICON_MAP = {
  success: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
  error:   <XCircle className="w-5 h-5 text-rose-400" />,
  warning: <AlertTriangle className="w-5 h-5 text-amber-400" />,
  info:    <Info className="w-5 h-5 text-[var(--wa-accent)]" />,
};

const BTN_MAP = {
  success: 'bg-emerald-600 hover:bg-emerald-500',
  error:   'bg-rose-600 hover:bg-rose-500',
  warning: 'bg-amber-600 hover:bg-amber-500',
  info:    'bg-[var(--wa-accent)] hover:bg-[var(--wa-accent)]',
};

interface Props {
  config: AlertConfig | null;
  onClose: () => void;
}

export default function AlertModal({ config, onClose }: Props) {
  if (!config) return null;
  const tone = config.type ?? 'info';
  const hasWa = Boolean(config.waText && config.waText.trim());

  return (
    <Modal
      open
      onClose={onClose}
      title={config.title}
      icon={ICON_MAP[tone]}
      size={hasWa ? 'md' : 'sm'}
      footer={
        hasWa ? (
          <div className="flex items-center justify-between gap-2 w-full">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[var(--wa-border)] text-sm font-semibold text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)] dark:border-[var(--wa-border)] dark:text-[var(--wa-text)] dark:hover:bg-[var(--wa-panel-header)] transition-colors"
            >
              Tutup
            </button>
            {config.waUrl ? (
              <a
                href={config.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-bold bg-[#25A352] hover:bg-[#1f9148] text-white shadow-sm transition-colors"
              >
                <WhatsAppIcon width={15} height={15} />
                <span>Bagikan ke WhatsApp</span>
              </a>
            ) : null}
          </div>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className={cn('px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors', BTN_MAP[tone])}
          >
            OK
          </button>
        )
      }
    >
      {config.message ? (
        <div
          className="text-sm text-[var(--wa-text-muted)] dark:text-[var(--wa-text-muted)] leading-relaxed [&_b]:font-semibold [&_small]:text-xs [&_small]:text-[var(--wa-text-muted)]"
          dangerouslySetInnerHTML={{ __html: config.message }}
        />
      ) : null}
      {hasWa ? (
        <div className={config.message ? 'mt-4' : ''}>
          <WhatsAppMessagePreview text={config.waText || ''} />
        </div>
      ) : null}
    </Modal>
  );
}
