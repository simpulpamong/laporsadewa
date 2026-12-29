/**
 * Riwayat format laporan.
 *
 * Setiap laporan terikat pada versi format saat dikirim. Versi lama disimpan di
 * `report_formats` ketika admin mengubah format, sehingga laporan lama tetap
 * dibaca, diedit, dan ditulis ke Sheet dengan kolomnya sendiri.
 */
import type { FormatConfig, FormatField } from '../fieldCodec';
import { configuredFields } from '../fields';
import { loadDynamicConfig } from './dynamicConfig';
import { getFirestore } from './firebase';
import type { SheetField } from './reportSheet';

export const FORMATS = 'report_formats';

export interface FormatVersion { version: number; format: FormatConfig; reportSheet: string }
interface FormatSource { name?: string; slug?: string; format?: FormatConfig; config?: { reportSheet?: string } }
interface Archived { version: number; format: FormatConfig; slug: string; reportSheet: string }

export const versionNumber = (format?: { version?: number } | null) => Number(format?.version) || 1;
export const reportSheetOf = (source: FormatSource) => source.config?.reportSheet || String(source.name || '').toUpperCase();

export function formatOf(subcategory: { format?: FormatConfig }): FormatConfig {
  return { ...subcategory.format, fields: configuredFields(subcategory.format) };
}

/** Dokumen arsip untuk format yang sedang berlaku. */
export function archiveEntry(subcategoryId: string, source: FormatSource) {
  const version = versionNumber(source.format);
  return {
    id: `${subcategoryId}_v${version}`,
    data: { subcategoryId, version, slug: source.slug || '', reportSheet: reportSheetOf(source), format: source.format || { template: '', fields: [] }, archivedAt: Date.now() },
  };
}

// Arsip tidak pernah berubah; daftarnya hanya bertambah ketika versi yang berlaku naik.
const archives = new Map<string, Archived[]>();

/** Semua versi format satu subkategori, terbaru lebih dulu. Tetap tersedia setelah subkategorinya dihapus. */
export async function loadVersions(subcategoryId: string): Promise<FormatVersion[]> {
  if (!subcategoryId) return [];
  const db = getFirestore();
  const { subcategories } = await loadDynamicConfig();
  const current = (subcategories.find(s => s.id === subcategoryId)
    ?? (await db.collection('report_subcategories').doc(subcategoryId).get()).data()) as FormatSource | undefined;

  const key = `${subcategoryId}@${current ? versionNumber(current.format) : 'dihapus'}`;
  let archived = archives.get(key);
  if (!archived) {
    archived = (await db.collection(FORMATS).where('subcategoryId', '==', subcategoryId).get()).docs.map(d => d.data() as Archived);
    if (archives.size > 200) archives.clear();
    archives.set(key, archived);
  }
  const all: Archived[] = current
    ? [{ version: versionNumber(current.format), format: current.format as FormatConfig, slug: current.slug || '', reportSheet: reportSheetOf(current) },
      ...archived.filter(a => a.version !== versionNumber(current.format))]
    : archived;
  return all.map(v => ({ version: v.version, reportSheet: v.reportSheet, format: { ...formatOf(v), version: v.version } }))
    .sort((a, b) => b.version - a.version);
}

/** Format milik laporan. `version` null berarti format aslinya tidak pernah diarsipkan. */
export function formatOfReport(doc: Record<string, any>, versions: FormatVersion[]): { version: number | null; format: FormatConfig } {
  const own: FormatField[] = Array.isArray(doc.formatFields) ? doc.formatFields.filter((f: any) => f?.key) : [];
  const answered = Object.keys(doc.dynamicValues || doc.parsed?.dynamic || {});
  const sameKeys = (v: FormatVersion) => (own.length
    ? own.length === v.format.fields.length && own.every(f => v.format.fields.some(x => x.key === f.key))
    : v.format.fields.every(f => answered.includes(f.key)));
  const hit = (doc.formatVersion ? versions.find(v => v.version === Number(doc.formatVersion)) : undefined)
    ?? versions.find(sameKeys)
    // Format belum pernah diubah sejak riwayat dicatat, jadi hanya ada satu kemungkinan.
    ?? (versions.length === 1 && !doc.formatVersion ? versions[0] : undefined);
  if (hit) {
    // Peran kolom adalah pengaturan tampilan, jadi pilihan admin terbaru berlaku juga untuk laporan lama.
    const role = (key: string) => versions[0].format.fields.find(f => f.key === key)?.role;
    return { version: hit.version, format: { ...hit.format, fields: hit.format.fields.map(f => ({ ...f, role: role(f.key) ?? f.role })) } };
  }

  const known = (key: string) => versions.flatMap(v => v.format.fields).find(f => f.key === key);
  const fields = own.length ? own : answered.map(key => ({ key, label: known(key)?.label || key }));
  return { version: null, format: { fields: fields.map(f => ({ ...known(f.key), ...f })) } };
}

/**
 * Kolom untuk menulis laporan ke tabnya. Judul dan urutan mengikuti versi terbaru
 * di tab itu, ditambah kolom lama milik laporan, sehingga menulis ulang laporan
 * lama tidak mengembalikan judul lama atau menghilangkan isiannya.
 */
export function sheetFieldsFor(doc: Record<string, any>, versions: FormatVersion[], own: FormatConfig): SheetField[] {
  const header = versions.find(v => v.reportSheet === doc.sheetNames?.reportSheet)?.format.fields ?? own.fields;
  const mine = new Map(own.fields.map(f => [f.key, f]));
  return [...header, ...own.fields.filter(f => !header.some(h => h.key === f.key))]
    .map(f => ({ key: String(f.key), label: String(f.label || f.key), type: mine.get(f.key)?.type || f.type || 'text' }));
}

/** Nama tab berikutnya: KEBAKARAN, KEBAKARAN (2), KEBAKARAN (3), … */
export function nextSheetName(current: string, taken: Iterable<string>): string {
  const used = new Set([...taken].map(name => name.trim().toLowerCase()));
  const base = baseSheetName(current).slice(0, 90);
  for (let n = 2; ; n += 1) if (!used.has(`${base} (${n})`.toLowerCase())) return `${base} (${n})`;
}
export const baseSheetName = (name: string) => name.replace(/\s*\(\d+\)\s*$/, '').trim() || name;
