/**
 * Konstanta global aplikasi SADEWA.
 * Satu sumber kebenaran untuk batas upload yang dipakai server.
 */

/**
 * DATA KATEGORI/SUBKATEGORI/TEMPLATE TIDAK DI-HARDCODE DI APP.
 * Sumber kebenaran runtime = Firestore (report_categories, report_subcategories),
 * diisi via seed: `sadewa/scripts/seed-categories.mts` atau endpoint bootstrap admin.
 */

/** Batas jumlah foto per laporan. */
export const MAX_PHOTOS = 20;

/** Batas ukuran foto setelah diproses (KB). */
export const MAX_PHOTO_KB = 400;
