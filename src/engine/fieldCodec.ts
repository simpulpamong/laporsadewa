/**
 * Codec kolom laporan: satu-satunya tempat yang tahu cara mengubah nilai
 * kontrol form (ISO, HH:mm, array) menjadi teks laporan, dan sebaliknya.
 * Dipakai klien dan server di SADEWA maupun SADEWA Admin.
 */

import { DAY_NAMES, MONTH_NAMES, parseIndonesianDate, validDate } from './reportMeta';

export type FieldType =
  | 'text' | 'number' | 'date' | 'time' | 'datetime'
  | 'multiline' | 'location' | 'photo' | 'file'
  | 'select' | 'radio' | 'checklist' | 'table';

/**
 * Peran kolom dalam data umum laporan (daftar Rekap, peta, folder Drive).
 * Dipilih admin per kolom; nama dan label kolomnya bebas.
 */
export type FieldRole = 'lokasi' | 'tanggal' | 'pelapor';

export interface FormatField {
  key: string;
  label: string;
  aliases?: string[];
  required?: boolean;
  type?: FieldType;
  role?: FieldRole;
  placeholder?: string;
  /** Pilihan untuk select/radio/checklist; nama kolom untuk tipe table. */
  options?: string[];
  helper?: string;
}

/** Format laporan subkategori yang dikelola di Format & Parser. */
export interface FormatConfig {
  template?: string;
  fields: FormatField[];
  whatsappTemplate?: string;
  whatsappHeader?: string;
  whatsappFooter?: string;
  version?: number;
}

type CodecField = Pick<FormatField, 'key'> & { type?: string; options?: string[] };

const pad2 = (n: number) => String(n).padStart(2, '0');

/* ── Tanggal & jam ─────────────────────────────────────────────── */

/** "2026-03-03" menjadi "Selasa, 3 Maret 2026"; teks lain dikembalikan apa adanya. */
export function formatIsoDateId(value: string): string {
  const raw = String(value || '').trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  const date = iso ? validDate(Number(iso[1]), Number(iso[2]), Number(iso[3])) : null;
  return date ? `${DAY_NAMES[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}` : raw;
}

function formatTimeToken(value: string): string {
  const raw = String(value || '').trim();
  const m = /^(\d{1,2})[:.](\d{2})(?:[:.]\d{2})?(?:\s*WIB)?$/i.exec(raw);
  return m ? `${pad2(Number(m[1]))}.${m[2]} WIB` : raw;
}

/** Kebalikan `formatIsoDateId`. */
function toIsoDate(value: string): string {
  const date = parseIndonesianDate(value);
  return date ? `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}` : '';
}

function toIsoTime(value: string): string {
  const m = /(?:^|\D)(\d{1,2})[:.](\d{2})(?!\d)/.exec(String(value || ''));
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return '';
  return `${pad2(Number(m[1]))}:${m[2]}`;
}

/* ── Checklist ─────────────────────────────────────────────────── */

/**
 * Pecah teks checklist menjadi item. Opsi dicocokkan lebih dulu (terpanjang
 * menang) sehingga opsi yang mengandung koma, mis. "Helm, rompi", tetap utuh.
 */
export function splitChoices(value: unknown, options: string[] = []): string[] {
  if (Array.isArray(value)) return value.map(v => String(v ?? '').trim()).filter(Boolean);
  const raw = String(value ?? '').trim();
  if (raw.startsWith('[')) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return splitChoices(parsed);
    } catch { /* bukan JSON: proses sebagai teks biasa */ }
  }
  const known = options.map(o => String(o).trim()).filter(Boolean).sort((a, b) => b.length - a.length);
  const items: string[] = [];
  let rest = raw;
  while ((rest = rest.replace(/^[\s,;]+/, ''))) {
    const lower = rest.toLowerCase();
    const hit = known.find(o => lower.startsWith(o.toLowerCase()) && /^\s*(?:[,;\n]|$)/.test(rest.slice(o.length)));
    const token = hit ?? rest.split(/[,;\n]/)[0].trim();
    if (token && !items.includes(token)) items.push(token);
    rest = rest.slice(hit ? hit.length : Math.max(1, rest.search(/[,;\n]/) < 0 ? rest.length : rest.search(/[,;\n]/)));
  }
  return items;
}

/* ── Tabel: satu baris per baris teks, sel dipisah " | " ───────── */

export function parseTable(value: unknown, width: number): string[][] {
  return String(Array.isArray(value) ? value.join('\n') : value ?? '')
    .split('\n')
    .filter(line => line.trim())
    .map(line => {
      // Spasi di dalam sel dipertahankan agar mengetik "Ahmad " lalu nama belakang tetap wajar.
      const cells = line.split(/ \| |\|/);
      return Array.from({ length: Math.max(1, width) }, (_, i) => (i === width - 1 ? cells.slice(i).join(' ') : cells[i] || '').replace(/^ +$/, ''));
    });
}

/** Baris kosong tetap disimpan sebagai "|" agar baris yang baru ditambah tidak hilang saat mengetik. */
export function serializeTable(rows: string[][]): string {
  return rows.map(row => row.map(cell => cell.replace(/[|\n]/g, ' ')).join(' | ') || '|').join('\n');
}

/** Rapikan sel dan buang baris tabel yang seluruh selnya kosong. */
function compactTable(value: string): string {
  return value.split('\n')
    .filter(line => line.replace(/[|\s]/g, ''))
    .map(line => line.split('|').map(cell => cell.trim()).join(' | ').trim())
    .join('\n');
}

/* ── API utama ─────────────────────────────────────────────────── */

/** Nilai kontrol menjadi teks laporan yang rapi (WhatsApp, Firestore, Sheet). */
export function formatFieldValue(field: CodecField, raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  if (field.type === 'checklist') return splitChoices(raw, field.options).join(', ');
  if (Array.isArray(raw)) return raw.map(x => String(x ?? '').trim()).filter(Boolean).join(', ');
  const value = String(raw).trim();
  if (!value) return '';
  if (field.type === 'table') return compactTable(value);
  if (field.type === 'date') return formatIsoDateId(value);
  if (field.type === 'time') return formatTimeToken(value);
  if (field.type === 'datetime') {
    const m = /^(\d{4}-\d{2}-\d{2})(?:[T ]+(\d{1,2}[:.]\d{2}).*)?$/.exec(value);
    return m ? [formatIsoDateId(m[1]), m[2] ? formatTimeToken(m[2]) : ''].filter(Boolean).join(' pukul ') : value;
  }
  return value;
}

/** Teks tersimpan menjadi nilai kontrol, dipakai saat edit laporan dan memuat draft. */
export function toControlValue(field: CodecField, stored: unknown): string | string[] {
  if (field.type === 'checklist') return splitChoices(stored, field.options);
  const value = Array.isArray(stored) ? stored.join(', ') : String(stored ?? '').trim();
  if (field.type === 'date') return toIsoDate(value);
  if (field.type === 'time') return toIsoTime(value);
  if (field.type === 'datetime') {
    const date = toIsoDate(value);
    const time = toIsoTime(value.replace(/^\d{4}-\d{2}-\d{2}T?/, ' ').replace(/\d{1,2}[-/.]\d{1,2}[-/.]\d{4}/, ' '));
    return date && time ? `${date}T${time}` : date;
  }
  if (field.type === 'select' || field.type === 'radio') {
    return (field.options || []).find(o => o.toLowerCase() === value.toLowerCase()) || value;
  }
  return value;
}
