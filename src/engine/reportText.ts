/** Perakit teks laporan dan pesan WhatsApp dari nilai kolom. */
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

/** Teks laporan: pembuka, isi (template atau daftar kolom), penutup. */
export function buildReportText(
  fields: FormatField[],
  values: Record<string, unknown>,
  format: Partial<FormatConfig> | null | undefined,
  meta?: Record<string, unknown>,
): string {
  const formatted = Object.fromEntries(fields.map(field => [field.key, formatFieldValue(field, values[field.key])]));
  const body = renderTemplate(format?.whatsappTemplate || format?.template, formatted, meta)
    || fields.filter(field => formatted[field.key])
      .map(field => `*${field.label}:*${field.type === 'table' ? '\n' : ' '}${formatted[field.key]}`).join('\n');
  return [renderTemplate(format?.whatsappHeader, formatted, meta), body, renderTemplate(format?.whatsappFooter, formatted, meta)]
    .filter(Boolean).join('\n\n');
}
