/** Kategori, subkategori, dan format laporan dari Firestore (dikelola di SADEWA Admin). */
import { getFirestore } from './firebase';
import { ApiError } from './http';
import type { FormatConfig } from '../fieldCodec';

interface StorageConfig {
  driveFolder?: string; reportSheet?: string; photoSheet?: string; narrativeSheet?: string;
  spreadsheetId?: string; driveRootFolderId?: string;
}
interface Category {
  id: string; name: string; slug: string; description: string; image?: string; order: number; active: boolean;
  config?: StorageConfig;
}
interface Subcategory extends Category {
  categoryId: string;
  format?: FormatConfig;
}

let cache: { at: number; categories: Category[]; subcategories: Subcategory[] } | null = null;
const TTL = 2_000; // near-realtime: perubahan foto/format dari admin cepat tercermin di sadewa

/** Dokumen tanpa `order` tetap tampil di urutan akhir, tidak hilang seperti pada orderBy Firestore. */
function compareOrder(a: Category, b: Category) {
  const order = (value: Category) => (Number.isFinite(Number(value.order)) ? Number(value.order) : Infinity);
  const difference = order(a) - order(b);
  return (Number.isNaN(difference) ? 0 : difference) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
}

export async function loadDynamicConfig(opts?: { force?: boolean }) {
  if (!opts?.force && cache && Date.now() - cache.at < TTL) return cache;
  const db = getFirestore();
  const read = async <T extends Category>(name: string) => (await db.collection(name).get()).docs
    .map(doc => ({ ...doc.data(), id: doc.id }) as unknown as T)
    .filter(item => item.active !== false)
    .sort(compareOrder);
  const [categories, subcategories] = await Promise.all([
    read<Category>('report_categories'), read<Subcategory>('report_subcategories'),
  ]);
  cache = { at: Date.now(), categories, subcategories };
  return cache;
}

/** Slug yang tidak dikenal ditolak agar tidak mem-bypass scope akses admin. */
export async function resolveSubcategory(slugOrId: string, opts?: { force?: boolean }) {
  const key = slugOrId.toLowerCase().trim();
  const { categories, subcategories } = await loadDynamicConfig(opts);
  const subcategory = subcategories.find(s => s.slug === key || s.id === slugOrId.trim() || s.name.toLowerCase() === key);
  if (!subcategory) throw new ApiError('Kategori/subkategori tidak dikenal.', 400, 'invalid_category');
  return { subcategory, category: categories.find(c => c.id === subcategory.categoryId) };
}

export function resolvedStorageConfig({ subcategory, category }: Awaited<ReturnType<typeof resolveSubcategory>>) {
  const own = subcategory.config || {};
  const inherited = category?.config || {};
  const name = subcategory.name.toUpperCase();
  return {
    displayName: subcategory.name,
    driveFolder: own.driveFolder || name,
    reportSheet: own.reportSheet || name,
    photoSheet: own.photoSheet || `DOKUMENTASI ${name}`,
    narrativeSheet: own.narrativeSheet || `NARASI ${name}`,
    spreadsheetId: own.spreadsheetId || inherited.spreadsheetId,
    driveRootFolderId: own.driveRootFolderId || inherited.driveRootFolderId,
    categoryId: category?.id,
    subcategoryId: subcategory.id,
  };
}
