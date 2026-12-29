/**
 * Membaca isian laporan sesuai kolom yang diatur admin.
 *
 * Tidak ada nama kolom yang dikenal di sini. Data umum untuk daftar Rekap, peta,
 * dan nama folder Drive diambil dari peran kolom (`role`) yang dipilih admin.
 */
import { formatFieldValue, type FieldRole, type FormatField } from './fieldCodec';

/** Tipe kolom yang dengan sendirinya memegang peran bila admin tidak memilih kolom lain. */
const ROLE_TYPES: Record<FieldRole, string[]> = { lokasi: ['location'], tanggal: ['date', 'datetime'], pelapor: [] };

export function roleField(fields: FormatField[], role: FieldRole): FormatField | null {
  return fields.find(f => f.role === role) ?? fields.find(f => !f.role && ROLE_TYPES[role].includes(f.type || 'text')) ?? null;
}

export function summarize(fields: FormatField[], values: Record<string, string>): Record<FieldRole, string> {
  const of = (role: FieldRole) => values[roleField(fields, role)?.key ?? ''] || '';
  return { lokasi: of('lokasi'), tanggal: of('tanggal'), pelapor: of('pelapor') };
}

export const words = (text: unknown) => String(text ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Kolom yang label, key, atau aliasnya sama dengan `label`. Label dan key didahulukan. */
export function fieldByLabel(fields: FormatField[], label: string): FormatField | undefined {
  const wanted = words(label);
  if (!wanted) return undefined;
  return fields.find(f => words(f.label) === wanted || words(f.key) === wanted)
    ?? fields.find(f => (f.aliases || []).some(alias => words(alias) === wanted));
}

/** Rapikan isian dari form. Isian adalah sumber kebenaran; tidak pernah dilengkapi dari teks. */
export function readAnswers(fields: FormatField[], source: Record<string, unknown>) {
  const values: Record<string, string> = {};
  for (const [key, value] of Object.entries(source)) {
    values[key] = formatFieldValue(fields.find(f => f.key === key) || { key }, value).slice(0, 20_000);
  }
  for (const field of fields) values[field.key] ??= '';
  const missing = fields.filter(f => f.required && !['photo', 'file'].includes(f.type || 'text') && !values[f.key]);
  return { values, missing, empty: !fields.some(f => values[f.key]) };
}

/**
 * Baca baris `Label : isi` untuk draft dan klien lama yang hanya menyimpan teks.
 * Baris yang labelnya bukan kolom admin diabaikan.
 */
export function answersFromText(fields: FormatField[], text: string): Record<string, string> {
  const found: Record<string, string> = {};
  let open: FormatField | undefined;
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.replace(/[*~`]/g, '').replace(/^\s*[-•]\s+/, '').trim();
    const at = line.indexOf(':');
    const field = at > 0 ? fieldByLabel(fields, line.slice(0, at)) : undefined;
    if (field) {
      open = field;
      found[field.key] ||= line.slice(at + 1).trim();
    } else if (open && line && (open.type === 'multiline' || open.type === 'table')) {
      found[open.key] = [found[open.key], line].filter(Boolean).join('\n');
    } else open = undefined;
  }
  return Object.fromEntries(Object.entries(found).filter(([, value]) => value));
}
