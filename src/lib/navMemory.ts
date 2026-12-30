import { metaGet, metaSet, metaDel } from '@/features/core/storage';

const KEY_LAST_SUB = 'nav:lastSub';
const KEY_LAST_CAT = 'nav:lastCat';

/** Salinan di memori agar daftar langsung tampil di kategori yang benar tanpa menunggu IndexedDB. */
let lastCat: string | null | undefined;
export const peekLastCatId = () => lastCat;

export async function getLastSubSlug(): Promise<string | null> {
  const v = await metaGet<string>(KEY_LAST_SUB);
  return typeof v === 'string' && v.trim() ? v.trim() : null;
}

export async function setLastSubSlug(slug: string): Promise<void> {
  if (!slug) { await metaDel(KEY_LAST_SUB); return; }
  await metaSet(KEY_LAST_SUB, slug);
}

export async function getLastCatId(): Promise<string | null> {
  if (lastCat !== undefined) return lastCat;
  const v = await metaGet<string>(KEY_LAST_CAT);
  lastCat ??= typeof v === 'string' && v.trim() ? v.trim() : null;
  return lastCat;
}

export async function setLastCatId(id: string): Promise<void> {
  lastCat = id || null;
  if (!id) { await metaDel(KEY_LAST_CAT); return; }
  await metaSet(KEY_LAST_CAT, id);
}
