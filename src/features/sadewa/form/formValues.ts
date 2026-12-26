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
  return String(value).padStart(2, '0');
}

function todayIso(date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function nowHm(date = new Date()): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** Nilai awal kolom: tanggal/jam langsung terisi agar pengguna tak perlu mengetik ulang. */
function emptyValue(field: DynamicFormatField): FieldValue {
  const type = effectiveFieldType(field);
  if (type === 'checklist') return [];
  if (type === 'date') return todayIso();
  if (type === 'time') return nowHm();
  if (type === 'datetime') return `${todayIso()}T${nowHm()}`;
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

export function normalizeFieldValue(field: DynamicFormatField, raw: unknown): FieldValue {
  const type = effectiveFieldType(field);
  if (type === 'checklist') {
    if (Array.isArray(raw)) return raw.map(item => String(item ?? '').trim()).filter(Boolean);
    return String(raw ?? '')
      .split(/\s*,\s*|\s*;\s*/)
      .map(item => item.trim())
      .filter(Boolean);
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
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T${nowHm()}`;
    return '';
  }
  return String(raw ?? '');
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
  if (!String(text || '').trim()) return next;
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

