import type { IconName } from '@/components/ui/Icon';
import {
  extractFieldsFromTemplate,
  type DynamicFormatConfig,
  type DynamicFormatField,
} from '@/lib/parser/dynamic/parse';

type FieldType = NonNullable<DynamicFormatField['type']>;

interface FieldTypeMeta {
  type: FieldType;
  icon: IconName;
  label: string;
  hint: string;
}

const FIELD_TYPE_META: Record<FieldType, FieldTypeMeta> = {
  text: { type: 'text', icon: 'type', label: 'Teks singkat', hint: 'Jawaban singkat satu baris' },
  number: { type: 'number', icon: 'hash', label: 'Angka', hint: 'Isi dengan angka' },
  multiline: { type: 'multiline', icon: 'alignLeft', label: 'Paragraf', hint: 'Uraian panjang' },
  date: { type: 'date', icon: 'calendar', label: 'Tanggal', hint: 'Pilih tanggal' },
  time: { type: 'time', icon: 'clock', label: 'Waktu', hint: 'Pilih jam WIB' },
  datetime: { type: 'datetime', icon: 'calendarClock', label: 'Tanggal & waktu', hint: 'Pilih tanggal dan jam' },
  location: { type: 'location', icon: 'mapPin', label: 'Lokasi', hint: 'Alamat atau titik peta' },
  photo: { type: 'photo', icon: 'camera', label: 'Foto', hint: 'Dokumentasi foto' },
  file: { type: 'file', icon: 'paperclip', label: 'Berkas', hint: 'Lampiran berkas' },
  select: { type: 'select', icon: 'list', label: 'Pilihan', hint: 'Pilih satu opsi' },
  radio: { type: 'radio', icon: 'circleDot', label: 'Pilihan tunggal', hint: 'Pilih satu jawaban' },
  checklist: { type: 'checklist', icon: 'listChecks', label: 'Daftar centang', hint: 'Boleh pilih lebih dari satu' },
};


function normalizeFieldType(value?: string): FieldType {
  const key = String(value || 'text').toLowerCase().trim();
  if (key === 'textarea' || key === 'paragraph' || key === 'longtext') return 'multiline';
  if (key === 'tel' || key === 'email' || key === 'string') return 'text';
  if (key === 'integer' || key === 'decimal' || key === 'numeric') return 'number';
  if (key === 'dropdown' || key === 'dropdownlist' || key === 'choice') return 'select';
  if (key === 'checkbox' || key === 'checkboxes' || key === 'multi') return 'checklist';
  if (key === 'map' || key === 'address' || key === 'coordinate') return 'location';
  if (key === 'date_time' || key === 'datetime-local') return 'datetime';
  if (key in FIELD_TYPE_META) return key as FieldType;
  return 'text';
}


/**
 * Alias tambahan mengikuti perilaku admin InputLaporan. Tujuannya agar teks
 * laporan lama atau salinan WhatsApp tetap terbaca menjadi kolom yang tepat.
 */
function enrichAliases(field: DynamicFormatField): DynamicFormatField {
  const base = [field.label, ...(field.aliases || [])].filter(Boolean);
  const k = normKey(`${field.key} ${field.label}`);
  const extra: string[] = [];
  const add = (...items: string[]) => {
    for (const item of items) {
      if (item && !base.some(existing => normKey(existing) === normKey(item))) extra.push(item);
    }
  };
  if (/hari|tanggal|tgl/.test(k)) add('HARI DAN TANGGAL', 'HARI, TANGGAL', 'Tanggal', 'Tgl', 'Hari Pelaksanaan');
  if (/laporan masuk|waktu masuk/.test(k)) add('Laporan masuk', 'LAPORAN MASUK');
  if (/berangkat/.test(k)) add('Waktu berangkat', 'WAKTU BERANGKAT');
  if (/tiba/.test(k) && !/kembali/.test(k)) add('Tiba dilokasi', 'TIBA DILOKASI', 'TIBA DI LOKASI');
  if (/mulai/.test(k)) add('Mulai Kegiatan', 'MULAI KEGIATAN');
  if (/selesai/.test(k) && !/kembali/.test(k)) add('Selesai Kegiatan', 'SELESAI KEGIATAN');
  if (/kembali|mako/.test(k)) add('Kembali ke Mako', 'KEMBALI KE MAKO', 'TIBA KEMBALI DI MAKO');
  if (/lokasi|alamat|tempat/.test(k)) add('LOKASI', 'Lokasi', 'Alamat');
  if (/gps|koordinat|lintang|bujur/.test(k)) add('GPS', 'Koordinat');
  if (/personil|petugas/.test(k)) add('PERSONIL YANG TERLIBAT', 'Personil', 'Petugas');
  if (/kronolog/.test(k)) add('Kronologi', 'KRONOLOGI');
  if (/pelapor|pemohon|pemberi informasi|yang melaporkan/.test(k)) add('PELAPOR', 'PEMOHON', 'Yang melaporkan');
  return {
    ...field,
    type: normalizeFieldType(field.type),
    aliases: Array.from(new Set([...base, ...extra])),
  };
}

