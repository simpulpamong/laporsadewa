/** Nilai kontrol form: normalisasi, pemulihan, dan validasi. */
import { formatFieldValue, toControlValue, type FormatConfig, type FormatField } from './fieldCodec';
import { effectiveFieldType, fieldOptions } from './fields';
import { buildReportText } from './reportText';

export type FieldValue = string | string[];
export type FieldValues = Record<string, FieldValue>;

interface ParsedGps {
  lat: number;
  lng: number;
}

function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

/** Nilai awal kolom: kosong saat form dibuka; isi berasal dari input/draft/server. */
function emptyValue(field: FormatField): FieldValue {
  const type = effectiveFieldType(field);
  if (type === 'checklist') return [];
  return '';
}

export function createInitialValues(fields: FormatField[]): FieldValues {
  const values: FieldValues = {};
  for (const field of fields) values[field.key] = emptyValue(field);
  return values;
}

export function isFilledValue(value: FieldValue | undefined): boolean {
  if (Array.isArray(value)) return value.some(item => String(item).trim().length > 0);
  return String(value ?? '').replace(/[|\s]/g, '').length > 0; // "|" = baris tabel yang masih kosong
}

export function valueAsText(value: FieldValue | undefined): string {
  if (Array.isArray(value)) return value.join(', ');
  return String(value ?? '');
}

export function normalizeFieldValue(field: FormatField, raw: unknown): FieldValue {
  return toControlValue({ ...field, type: effectiveFieldType(field), options: fieldOptions(field) }, raw);
}

/** Isi kontrol form dari nilai tersimpan (sesi, draft, atau laporan); kolom lain tetap kosong. */
export function valuesFrom(fields: FormatField[], saved: Record<string, unknown> | null | undefined): FieldValues {
  const next = createInitialValues(fields);
  for (const field of fields) if (saved?.[field.key] != null) next[field.key] = normalizeFieldValue(field, saved[field.key]);
  return next;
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
  // Desimal wajib agar nomor rumah atau RT/RW ("No. 5, 12") tidak terbaca sebagai titik peta.
  const match = /(-?\d{1,2}[.,]\d{3,})\s*[,;]\s*(-?\d{1,3}[.,]\d{3,})/.exec(String(text || ''));
  if (!match) return null;
  const lat = Number(match[1].replace(',', '.'));
  const lng = Number(match[2].replace(',', '.'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}


export function serializeDynamicValues(fields: FormatField[], values: FieldValues): Record<string, string> {
  const dynamicValues: Record<string, string> = {};
  for (const field of fields) {
    dynamicValues[field.key] = formatFieldValue(field, values[field.key]);
  }
  return dynamicValues;
}

export function buildFormText(
  fields: FormatField[],
  values: FieldValues,
  template: string,
  format?: FormatConfig | null,
  meta?: Record<string, unknown>,
): string {
  return buildReportText(fields, values, { ...format, template: template || format?.template }, meta);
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
function validateFieldValue(field: FormatField, value: FieldValue | undefined): ValidationIssue | null {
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

export function validateFormValues(fields: FormatField[], values: FieldValues): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const field of fields) {
    const issue = validateFieldValue(field, values[field.key]);
    if (issue) issues.push(issue);
  }
  return issues;
}

/** Ringkasan singkat nilai kolom untuk panel review. */
export function summarizeValue(field: FormatField, value: FieldValue | undefined): string {
  return formatFieldValue(field, value) || 'Belum diisi';
}
