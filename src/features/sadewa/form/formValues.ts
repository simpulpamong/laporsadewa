import {
  buildDynamicText,
  formatFieldValue,
  parseDynamic,
  type DynamicFormatConfig,
  type DynamicFormatField,
} from '@/lib/parser/dynamic/parse';

export type FieldValue = string | string[];
export type FieldValues = Record<string, FieldValue>;

interface ParsedGps {
  lat: number;
  lng: number;
}

function effectiveFieldType(field: DynamicFormatField): string {
  return String(field.type || 'text').trim().toLowerCase() || 'text';
}

function fieldOptions(field: DynamicFormatField): string[] {
  return Array.isArray(field.options) ? field.options.map((v) => String(v).trim()).filter(Boolean) : [];
}

function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

/** Nilai awal kolom: kosong saat form dibuka; isi berasal dari input/draft/server. */
function emptyValue(field: DynamicFormatField): FieldValue {
  const type = effectiveFieldType(field);
  if (type === 'checklist') return [];
  return '';
}

export function createInitialValues(fields: DynamicFormatField[]): FieldValues {
  const values: FieldValues = {};
  for (const field of fields) values[field.key] = emptyValue(field);
  return values;
}

export function isFilledValue(value: FieldValue | undefined): boolean {
  if (Array.isArray(value)) return value.some(item => String(item).trim().length > 0);
  return String(value ?? '').trim().length > 0;
}

export function valueAsText(value: FieldValue | undefined): string {
  if (Array.isArray(value)) return value.join(', ');
  return String(value ?? '');
}

function looksLikeTemplateGarbage(field: DynamicFormatField, value: string): boolean {
  const v = String(value || '').trim();
  if (!v) return false;
  if (/\{\{?\s*[\w.-]+\s*\}?\}/.test(v)) return true; // unresolved template token
  if (/^(?:tanggal|lokasi|hari|waktu|jam|personil|keterangan|yang melaporkan|rincian kegiatan|objek\/?reklame|tembusan)\s*[:：-]*$/i.test(v)) return true;
  const label = String(field.label || '').trim().toLowerCase();
  if (label && v.toLowerCase() === label) return true;
  if (label && v.toLowerCase() === `${label} :`) return true;
  if (/demikian laporan|nama\/jabatan|isi .*secara lengkap|tulis .*lengkap|kegiatan berlangsung lancar|untuk menjadikan periksa|tembusan\s*:|dir pol pp|kasatpol pp prov/i.test(v)) return true;
  // value that is only punctuation/labels remnants
  if (/^[\s:;,.()/-]+$/.test(v)) return true;
  // value that still contains another field-like label prefix (template fragment)
  if (/^(?:lokasi|rincian kegiatan|hari|tanggal|jam|waktu|personil|yang melaporkan|tembusan)\s*[:：]/i.test(v) && v.length < 140) return true;
  return false;
}

export function normalizeFieldValue(field: DynamicFormatField, raw: unknown): FieldValue {
  const type = effectiveFieldType(field);
  if (type === 'checklist') {
    const items = (Array.isArray(raw) ? raw : String(raw ?? '').split(/\s*,\s*|\s*;\s*/))
      .map(item => String(item ?? '').trim())
      .filter(Boolean)
      .filter(item => !looksLikeTemplateGarbage(field, item));
    return items;
  }
  if (type === 'date') {
    const value = String(raw ?? '').trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
  }
  if (type === 'time') {
    const value = String(raw ?? '').trim().replace('.', ':');
    const match = /^(\d{1,2}):(\d{2})/.exec(value);
    if (!match) return '';
    const hour = Math.min(23, Math.max(0, Number(match[1])));
    const minute = Math.min(59, Math.max(0, Number(match[2])));
    return `${pad2(hour)}:${pad2(minute)}`;
  }
  if (type === 'datetime') {
    const value = String(raw ?? '').trim();
    const match = /^(\d{4}-\d{2}-\d{2})[T ](\d{1,2})[:.](\d{2})/.exec(value);
    if (match) {
      const hour = Math.min(23, Math.max(0, Number(match[2])));
      return `${match[1]}T${pad2(hour)}:${match[3]}`;
    }
    return '';
  }
  const value = String(raw ?? '');
  return looksLikeTemplateGarbage(field, value) ? '' : value;
}

/** Pisahkan nilai datetime lokal menjadi pasangan tanggal & jam untuk picker. */
export function splitDateTime(value: FieldValue | undefined): { date: string; time: string } {
  const raw = valueAsText(value).trim();
  const match = /^(\d{4}-\d{2}-\d{2})[T ](\d{1,2}[:.]\d{2})/.exec(raw);
  const date = match ? match[1] : (/^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : '');
  let time = match ? match[2].replace('.', ':') : (/^\d{1,2}[:.]\d{2}/.test(raw) ? raw.slice(0, 5).replace('.', ':') : '');
  if (time) {
    const [h, m] = time.split(':');
    time = `${pad2(Number(h))}:${(m || '00').slice(0, 2)}`;
  }
  return { date, time };
}

export function joinDateTime(date: string, time: string): string {
  if (date && time) return `${date}T${time}`;
  return date || time || '';
}

