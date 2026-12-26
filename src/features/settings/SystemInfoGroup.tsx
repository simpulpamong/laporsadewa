import { Info } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/Icon';
import { Group, type SettingsSection } from './SettingsControls';
import { APP_CONTACT_WA, APP_NAME, APP_VERSION, APP_WILAYAH, DEVELOPER_NAME, DEVELOPER_PHOTO, DEVELOPER_ROLE } from '@/lib/constants';

interface Props {
  open: SettingsSection | null;
  onToggle: (id: SettingsSection) => void;
  categoryName: string;
}

export default function SystemInfoGroup({ open, onToggle, categoryName }: Props) {
  return (
    <Group title="Info Sistem" id="sistem" open={open} onToggle={onToggle}
      icon={<Info className="w-3.5 h-3.5" />}
    >
      <dl className="space-y-2.5 mb-4">
        {[
          ['Aplikasi', `${APP_NAME} · ${APP_VERSION}`],
          ['Alur laporan', categoryName],
          ['Wilayah', APP_WILAYAH],
        ].map(([dt, dd]) => (
          <div key={dt} className="flex gap-3 items-baseline">
            <dt className="text-xs font-semibold text-[var(--wa-text-muted)] w-24 shrink-0">{dt}</dt>
            <dd className="text-xs text-[var(--wa-text-muted)]">{dd}</dd>
          </div>
        ))}
      </dl>

      <a
        href={`https://wa.me/${APP_CONTACT_WA}`}
        target="_blank" rel="noreferrer"
        className="group flex w-full items-center justify-center gap-2.5 rounded-xl border border-[rgba(var(--wa-accent-rgb),0.28)] bg-[rgba(var(--wa-accent-rgb),0.10)] px-4 py-3 text-sm font-semibold text-[var(--wa-accent)] shadow-sm transition-all hover:border-[rgba(var(--wa-accent-rgb),0.45)] hover:bg-[rgba(var(--wa-accent-rgb),0.16)] active:scale-[0.99] mb-4"
      >
        <WhatsAppIcon width={16} height={16} /> Hubungi WhatsApp
      </a>

      <div className="flex items-center gap-3 p-3 rounded-xl border border-[var(--wa-border)]/40 bg-[var(--wa-panel-header-2)]/40">
        <img src={DEVELOPER_PHOTO} alt={DEVELOPER_NAME} className="w-10 h-10 rounded-full object-cover" loading="lazy" />
        <div>
          <strong className="block text-sm font-semibold text-[var(--wa-text)]">{DEVELOPER_NAME}</strong>
          <small className="text-xs text-[var(--wa-text-muted)]">{DEVELOPER_ROLE}</small>
        </div>
      </div>
    </Group>
  );
}