const ESSENTIAL_FIELDS: DynamicFormatField[] = [
  { key: 'tanggal', label: 'Hari/Tanggal', required: true, aliases: ['hari dan tanggal', 'hari,tanggal'], type: 'date' },
  { key: 'lokasi', label: 'Lokasi', required: true, aliases: ['alamat', 'tempat kejadian'], type: 'location' },
  { key: 'personil', label: 'Personil', required: false, aliases: ['petugas', 'regu', 'personil yang terlibat'], type: 'multiline' },
  { key: 'pelapor', label: 'Pelapor/Yang Melaporkan', required: false, aliases: ['pelapor', 'pemohon', 'pemberi informasi'] },
];

function uniqueFields(fields: DynamicFormatField[], by: 'label' | 'key'): DynamicFormatField[] {
  const seen = new Set<string>();
  return fields.filter(field => {
    const token = normKey(by === 'label' ? (field.label || field.key) : (field.key || field.label));
    if (!token || seen.has(token)) return false;
    seen.add(token);
    return true;
  }).slice(0, 60);
}

/**
 * Susun daftar kolom efektif. Bila admin sudah mengatur `format.fields`, daftar
 * itu dipakai persis (tanpa menambah kolom karangan). Fallback template hanya
 * berlaku saat admin belum mengisi fields sama sekali.
 */
export function buildEffectiveFields(
  template: string,
  format?: DynamicFormatConfig | null,
  scope?: string,
): DynamicFormatField[] {
  const fromFormat = Array.isArray(format?.fields)
    ? format!.fields
        .filter((field): field is DynamicFormatField => Boolean(field && (field.key || field.label)))
        .map((field, index) => enrichAliases({
          ...field,
          key: String(field.key || `field_${index + 1}`),
          label: String(field.label || field.key || `Kolom ${index + 1}`),
        }))
    : [];

  if (fromFormat.length > 0) {
    return uniqueFields(fromFormat, 'key');
  }

  const fromTemplate = template
    ? extractFieldsFromTemplate(template).map(field => enrichAliases(field))
    : [];
  let fields = fromTemplate;

  if (!fromFormat.length && fromTemplate.length >= 4) {
    return uniqueFields(fields, 'label');
  }

  const essentials = ESSENTIAL_FIELDS.map(field => enrichAliases({
    ...field,
    required: field.key === 'personil' ? (scope === 'kebakaran' || scope === 'odnk') : field.required,
  }));

  for (const essential of essentials) {
    const exists = fields.some(field =>
      normKey(`${field.key} ${field.label}`) === normKey(`${essential.key} ${essential.label}`) ||
      normKey(field.label) === normKey(essential.label),
    );
    if (!exists) fields = [...fields, essential];
  }

  return uniqueFields(fields, 'label');
}

function fieldTypeOf(field?: DynamicFormatField | null): FieldType {
  return normalizeFieldType(field?.type);
}

/** Normalisasi nama kolom/label untuk pencocokan yang tahan tanda baca & huruf besar. */
function normKey(value: unknown): string {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function visibleFormFields(fields: DynamicFormatField[]): DynamicFormatField[] {
  return fields.filter(field => !['photo', 'file'].includes(fieldTypeOf(field)));
}

export function findLocationField(fields: DynamicFormatField[]): DynamicFormatField | null {
  return fields.find(field => fieldTypeOf(field) === 'location') ||
    fields.find(field => /lokasi|alamat|tempat/i.test(`${field.key} ${field.label}`)) ||
    null;
}

export function fieldPlaceholder(field: DynamicFormatField): string {
  if (field.placeholder?.trim()) return field.placeholder.trim();
  const type = fieldTypeOf(field);
  const label = field.label.toLowerCase();
  switch (type) {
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


export function fieldOptions(field: DynamicFormatField): string[] {
  const raw = field.options;
  if (Array.isArray(raw)) {
    return raw.map(option => String(option ?? '').trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    return String(raw)
      .split(/\r?\n|;/)
      .map(option => option.trim())
      .filter(Boolean);
  }
  return [];
}

/** Kolom dengan opsi tetapi tipe belum sesuai (data admin lama) tetap tampil sebagai pilihan. */
export function effectiveFieldType(field: DynamicFormatField): FieldType {
  const type = fieldTypeOf(field);
  if (type === 'text' && fieldOptions(field).length >= 2 && /pilih|status|jenis|kategori/i.test(`${field.key} ${field.label}`)) {
    return 'select';
  }
  return type;
}
