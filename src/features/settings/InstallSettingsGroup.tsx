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
              ? 'border-slate-700 text-slate-500 cursor-not-allowed'
              : 'border-blue-500/40 bg-blue-500/10 text-blue-300 hover:bg-blue-500/15',
          )}
        >
          {installing
            ? <><LoaderCircle className="w-4 h-4 animate-spin-custom" /> Memasang…</>
            : <><Download className="w-4 h-4" /> Pasang Aplikasi</>}
        </button>
      ) : isiOS ? (
        <p className="text-xs text-slate-400 leading-relaxed">
          Di iPhone/iPad: ketuk <b className="text-slate-200">Bagikan</b>, lalu pilih <b className="text-slate-200">Tambah ke Layar Utama</b>.
        </p>
      ) : (
        <p className="text-xs text-slate-400 leading-relaxed">
          Buka menu browser, lalu pilih <b className="text-slate-200">Pasang aplikasi</b> atau <b className="text-slate-200">Tambah ke layar utama</b>.
        </p>
      )}
    </Group>
  );
}
