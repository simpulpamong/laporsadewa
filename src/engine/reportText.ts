/** Perakit teks laporan dan pesan WhatsApp dari nilai kolom. */
import { fieldByLabel } from './answers';
import { formatFieldValue, type FormatConfig, type FormatField } from './fieldCodec';

const TOKEN_RE = /\{\{\s*([\w.-]+)\s*\}\}|\{\s*([\w.-]+)\s*\}/g;

/** Isi token `{key}` atau `{{key}}`. Token yang tidak dikenal dibiarkan agar kelalaian mudah terlihat. */
export function renderTemplate(template: string | undefined, values: Record<string, unknown>, meta: Record<string, unknown> = {}): string {
  const flat: Record<string, unknown> = { ...meta, ...values };
  return String(template || '').replace(TOKEN_RE, (match, double?: string, single?: string) => {
    const key = String(double || single);
    if (!Object.prototype.hasOwnProperty.call(flat, key)) return match;
    const raw = flat[key];
    return Array.isArray(raw) ? raw.filter(Boolean).join(', ') : String(raw ?? '');
  }).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

const BLANK_BULLET = /^\s*(?:[-•]|\d+[.)])\s*$/;
const BRACKETS = /^\s*\([^()]*\)\s*$/;

/**
 * Isi template lama yang hanya berisi label (`- Lokasi :`) tanpa token `{lokasi}`.
 * Isian yang labelnya tidak ada di template ditambahkan setelah label terakhir,
 * sehingga tidak ada jawaban yang hilang dari teks laporan.
 */
function fillLabels(template: string, fields: FormatField[], formatted: Record<string, string>): string {
  const used = new Set<string>();
  const match = (label: string) => fieldByLabel(fields, label);
  const valueOf = (label: string): string => {
    const whole = match(label);
    const parts = label.includes('/') ? label.split('/').map(match) : [];
    const hits = [...new Set([...parts, whole])].filter((f): f is FormatField => Boolean(f));
    hits.forEach(f => used.add(f.key));
    const values = hits.map(f => formatted[f.key]).filter(Boolean);
    // "Rabu" tidak diulang bila tanggalnya sudah "Rabu, 30 Desember 2026".
    return values.filter((value, i) => !values.some((other, j) => j !== i && other.includes(value) && (other !== value || j < i))).join(', ');
  };

  const lines = template.split('\n');
  let last = -1;
  for (let i = 0; i < lines.length; i += 1) {
    const label = /^(\s*(?:[-•]|\d+[.)])?\s*)(\*?)([^:*]+?)\s*:\s*(\*?)\s*$/.exec(lines[i]);
    if (!label) continue;
    const list = BLANK_BULLET.test(lines[i + 1] ?? '');
    // Judul seperti "*Hari Pelaksanaan dan Lokasi Kegiatan :*" hanya diisi bila disediakan tempatnya.
    if (label[2] && !list) continue;
    if (!list && (lines[i + 1] ?? '').trim() && /^\s*\d+[.)]\s*\S/.test(lines[i + 1])) continue;
    if (!match(label[3]) && !label[3].split('/').some(match)) continue;
    const value = valueOf(label[3]);
    if (list) { lines[i + 1] = `${lines[i + 1].trimEnd()} ${value}`; last = i + 1; } else { lines[i] = `${lines[i].trimEnd()} ${value}`; last = i; }
  }
  // Label kolom tanpa titik dua yang diikuti baris "(…)" adalah tempat nama, mis. tanda tangan.
  for (let i = 0; i < lines.length; i += 1) {
    const field = match(lines[i]);
    const at = field && !used.has(field.key) && formatted[field.key] ? lines.findIndex((line, n) => n > i && line.trim()) : -1;
    if (field && at > 0 && BRACKETS.test(lines[at])) { lines[at] = `(${formatted[field.key]})`; used.add(field.key); }
  }
  const rest = fields.filter(f => formatted[f.key] && !used.has(f.key)).map(f => `- ${f.label || f.key} : ${formatted[f.key]}`);
  if (rest.length) lines.splice(last < 0 ? lines.length : last + 1, 0, ...rest);
  return lines.join('\n');
}

/** Teks laporan: pembuka, isi (template atau daftar kolom), penutup. */
export function buildReportText(
  fields: FormatField[],
  values: Record<string, unknown>,
  format: Partial<FormatConfig> | null | undefined,
  meta?: Record<string, unknown>,
): string {
  const formatted = Object.fromEntries(fields.map(field => [field.key, formatFieldValue(field, values[field.key])]));
  const template = String(format?.whatsappTemplate || format?.template || '');
  const hasToken = [...template.matchAll(TOKEN_RE)].length > 0;
  const body = renderTemplate(hasToken || !template.trim() ? template : fillLabels(template, fields, formatted), formatted, meta)
    || fields.filter(field => formatted[field.key])
      .map(field => `*${field.label}:*${field.type === 'table' ? '\n' : ' '}${formatted[field.key]}`).join('\n');
  return [renderTemplate(format?.whatsappHeader, formatted, meta), body, renderTemplate(format?.whatsappFooter, formatted, meta)]
    .filter(Boolean).join('\n\n');
}
