import { Camera, Images } from 'lucide-react';
import { Group, Toggle, SettingsNotice, type SettingsSection } from './SettingsControls';
import type { AppSettings } from '@/features/core/types';

interface Props {
  open: SettingsSection | null;
  onToggle: (id: SettingsSection) => void;
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
}

export default function PhotoSettingsGroup({ open, onToggle, settings, onUpdate }: Props) {
  const count = Number(settings.wmCam) + Number(settings.wmGal);
  return (
    <Group title="Fitur Foto" id="foto" open={open} onToggle={onToggle}
      icon={<Camera className="w-3.5 h-3.5" />}
      badge={count === 2 ? 'Semua aktif' : count === 0 ? 'Nonaktif' : `${count} aktif`}
    >
      <Toggle
        icon={<Camera className="w-3.5 h-3.5" />}
        label="Watermark foto kamera"
        description="Cap nama instansi, waktu, alamat, koordinat, dan QR lokasi"
        checked={settings.wmCam}
        onChange={wmCam => onUpdate({ wmCam })}
      />
      <Toggle
        icon={<Images className="w-3.5 h-3.5" />}
        label="Watermark foto galeri"
        description="Cap otomatis untuk foto yang dipilih dari galeri"
        checked={settings.wmGal}
        onChange={wmGal => onUpdate({ wmGal })}
      />
      {!settings.wmCam && !settings.wmGal && (
        <SettingsNotice tone="warn">
          Kedua watermark dimatikan. Foto tetap dikompresi tapi tidak diberi cap instansi.
        </SettingsNotice>
      )}
    </Group>
  );
}
