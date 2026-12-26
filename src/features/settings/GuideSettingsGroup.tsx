import { FileText } from 'lucide-react';
import { Group, type SettingsSection } from './SettingsControls';

interface Props {
  open: SettingsSection | null;
  onToggle: (id: SettingsSection) => void;
  flow: 'sadewa' | 'structured';
}

const GUIDE = {
  sadewa: [
    { n: 1, title: 'Isi formulir', desc: 'Kolom mengikuti format admin. Tanggal/jam terisi otomatis; lokasi bisa diisi lewat peta atau GPS.' },
    { n: 2, title: 'Tambahkan foto', desc: 'Pakai Kamera untuk membawa EXIF GPS, atau pilih dari Galeri. Watermark menyesuaikan identitas kategori.' },
    { n: 3, title: 'Atur lokasi & watermark', desc: 'Untuk foto galeri tanpa GPS, lengkapi Lokasi Manual di pengaturan.' },
    { n: 4, title: 'Kirim atau simpan draft', desc: 'Lihat pratinjau WA, periksa isian, lalu kirim. Atau simpan draft untuk dilanjutkan nanti.' },
  ],
  structured: [
    { n: 1, title: 'Lengkapi data laporan', desc: 'Isi kegiatan, tanggal, wilayah, dan detail lokasi.' },
    { n: 2, title: 'Tambahkan foto', desc: 'Foto kamera membawa koordinat GPS untuk peta mini.' },
    { n: 3, title: 'Kirim laporan', desc: 'Teks dan foto dikirim ke penyimpanan dan Spreadsheet.' },
    { n: 4, title: 'Tunggu konfirmasi', desc: 'Periksa status pengiriman dan coba ulang jika koneksi terputus.' },
  ],
};

export default function GuideSettingsGroup({ open, onToggle, flow }: Props) {
  const steps = GUIDE[flow];
  return (
    <Group title="Panduan Penggunaan" id="panduan" open={open} onToggle={onToggle}
      icon={<FileText className="w-3.5 h-3.5" />}
    >
      <div className="space-y-3">
        <p className="text-xs text-[var(--wa-text-muted)] leading-relaxed">
          Ikuti langkah berikut agar laporan tersusun rapi dan siap dikirim.
        </p>

        <ol className="space-y-2.5">
          {steps.map((s) => (
            <li key={s.n} className="flex gap-3 rounded-xl border border-[var(--wa-border)]/40 bg-[var(--wa-panel-header-2)]/35 px-3 py-3">
              <span className="shrink-0 mt-0.5 w-6 h-6 rounded-full bg-[var(--wa-accent)]/15 border border-[rgba(var(--wa-accent-rgb),0.2)] text-[var(--wa-accent)] text-[11px] font-bold flex items-center justify-center">
                {s.n}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <strong className="block text-[13px] font-semibold text-[var(--wa-text)] leading-snug">{s.title}</strong>
                </div>
                <p className="text-[12px] text-[var(--wa-text-muted)] mt-1 leading-relaxed">{s.desc}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="rounded-xl border border-blue-500/15 bg-[var(--wa-accent)]/[0.06] px-3.5 py-3">
          <p className="text-[11px] text-[var(--wa-text)]/90 leading-relaxed">
            <span className="font-semibold text-[var(--wa-text)]">Tip:</span> gunakan tombol <span className="font-semibold">Pratinjau WA</span> sebelum kirim untuk memastikan format pesan sudah sesuai.
          </p>
        </div>
      </div>
    </Group>
  );
}
