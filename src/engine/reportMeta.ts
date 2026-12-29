/** Bentuk baku hasil parser serta penamaan tanggal, folder, dan berkas laporan. */

export interface ParsedReport {
  nomorSpt: string; lokasi: string; hari: string; tanggal: string;
  identitas: string; pelapor: string; pemilik: string; objek: string; penghuni: string;
  latitude: string; longitude: string; googleMaps: string;
  korban: string; penyebab: string; kronologi: string; tindakan: string;
  kerugian: string; hartaTerselamatkan: string; luasArea: string;
  jarakTempuh: string; estimasiPerjalanan: string; waktuLaporan: string;
  waktuBerangkat: string; waktuTiba: string; waktuMulai: string;
  waktuSelesai: string; waktuKembali: string; armada: string;
  personil: string; danru: string; namaDanru: string; yangMelaporkan: string; jumlahArmada: string; kendala: string;
  rincianKegiatan: string; keterangan: string; missing: string[];
}

export const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

/** Tanggal kalender yang sah; menolak misalnya 31 Februari. */
export function validDate(year: number, month: number, day: number): Date | null {
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

/** Menerima ISO, "Sabtu, 26 September 2026", "31Oktober 2026", dan "26/09/2026". */
export function parseIndonesianDate(value: string): Date | null {
  const raw = String(value || '').trim();
  const iso = /(\d{4})-(\d{2})-(\d{2})/.exec(raw);
  if (iso) return validDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const long = /(\d{1,2})[\s,.-]*([a-z]{3,})[\s,.-]*(\d{4})/i.exec(raw);
  if (long) {
    const name = long[2].toLowerCase();
    const month = MONTH_NAMES.findIndex(m => m.toLowerCase().startsWith(name.slice(0, 3)))
      + (/^(agt|ags)/.test(name) ? 9 : /^(nop)/.test(name) ? 12 : 1);
    if (month > 0) return validDate(Number(long[3]), month, Number(long[1]));
  }
  const short = /(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/.exec(raw);
  return short ? validDate(Number(short[3]), Number(short[2]), Number(short[1])) : null;
}

export const formatMonthFolder = (date: Date) => `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
export const formatDateFolder = (date: Date) => `${date.getDate()} ${formatMonthFolder(date)}`;

const EXTENSIONS: Record<string, string> = { 'image/png': '.png', 'image/gif': '.gif', 'image/webp': '.webp' };

/** Nama berkas foto di Drive, mis. "[KAMERA]_26 September 2026_Suyatno_1_a1b2c3d4.jpg". */
export function buildPhotoFileName(options: { source: string; date: Date; person?: string; index: number; mime: string; digest: string }): string {
  const person = String(options.person || '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 20);
  return [
    options.source === 'camera' ? '[KAMERA]' : '[GALERI]', formatDateFolder(options.date), person, options.index, options.digest,
  ].filter(Boolean).join('_') + (EXTENSIONS[options.mime] || '.jpg');
}
