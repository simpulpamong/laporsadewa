import { useState } from 'react';
import { Settings } from 'lucide-react';
import Sheet from './ui/Sheet';
import { useApp, useSettingsVisibility } from '@/features/core/AppContext';
import { useInstallPrompt } from './pwa/useInstallPrompt';
import DisplaySettingsGroup from '@/features/settings/DisplaySettingsGroup';
import PhotoSettingsGroup from '@/features/settings/PhotoSettingsGroup';
import GuideSettingsGroup from '@/features/settings/GuideSettingsGroup';
import InstallSettingsGroup from '@/features/settings/InstallSettingsGroup';
import LocationSettingsGroup from '@/features/settings/LocationSettingsGroup';
import SystemInfoGroup from '@/features/settings/SystemInfoGroup';
import type { SettingsSection } from '@/features/settings/SettingsControls';
import { getCategoryLogoSrc } from '@/lib/categoryLogo';

export default function SettingsSheet() {
  const { settings, updateSettings, category, flow, location, updateLocation, coords, updateCoords } = useApp();
  const { showSettings, setShowSettings } = useSettingsVisibility();
  const [openSection, setOpenSection] = useState<SettingsSection | null>(null);
  const mounted = typeof window !== 'undefined';
  const { showSettingsInstall, canPrompt, isiOS, installing, install } = useInstallPrompt();

  const toggle = (id: SettingsSection) => setOpenSection(s => s === id ? null : id);

  const catLogo = getCategoryLogoSrc({
    id: category.parentCategory?.id ?? category.slug,
    slug: `${category.parentCategory?.slug ?? ''} ${category.slug ?? ''}`,
    name: `${category.parentCategory?.name ?? ''} ${category.name ?? ''}`,
    description: category.description ?? '',
  });

  return (
    <Sheet
      open={showSettings}
      onClose={() => setShowSettings(false)}
      title="Pengaturan"
      icon={<Settings className="w-3.5 h-3.5" />}
      size="lg"
    >
      {/* Category info card */}
      <div className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)] mb-4 shadow-sm">
        <img src={catLogo} alt="" className="w-9 h-9 rounded-lg object-contain" />
        <div className="min-w-0">
          <strong className="block text-sm font-semibold text-[var(--wa-text)]">{category.name}</strong>
          <small className="text-xs text-[var(--wa-text-muted)]">
            {flow === 'sadewa' ? 'Formulir dinamis & dokumentasi foto' : 'Formulir terstruktur'}
          </small>
        </div>
      </div>

      {/* Groups */}
      <div className="rounded-2xl border border-[var(--wa-border)] bg-[var(--wa-panel)] overflow-hidden divide-y divide-[var(--wa-border)]">
        <DisplaySettingsGroup open={openSection} onToggle={toggle} settings={settings} onUpdate={updateSettings} />
        <PhotoSettingsGroup open={openSection} onToggle={toggle} settings={settings} onUpdate={updateSettings} />
        {flow === 'sadewa' && (
          <LocationSettingsGroup
            open={openSection} onToggle={toggle}
            location={location} coords={coords}
            onUpdateLocation={updateLocation} onUpdateCoords={updateCoords}
          />
        )}
        <GuideSettingsGroup open={openSection} onToggle={toggle} flow={flow} />
        {mounted && showSettingsInstall && (
          <InstallSettingsGroup
            open={openSection} onToggle={toggle}
            canPrompt={canPrompt} isiOS={isiOS}
            installing={installing} onInstall={install}
          />
        )}
        <SystemInfoGroup open={openSection} onToggle={toggle} categoryName={category.name} />
      </div>
    </Sheet>
  );
}
