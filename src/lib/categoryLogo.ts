/**
 * Logo kategori otomatis (bukan pilihan, tidak disimpan ke Firestore):
 * - Damkar/kebakaran/pemadam/karhutla => /assets/damkar.webp
 * - Linmas/Satlinmas/Perlindungan Masyarakat => /assets/linmas.webp
 * - Selain itu => /assets/satpol.webp
 * Ikon subkategori memakai komponen React (KategoriIcons) berdasarkan field image (id ikon).
 */
function isDamkarCategory(cat?: { id?: string; slug?: string; name?: string; description?: string; tone?: string } | null): boolean {
  if (!cat) return false;
  const hay = `${cat.slug || ''} ${cat.name || ''} ${cat.id || ''} ${cat.description || ''}`.toLowerCase();
  return hay.includes('damkar') || hay.includes('kebakaran') || hay.includes('pemadam') || hay.includes('karhutla');
}

function isLinmasCategory(cat?: { id?: string; slug?: string; name?: string; description?: string; tone?: string } | null): boolean {
  if (!cat) return false;
  const hay = `${cat.slug || ''} ${cat.name || ''} ${cat.id || ''} ${cat.description || ''}`.toLowerCase();
  return hay.includes('linmas') || hay.includes('satlinmas') || hay.includes('perlindungan masyarakat') || hay.includes('hansip');
}

export function getCategoryLogoSrc(cat?: { id?: string; slug?: string; name?: string; description?: string; tone?: string } | null): string {
  if (isDamkarCategory(cat)) return '/assets/damkar.webp';
  if (isLinmasCategory(cat)) return '/assets/linmas.webp';
  return '/assets/satpol.webp';
}

type WatermarkLogoKind = 'damkar' | 'linmas' | 'satpol';

interface CategoryIdentity {
  logo: WatermarkLogoKind;
  brand: string;
  accent: 'orange' | 'teal' | 'blue';
  shortName: string;
}

/** Identitas visual kategori — dipakai landing, header laporan, dan watermark foto. */
export function getCategoryIdentity(cat?: { id?: string; slug?: string; name?: string; description?: string; tone?: string } | null): CategoryIdentity {
  if (isDamkarCategory(cat)) {
    return { logo: 'damkar', brand: 'DAMKAR PONOROGO', accent: 'orange', shortName: 'Damkar' };
  }
  if (isLinmasCategory(cat)) {
    return { logo: 'linmas', brand: 'LINMAS PONOROGO', accent: 'teal', shortName: 'Linmas' };
  }
  return { logo: 'satpol', brand: 'SATPOL PP PONOROGO', accent: 'blue', shortName: 'Satpol PP' };
}
