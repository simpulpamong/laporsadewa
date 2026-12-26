import { Smartphone, Download, LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Group, type SettingsSection } from './SettingsControls';

interface Props {
  open: SettingsSection | null;
  onToggle: (id: SettingsSection) => void;
  canPrompt: boolean;
  isiOS: boolean;
  installing: boolean;
  onInstall: () => void | Promise<unknown>;
}

export default function InstallSettingsGroup({ open, onToggle, canPrompt, isiOS, installing, onInstall }: Props) {
  return (
    <Group title="Aplikasi" id="aplikasi" open={open} onToggle={onToggle}
      icon={<Smartphone className="w-3.5 h-3.5" />}
    >
      {canPrompt ? (
        <button
          type="button"
          disabled={installing}
          onClick={() => void onInstall()}
          className={cn(
            'w-full flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-semibold transition-colors',
            installing
              ? 'border-[var(--wa-border)] text-[var(--wa-text-muted)] cursor-not-allowed'
              : 'border-blue-500/40 bg-[var(--wa-accent)]/10 text-[var(--wa-accent)] hover:bg-[var(--wa-accent)]/15',
          )}
        >
          {installing
            ? <><LoaderCircle className="w-4 h-4 animate-spin-custom" /> Memasang…</>
            : <><Download className="w-4 h-4" /> Pasang Aplikasi</>}
        </button>
      ) : isiOS ? (
        <p className="text-xs text-[var(--wa-text-muted)] leading-relaxed">
          Di iPhone/iPad: ketuk <b className="text-[var(--wa-text)]">Bagikan</b>, lalu pilih <b className="text-[var(--wa-text)]">Tambah ke Layar Utama</b>.
        </p>
      ) : (
        <p className="text-xs text-[var(--wa-text-muted)] leading-relaxed">
          Buka menu browser, lalu pilih <b className="text-[var(--wa-text)]">Pasang aplikasi</b> atau <b className="text-[var(--wa-text)]">Tambah ke layar utama</b>.
        </p>
      )}
    </Group>
  );
}
