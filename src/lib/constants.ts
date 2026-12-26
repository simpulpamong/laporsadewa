/**
 * Konstanta global aplikasi SADEWA.
 * Satu sumber kebenaran untuk identitas aplikasi, kategori laporan, dan
 * metadata yang dipakai oleh server maupun client.
 */

export const APP_NAME = 'SADEWA';
export const APP_VERSION = '1.0.0';
export const APP_TAGLINE = 'Sistem Aksi Digital Praja Wibawa';
export const APP_WILAYAH = 'Ponorogo, Jawa Timur';
export const APP_CONTACT_WA = '6285159686554';

/** Bagian wilayah yang selalu menutup alamat pada watermark & laporan. */
export const APP_NEGARA = 'Indonesia';


export const DEVELOPER_NAME = 'Ahmad Abdul Basith, S.Tr.I.P';
export const DEVELOPER_ROLE = 'Pengembang';
export const DEVELOPER_PHOTO = '/assets/basith.webp';

/** Nama utama yang dicetak sebagai judul watermark foto, untuk semua kategori. */
export const WATERMARK_BRAND = 'SATPOL PP PONOROGO';

/** Jenis alur kerja sebuah kategori. */
export type FlowKind = 'structured' | 'sadewa';

export interface CategoryDef {
  /** Slug URL, juga dipakai sebagai scope penyimpanan lokal. */
  slug: string;
  /** Label yang tampil di form dan di sheet. */
  name: string;
  description: string;
  href: string;
  /** @deprecated tidak dipakai (warna kategori diseragamkan); dipertahankan opsional untuk kompatibilitas data lama. */
  tone?: string;
  flow: FlowKind;
  /** Penetapan fotos kopi otomatis untuk kategori tanpa label khusus. */
  photoHint: string;
  /** Id ikon subkategori (React icon, mis. "kebakaran") atau URL gambar. Logo kategori otomatis (Damkar/Satpol). */
  image: string;
  /** Kategori induk (jika ini subkategori) */
  parentCategory?: { id: string; name: string; slug: string; image?: string };
  /** Logo watermark yang ditetapkan ('damkar' atau 'satpol') */
  watermarkLogo?: 'damkar' | 'linmas' | 'satpol' | string;
  /** Nama brand instansi untuk watermark (mis. 'DAMKAR PONOROGO' atau 'SATPOL PP PONOROGO') */
  watermarkBrand?: string;
}

/**
 * DATA KATEGORI/SUBKATEGORI/TEMPLATE TIDAK DI-HARDCODE DI APP.
 * Sumber kebenaran runtime = Firestore (report_categories, report_subcategories),
 * diisi via seed: `sadewa/scripts/seed-categories.mts` atau endpoint bootstrap admin.
 */

/** Batas jumlah foto per laporan. */
export const MAX_PHOTOS = 20;

/** Batas ukuran foto setelah diproses (KB). */
export const MAX_PHOTO_KB = 400;