/** Ambil koordinat dari nilai kolom lokasi, mis. "-7.869500, 111.462000". */
export function extractCoords(text: string): ParsedGps | null {
  const match = /(-?\d{1,2}(?:[.,]\d+)?)\s*[,;]\s*(-?\d{1,3}(?:[.,]\d+)?)/.exec(String(text || ''));
  if (!match) return null;
  const lat = Number(match[1].replace(',', '.'));
  const lng = Number(match[2].replace(',', '.'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}


/** Parse teks laporan lama/draft menjadi nilai kolom tanpa menimpa nilai yang sudah ada. */
export function mergeParsedText(
  fields: DynamicFormatField[],
  format: DynamicFormatConfig,
  text: string,
  base: FieldValues,
): FieldValues {
  const next: FieldValues = { ...base };
  const source = String(text || '').trim();
  if (!source) return next;
  // Jangan parse template WA mentah (placeholder {key}) sebagai isi laporan.
  const unresolved = source.match(/\{\{?\s*[\w.-]+\s*\}?\}/g) || [];
  if (unresolved.length > 0) return next;
  try {
    const parsed = parseDynamic(text, format);
    for (const field of fields) {
      const raw = (parsed.values as Record<string, unknown> | undefined)?.[field.key];
      const value = normalizeFieldValue(field, raw);
      if (isFilledValue(value)) next[field.key] = value;
    }
  } catch {
    /* Teks belum tentu mengikuti format; biarkan nilai awal. */
  }
  return next;
}

export function serializeDynamicValues(fields: DynamicFormatField[], values: FieldValues): Record<string, string> {
  const dynamicValues: Record<string, string> = {};
  for (const field of fields) {
    dynamicValues[field.key] = formatFieldValue(field, values[field.key]);
  }
  return dynamicValues;
}

export function buildFormText(
  fields: DynamicFormatField[],
  values: FieldValues,
  template: string,
  format?: DynamicFormatConfig | null,
  meta?: Record<string, unknown>,
): string {
  const waTemplate = String(format?.whatsappTemplate || template || '').trim();
  return buildDynamicText(
    fields,
    values,
    template,
    format?.whatsappHeader,
    format?.whatsappFooter,
    meta,
    waTemplate || undefined,
  );
}

export interface ValidationIssue {
  key: string;
  label: string;
  message: string;
  severity: 'required' | 'format';
}

/**
 * Validasi ringan level klien. Format teks tetap menjadi sumber akhir di server,
 * tetapi pengguna mendapat umpan balik instan sebelum mengunggah foto.
 */
function validateFieldValue(field: DynamicFormatField, value: FieldValue | undefined): ValidationIssue | null {
  const label = field.label || field.key;
  const type = effectiveFieldType(field);
  const filled = isFilledValue(value);
  if (field.required && !filled) {
    return { key: field.key, label, message: `${label} wajib diisi.`, severity: 'required' };
  }
  if (!filled) return null;

  const text = valueAsText(value).trim();
  if (type === 'number') {
    const normalized = text.replace(/\s/g, '').replace(',', '.');
    if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
      return { key: field.key, label, message: `${label} harus berupa angka.`, severity: 'format' };
    }
  }
  if (type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return { key: field.key, label, message: `${label} belum memilih tanggal yang valid.`, severity: 'format' };
  }
  if (type === 'time' && !/^\d{2}:\d{2}$/.test(text)) {
    return { key: field.key, label, message: `${label} belum memilih jam yang valid.`, severity: 'format' };
  }
  if (type === 'datetime') {
    const { date, time } = splitDateTime(value);
    if (!date || !time) {
      return { key: field.key, label, message: `${label} memerlukan tanggal dan jam.`, severity: 'format' };
    }
  }
  if (type === 'select' || type === 'radio') {
    const options = fieldOptions(field);
    if (options.length > 0 && !options.includes(text)) {
      return { key: field.key, label, message: `${label} berisi pilihan yang tidak tersedia.`, severity: 'format' };
    }
  }
  if (type === 'checklist') {
    const options = fieldOptions(field);
    if (options.length > 0 && Array.isArray(value)) {
      const invalid = value.find(item => !options.includes(item));
      if (invalid) {
        return { key: field.key, label, message: `${label} berisi pilihan yang tidak tersedia.`, severity: 'format' };
      }
    }
  }
  return null;
}

export function validateFormValues(fields: DynamicFormatField[], values: FieldValues): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const field of fields) {
    const issue = validateFieldValue(field, values[field.key]);
    if (issue) issues.push(issue);
  }
  return issues;
}

/** Bersihkan teks laporan dari spasi/tanda baca berlebih hanya untuk pratinjau. */
/** Ringkasan singkat nilai kolom untuk panel review. */
export function summarizeValue(field: DynamicFormatField, value: FieldValue | undefined): string {
  const type = effectiveFieldType(field);
  const formatted = formatFieldValue(field, value);
  if (!formatted) return 'Belum diisi';
  if (type === 'checklist') return formatted;
  if (type === 'location') {
    const coords = extractCoords(formatted);
    return coords ? formatted : formatted;
  }
  return formatted;
}

