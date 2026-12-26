import { Check, CircleHelp, Download, LoaderCircle, MapPin, Smartphone, Wifi } from 'lucide-react';
import Sheet from '@/components/ui/Sheet';
import SadewaHeadIcon from '@/components/ui/SadewaHeadIcon';
import { APP_NAME, APP_TAGLINE, APP_VERSION, DEVELOPER_NAME, DEVELOPER_PHOTO, DEVELOPER_ROLE, MAX_PHOTOS } from '@/lib/constants';
import { useInstallPrompt } from '@/components/pwa/useInstallPrompt';

interface LandingGuideSheetProps {
  open: boolean;
  onClose: () => void;
}

interface GuideStep {
  title: string;
  body: string;
}

interface GuideTip {
  icon: 'wifi' | 'mapPin' | 'shield';
  title: string;
  body: string;
}

const STEPS: GuideStep[] = [
  {
    title: 'Pilih kategori & subkategori',
    body: 'Pilih kategori bidang, lalu subkegiatannya. Format dan template WhatsApp akan menyesuaikan otomatis.',
  },
  {
    title: 'Lengkapi formulir laporan',
    body: 'Isi kolom wajib (*). Tanggal/jam bisa dipilih cepat, dan lokasi bisa diambil dari GPS, peta, atau pencarian.',
  },
  {
    title: 'Tambahkan foto dokumentasi',
    body: `Ambil foto dari Kamera atau Galeri. Foto dikompresi, diberi watermark, dan bisa diatur urutannya (maks. ${MAX_PHOTOS} foto).`,
  },
  {
    title: 'Periksa lalu kirim',
    body: 'Gunakan Pratinjau WA untuk cek teks. Jika sesuai, tekan Kirim Laporan lalu bagikan ke WhatsApp kalau diperlukan.',
  },
  {
    title: 'Simpan draft',
    body: 'Simpan Draft untuk bisa dilanjutkan oleh petugas lain.',
  },
];

const TIPS: GuideTip[] = [
  {
    icon: 'wifi',
    title: 'Koneksi saat kirim',
    body: 'Pastikan internet stabil dan jangan tutup halaman selama laporan sedang diunggah.',
  },
  {
    icon: 'mapPin',
    title: 'Lokasi akurat',
    body: 'Untuk foto galeri tanpa GPS, isi lokasi manual atau pilih titik di peta.',
  },
  {
    icon: 'shield',
    title: 'Mengikuti admin',
    body: 'Kategori, kolom, dan template pesan mengikuti konfigurasi admin terbaru.',
  },
];

function TipIcon({ name }: { name: GuideTip['icon'] }) {
  const cls = 'w-4 h-4';
  if (name === 'wifi') return <Wifi className={cls} />;
  if (name === 'mapPin') return <MapPin className={cls} />;
  return <SadewaHeadIcon className={cls} />;
}

