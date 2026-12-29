/** Draft laporan di server: data di Firestore, foto di Cloudinary. */
import { getFirestore } from './firebase';
import { deleteDraftPhoto, uploadDraftPhoto } from './cloudinary';
import { ApiError, assertImageDataUrl, str } from './http';

const MAX_TEXT = 20_000;
const MAX_PHOTOS = 20;
const MAX_PHOTO_CHARS = 4_000_000;

interface DraftPhoto {
  photoKey: string; publicId: string; url: string; mime: string; source: string; sizeKB: number;
  exifMeta: { hasGps: boolean; lat: number | null; lng: number | null; datetime: string | null; address: string | null };
  /** Tidak ada pada draft baru; draft lama bisa memuat foto yang gagal. */
  status?: string;
}
interface Draft {
  draftId: string; scope: string; teks: string; label: string; photos: DraftPhoto[]; createdAt: number;
  dynamicValues: Record<string, string> | null; lat: number | null; lng: number | null; alamat: string | null; kategori: string | null;
}

const refOf = (id: string) => getFirestore().collection('sadewa-drafts').doc(id);
const uploaded = (draft: Draft) => draft.photos.filter(p => p.url && p.status !== 'failed');

function idOf(body: Record<string, unknown>): string {
  const id = str(body.draftId, 80);
  if (!/^[\w-]+$/.test(id)) throw new ApiError('ID draft tidak ditemukan.', 400, 'missing_draft_id');
  return id;
}

/** `Number(null)` bernilai 0, sehingga nilai kosong harus disaring lebih dulu. */
const numberOrNull = (value: unknown) => (value !== null && value !== '' && Number.isFinite(Number(value)) ? Number(value) : null);

export async function listDrafts(scope: string) {
  const snapshot = await getFirestore().collection('sadewa-drafts').where('scope', '==', scope).get();
  return snapshot.docs.map(doc => doc.data() as Draft).sort((a, b) => b.createdAt - a.createdAt).map(draft => ({
    draftId: draft.draftId, scope: draft.scope, teksPreview: draft.label || draft.teks.slice(0, 120),
    jumlahFoto: uploaded(draft).length, createdAt: draft.createdAt,
  }));
}

/** Buat draft baru, atau perbarui draft aktif dan buang foto yang sudah tidak dipakai. */
async function create(body: Record<string, unknown>) {
  const draftId = body.draftId ? idOf(body) : `DRF-${Date.now().toString(36).toUpperCase()}`;
  const keep = Array.isArray(body.photoKeys) ? body.photoKeys.map(String) : [];
  const values = body.dynamicValues && typeof body.dynamicValues === 'object' && !Array.isArray(body.dynamicValues)
    ? Object.fromEntries(Object.entries(body.dynamicValues).slice(0, 200).map(([k, v]) => [k.slice(0, 120), String(v ?? '').slice(0, 8000)]))
    : null;
  const removed = await getFirestore().runTransaction(async tx => {
    const photos = ((await tx.get(refOf(draftId))).data() as Draft | undefined)?.photos || [];
    const draft: Draft = {
      draftId, scope: str(body.scope, 40) || 'sadewa', teks: str(body.teks, MAX_TEXT), label: str(body.label, 120),
      photos: photos.filter(p => keep.includes(p.photoKey)), createdAt: Date.now(), dynamicValues: values,
      lat: numberOrNull(body.lat), lng: numberOrNull(body.lng), alamat: str(body.alamat, 500) || null, kategori: str(body.kategori, 120) || null,
    };
    tx.set(refOf(draftId), draft);
    return photos.filter(p => !keep.includes(p.photoKey));
  });
  await Promise.all(removed.map(p => deleteDraftPhoto(p.publicId)));
  return { draftId };
}

async function append(body: Record<string, unknown>) {
  const draftId = idOf(body);
  const foto = (body.foto || {}) as { data?: unknown; mime?: unknown; source?: unknown };
  const dataUrl = typeof foto.data === 'string' ? foto.data : '';
  if (dataUrl.length > MAX_PHOTO_CHARS) throw new ApiError('Ukuran foto melebihi batas upload.', 413, 'payload_too_large');
  const { mime } = assertImageDataUrl(dataUrl);
  const photoKey = str(body.photoKey, 180) || dataUrl.slice(-32);
  const existing = ((await refOf(draftId).get()).data() as Draft | undefined)?.photos.find(p => p.photoKey === photoKey && p.url);
  if (existing) return { publicId: existing.publicId };

  const meta = (body.exifMeta || {}) as Record<string, unknown>;
  const lat = numberOrNull(meta.lat); const lng = numberOrNull(meta.lng);
  const hasGps = meta.hasGps === true && lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  const asset = await uploadDraftPhoto(dataUrl, str(body.scope, 40) || 'sadewa', draftId, photoKey);
  const photo: DraftPhoto = {
    photoKey, publicId: asset.publicId, url: asset.url, mime, source: foto.source === 'camera' ? 'camera' : 'gallery',
    sizeKB: Math.max(0, Number(body.sizeKB) || 0),
    exifMeta: { hasGps, lat: hasGps ? lat : null, lng: hasGps ? lng : null, datetime: str(meta.datetime, 40) || null, address: str(meta.address, 300) || null },
  };
  // Transaksi wajib: foto diunggah paralel, tulis-timpa biasa akan menghilangkan foto lain.
  await getFirestore().runTransaction(async tx => {
    const draft = (await tx.get(refOf(draftId))).data() as Draft | undefined;
    if (!draft) throw new ApiError('Draft tidak ditemukan.', 404, 'draft_not_found');
    const others = draft.photos.filter(p => p.photoKey !== photoKey);
    if (others.length >= MAX_PHOTOS) throw new ApiError(`Maksimal ${MAX_PHOTOS} foto per draft.`, 400, 'too_many_photos');
    tx.update(refOf(draftId), { photos: [...others, photo] });
  });
  return { publicId: photo.publicId };
}

/** Memuat tidak menghapus: draft baru dibersihkan setelah laporannya benar-benar terkirim. */
async function load(body: Record<string, unknown>) {
  const draft = (await refOf(idOf(body)).get()).data() as Draft | undefined;
  if (!draft) throw new ApiError('Draft tidak ditemukan.', 404, 'draft_not_found');
  const { draftId, teks, dynamicValues = null, lat = null, lng = null, alamat = null, kategori = null } = draft;
  return { draftId, teks, dynamicValues, lat, lng, alamat, kategori, photos: uploaded(draft) };
}

export async function deleteDraft(id: string): Promise<boolean> {
  const draft = (await refOf(id).get()).data() as Draft | undefined;
  if (!draft) return false;
  await Promise.all(draft.photos.map(p => deleteDraftPhoto(p.publicId)));
  await refOf(id).delete();
  return true;
}

export async function handleDraftAction(body: Record<string, unknown>) {
  switch (body.action) {
    case 'create': return create(body);
    case 'append': return append(body);
    case 'load': return load(body);
    case 'delete': return { removed: await deleteDraft(idOf(body)) };
    default: throw new ApiError(`Aksi tidak dikenal: ${str(body.action, 30) || '(kosong)'}`, 400, 'unknown_action');
  }
}
