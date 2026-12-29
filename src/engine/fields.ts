/** Kolom laporan sebagaimana diatur admin di Format & Parser; dipakai form, server, dan Sheet. */
import type { FieldType, FormatConfig, FormatField } from './fieldCodec';

const FIELD_TYPES: FieldType[] = [
  'text', 'number', 'multiline', 'date', 'time', 'datetime', 'location', 'photo', 'file', 'select', 'radio', 'checklist', 'table',
];

export function effectiveFieldType(field?: FormatField | null): FieldType {
  return FIELD_TYPES.includes(field?.type as FieldType) ? field!.type as FieldType : 'text';
}

/**
 * Daftar kolom persis seperti yang disimpan admin. Subkategori yang formatnya
 * belum diatur menghasilkan daftar kosong, bukan kolom karangan.
 */
export function configuredFields(format?: { fields?: FormatConfig['fields'] } | null): FormatField[] {
  const seen = new Set<string>();
  return (Array.isArray(format?.fields) ? format.fields : [])
    .filter(field => {
      const key = String(field?.key || '');
      return key && !seen.has(key) && Boolean(seen.add(key));
    })
    .map(field => ({ ...field, key: String(field.key), label: String(field.label || field.key), type: effectiveFieldType(field) }));
}

export function visibleFormFields(fields: FormatField[]): FormatField[] {
  return fields.filter(field => !['photo', 'file'].includes(effectiveFieldType(field)));
}

export function fieldPlaceholder(field: FormatField): string {
  if (field.placeholder?.trim()) return field.placeholder.trim();
  const label = field.label.toLowerCase();
  switch (effectiveFieldType(field)) {
    case 'multiline':
      return `Tulis ${label} secara lengkap…`;
    case 'number':
      return '0';
    case 'date':
      return 'Pilih tanggal';
    case 'time':
      return 'Pilih jam';
    case 'datetime':
      return 'Pilih tanggal & jam';
    case 'location':
      return 'Tulis alamat atau pilih titik di peta…';
    case 'select':
      return 'Pilih salah satu…';
    default:
      return `Isi ${label}…`;
  }
}

export function fieldOptions(field: FormatField): string[] {
  const raw: unknown = field.options;
  const list = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(/\r?\n|;/) : [];
  return list.map(option => String(option ?? '').trim()).filter(Boolean);
}