/** Panduan pelaporan — dibuka dari halaman awal. */
export default function LandingGuideSheet({ open, onClose }: LandingGuideSheetProps) {
  const { canPrompt, isiOS, installing, install, showSettingsInstall } = useInstallPrompt();

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Panduan Pelaporan"
      kicker="Alur singkat"
      icon={<CircleHelp className="w-4 h-4" />}
      size="md"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="wa-accent-btn w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-900/20 active:scale-[0.99]"
        >
          <Check className="w-4 h-4" /> Mengerti
        </button>
      }
    >
      <div className="space-y-5">
        <div className="rounded-2xl border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)]/70 px-4 py-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(var(--wa-accent-rgb),0.2)] bg-[rgba(var(--wa-accent-rgb),0.12)] px-2.5 py-1 text-[11px] font-bold text-[var(--wa-text)] mb-2.5">
            <SadewaHeadIcon className="w-3.5 h-3.5" />
            <span>{APP_NAME}</span>
          </div>
          <p className="text-sm text-[var(--wa-text-muted)] leading-relaxed">
            Ikuti langkah berikut agar laporan lengkap, dan sesuai.
          </p>
        </div>

        <ol className="space-y-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3 rounded-2xl border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)]/35 px-4 py-3.5">
              <span
                className="shrink-0 mt-0.5 w-7 h-7 rounded-full bg-[rgba(var(--wa-accent-rgb),0.15)] border border-[rgba(var(--wa-accent-rgb),0.2)] text-[var(--wa-accent)] text-xs font-bold flex items-center justify-center"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <strong className="block text-[14px] font-semibold text-[var(--wa-text)] leading-snug">{step.title}</strong>
                <p className="mt-1 text-[12px] text-[var(--wa-text-muted)] leading-relaxed">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="rounded-2xl border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--wa-border)]">
            <h3 className="text-sm font-semibold text-[var(--wa-text)]">Perlu diingat</h3>
          </div>
          <ul className="divide-y divide-[var(--wa-border)]/80">
            {TIPS.map(tip => (
              <li key={tip.title} className="flex gap-3 px-4 py-3.5">
                <span className="shrink-0 w-8 h-8 rounded-lg bg-[var(--wa-panel-header-2)] border border-[var(--wa-border)] text-[var(--wa-text-muted)] flex items-center justify-center" aria-hidden="true">
                  <TipIcon name={tip.icon} />
                </span>
                <div className="min-w-0 flex-1">
                  <strong className="block text-[13px] font-semibold text-[var(--wa-text)]">{tip.title}</strong>
                  <p className="mt-0.5 text-[12px] text-[var(--wa-text-muted)] leading-relaxed">{tip.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {showSettingsInstall ? (
          <div className="rounded-2xl border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)]/35 px-4 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3 min-w-0">
              <span className="shrink-0 w-9 h-9 rounded-xl bg-[var(--wa-success-bg)] border border-[var(--wa-success-border)] text-[var(--wa-success-text)] flex items-center justify-center">
                <Smartphone className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <strong className="block text-sm font-semibold text-[var(--wa-text)]">Pasang aplikasi</strong>
                <p className="mt-0.5 text-xs text-[var(--wa-text-muted)] leading-relaxed">Akses lebih cepat dari layar utama.</p>
              </div>
            </div>
            {canPrompt ? (
              <button
                type="button"
                disabled={installing}
                onClick={() => void install()}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 rounded-xl border border-[var(--wa-success-border)] bg-[var(--wa-success-bg)] text-[var(--wa-success-text)] text-sm font-semibold hover:brightness-105 transition-all disabled:opacity-60 shrink-0"
              >
                {installing ? <LoaderCircle className="w-4 h-4 animate-spin-custom" /> : <Download className="w-4 h-4" />}
                <span>{installing ? 'Memasang…' : 'Pasang'}</span>
              </button>
            ) : isiOS ? (
              <p className="text-xs text-[var(--wa-text-muted)] leading-relaxed sm:text-right">iPhone/iPad: <b className="text-[var(--wa-text)]">Bagikan</b> → <b className="text-[var(--wa-text)]">Tambah ke Layar Utama</b>.</p>
            ) : (
              <p className="text-xs text-[var(--wa-text-muted)] leading-relaxed sm:text-right">Buka menu browser, lalu pilih <b className="text-[var(--wa-text)]">Pasang aplikasi</b>.</p>
            )}
          </div>
        ) : null}

        <div className="rounded-2xl border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)]/40 px-4 py-4">
          <div className="flex items-center gap-2 mb-3">
            <SadewaHeadIcon className="w-4 h-4 text-[var(--wa-accent)]" />
            <h3 className="text-sm font-semibold text-[var(--wa-text)]">Info Sistem</h3>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[var(--wa-border)]/60 bg-[var(--wa-panel)]/60 p-3">
            <img
              src={DEVELOPER_PHOTO}
              alt={DEVELOPER_NAME}
              className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-[var(--wa-border)]"
              loading="lazy"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--wa-text-muted)]">{APP_NAME} · {APP_VERSION}</p>
              <p className="mt-0.5 text-[13px] font-semibold text-[var(--wa-text)] leading-snug">{APP_TAGLINE}</p>
              <p className="mt-1 text-[12px] text-[var(--wa-text-muted)]"><span className="font-medium text-[var(--wa-text)]">{DEVELOPER_NAME}</span> <span className="opacity-70">·</span> {DEVELOPER_ROLE}</p>
            </div>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
