/**
 * Resolver legacy untuk field image subkategori.
 * Format baru: image berisi id ikon React (mis. "kebakaran") yang dirender oleh
 * komponen KategoriIcons. Format lama numerik/file tidak dipakai lagi.
 */
export function resolveKategoriImage(image?: string | number | null, fallback = '/assets/sadewa.svg'): string {
  if (image === null || image === undefined || image === '') return fallback;
  const s = String(image).trim();
  if (!s) return fallback;
  if (s.startsWith('/') || s.startsWith('http://') || s.startsWith('https://')) return s;
  return fallback;
}

export function resolveKategoriImageOrNull(image?: string | number | null): string | null {
  if (image === null || image === undefined || image === '') return null;
  const s = String(image).trim();
  if (!s) return null;
  if (s.startsWith('/') || s.startsWith('http://') || s.startsWith('https://')) return s;
  return null;
}
