import { Map } from 'lucide-react';
import { Group, Toggle, type SettingsSection } from './SettingsControls';
import type { AppSettings } from '@/features/core/types';

interface Props {
  open: SettingsSection | null;
  onToggle: (id: SettingsSection) => void;
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
}

export default function DisplaySettingsGroup({ open, onToggle, settings, onUpdate }: Props) {
  return (
    <Group title="Tampilan" id="tampilan" open={open} onToggle={onToggle}
      icon={<Map className="w-3.5 h-3.5" />}
      badge={settings.minimap ? 'Peta aktif' : undefined}
    >
      <Toggle
        icon={<Map className="w-3.5 h-3.5" />}
        label="Peta lokasi foto"
        description="Tampilkan tombol peta dari koordinat GPS foto"
        checked={settings.minimap}
        onChange={minimap => onUpdate({ minimap })}
      />
    </Group>
  );
}
