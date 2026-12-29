import { v2 as cloudinary } from 'cloudinary';

let configured = false;
/** Konfigurasi ditunda sampai dipakai: env dari dotenv belum tentu terisi saat modul dimuat. */
function client() {
  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    configured = true;
  }
  return cloudinary;
}

/** `public_id` tetap per foto, sehingga retry menimpa berkas yang sama dan tidak menggandakan. */
export async function uploadDraftPhoto(dataUrl: string, scope: string, draftId: string, photoKey: string) {
  const result = await client().uploader.upload(dataUrl, {
    folder: `sadewa/draft/${scope}/${draftId}`,
    public_id: `foto-${photoKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120)}`,
    resource_type: 'image',
    overwrite: true,
    tags: ['sadewa', 'draft'],
  });
  return { publicId: result.public_id, url: result.secure_url };
}

export async function deleteDraftPhoto(publicId: string) {
  if (!publicId) return;
  try {
    await client().uploader.destroy(publicId);
  } catch (error) {
    console.warn('[draft] foto Cloudinary gagal dihapus:', (error as Error).message);
  }
}
