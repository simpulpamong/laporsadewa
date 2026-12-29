/**
 * Inti pengiriman laporan. Dipakai bersama oleh SADEWA dan SADEWA Admin agar
 * validasi, penamaan, Drive, Firestore, dan Sheet selalu berperilaku sama.
 */
import crypto from 'crypto';
import type { FormatConfig } from '../fieldCodec';
import { buildEffectiveFields } from '../fields';
import { parseDynamic } from '../parser';
import { buildPhotoFileName, formatDateFolder, formatMonthFolder, parseIndonesianDate } from '../reportMeta';
import { buildReportText } from '../reportText';
import { prepareReportFolder, uploadPhotoToDateFolder } from './googleDrive';
import { deleteDraft } from './drafts';
import { ApiError, assertImageDataUrl, str } from './http';
import { resolvedStorageConfig, resolveSubcategory } from './dynamicConfig';
import { reportIdFrom, saveReport, signFolder, syncToSheet, verifyFolder } from './reportStore';

const MAX_TEXT = 20_000;
const MAX_PHOTOS = 20;
const MAX_PHOTO_CHARS = 4_000_000; // batas body Vercel 4,5 MB

export interface SubmitData {
  foto?: { data?: string; mime?: string; source?: string };
  laporan?: string;
  noFoto?: number;
  linkFoto?: unknown[];
  folderUrl?: string;
  folderId?: string;
  folderToken?: string;
  draftId?: string | null;
  reportId?: string;
  /** Kunci acak per sesi kirim; retry dengan kunci sama tidak menggandakan laporan. */
  submissionKey?: string;
  alamat?: string;
  lat?: number | string;
  lng?: number | string;
  kategori?: string;
  /** Nilai kolom form (key field ke nilai): sumber kebenaran struktur laporan. */
  dynamicValues?: Record<string, unknown>;
}

export interface PhotoLink {
  link: string; namaFile: string; source: string; fileId: string; folderId: string;
  meta: { hasGps?: boolean; lat?: number | null; lng?: number | null; datetime?: string | null; address?: string | null } | null;
}

const nowWib = () => {
  const now = new Date();
  return new Date(now.getTime() + (now.getTimezoneOffset() + 420) * 60_000);
};
const clamp = (value: number, min: number, max: number) => (Number.isFinite(value) ? Math.min(Math.max(Math.round(value), min), max) : min);
const mapsUrl = (lat: number, lng: number) => `https://www.google.com/maps?q=${lat},${lng}`;

/* ── Konteks subkategori ───────────────────────────────────────── */

export function formatOf(subcategory: { slug: string; format?: FormatConfig }): FormatConfig {
  const { format, slug } = subcategory;
  // Kolom efektif sama dengan yang ditampilkan form, termasuk format yang belum diatur admin.
  return { ...format, fields: buildEffectiveFields(format?.template || '', format, slug) };
}

async function loadContext(data: SubmitData) {
  const resolved = await resolveSubcategory(str(data.kategori, 120));
  const format = formatOf(resolved.subcategory);
  const storage = resolvedStorageConfig(resolved);
  const values = data.dynamicValues && typeof data.dynamicValues === 'object' ? data.dynamicValues : undefined;
  // Klien lama (PWA ter-cache) belum mengirim submissionKey; reportId buatannya sudah unik per kiriman.
  const submissionKey = str(data.submissionKey, 200) || `legacy:${str(data.reportId, 100) || crypto.randomUUID()}`;
  return { storage, format, values, submissionKey, categoryName: resolved.category?.name || '', reportId: reportIdFrom(storage.reportSheet, submissionKey) };
}
type Context = Awaited<ReturnType<typeof loadContext>>;

/* ── Ringkasan umum (daftar Rekap, peta, cetak) ────────────────── */

export function summarize(parsed: any, values: Record<string, string>, format: FormatConfig) {
  const find = (...patterns: RegExp[]) => {
    const labelled = Object.entries(values).map(([key, value]) => ({
      value: String(value ?? '').trim(), names: [key, format.fields.find(f => f.key === key)?.label || ''],
    })).filter(entry => entry.value);
    for (const pattern of patterns) {
      const hit = labelled.find(entry => entry.names.some(name => pattern.test(name)));
      if (hit) return hit.value;
    }
    return '';
  };
  return {
    lokasi: parsed.lokasi || find(/^(lokasi|alamat|tempat|lokasi_kejadian)$/i, /lokasi|alamat|tempat/i),
    tanggal: parsed.tanggal || find(/^(tanggal|tgl|hari_tanggal|tanggal_kejadian)$/i, /tanggal|tgl/i),
    waktu: parsed.waktuLaporan || find(/^(waktu|jam|pukul|jam_kejadian|waktu_kejadian)$/i, /waktu|jam|pukul/i),
    pelapor: parsed.yangMelaporkan || parsed.namaDanru || parsed.danru || find(/pelapor|yang_melapor/i, /petugas/i),
    kronologi: parsed.kronologi || find(/kronolog|uraian_kejadian/i),
    tindakan: parsed.tindakan || find(/tindakan|penanganan|upaya/i),
    keterangan: parsed.keterangan || find(/keterangan|catatan/i),
  };
}

function coordinate(lat: unknown, lng: unknown): { lat: number; lng: number } | null {
  if (lat === null || lng === null || lat === undefined || lng === undefined || lat === '' || lng === '') return null;
  const a = Number(lat); const b = Number(lng);
  const ok = Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180 && (Math.abs(a) > 1e-6 || Math.abs(b) > 1e-6);
  return ok ? { lat: a, lng: b } : null;
}

/** Titik laporan: GPS foto, lalu koordinat pada teks, lalu titik dari form. */
export function locate(photos: { meta?: PhotoLink['meta'] }[], parsed: any, form?: { lat?: unknown; lng?: unknown; alamat?: string }) {
  const photo = photos.find(p => p.meta?.hasGps && coordinate(p.meta.lat, p.meta.lng));
  const point = (photo && coordinate(photo.meta!.lat, photo.meta!.lng))
    || coordinate(parsed.latitude, parsed.longitude) || coordinate(form?.lat, form?.lng);
  return {
    lat: point?.lat ?? null,
    lng: point?.lng ?? null,
    hasGps: Boolean(point),
    googleMaps: point ? mapsUrl(point.lat, point.lng) : (parsed.googleMaps || null),
    alamatFoto: photo?.meta?.address || photos.find(p => p.meta?.address)?.meta?.address || form?.alamat || null,
    waktuFoto: photo?.meta?.datetime || null,
  };
}

/* ── Pesan WhatsApp ────────────────────────────────────────────── */

function buildWaMessage(format: FormatConfig, values: Record<string, string>, laporan: string, photoCount: number, folderUrl: string, meta: Record<string, string>): string {
  const photos = folderUrl
    ? `*Dokumentasi (${photoCount} foto):*\n${folderUrl}`
    : `*Dokumentasi:* ${photoCount} foto (tautan folder belum tersedia)`;
  if (!format.whatsappTemplate && !format.template) return ['*LAPORAN SADEWA SATPOL PP PONOROGO*', laporan.trim(), photos].join('\n\n');
  const text = buildReportText(format.fields, values, format, { ...meta, jumlahFoto: String(photoCount), folderUrl, tanggalSubmit: formatDateFolder(nowWib()) });
  return `${text}\n\n${photos}`;
}

/* ── Aksi ──────────────────────────────────────────────────────── */

function folderOptions(ctx: Context, date: Date) {
  return {
    folderMonth: formatMonthFolder(date), folderDate: formatDateFolder(date),
    category: ctx.storage.driveFolder || ctx.storage.displayName,
    driveFolder: ctx.storage.driveFolder, driveRootFolderId: ctx.storage.driveRootFolderId,
    reportId: ctx.reportId,
  };
}

/** Langkah 1: tetapkan ID dan siapkan folder sebelum foto diunggah paralel. */
export async function prepareSubmission(data: SubmitData) {
  const ctx = await loadContext(data);
  if (!data.submissionKey) return { reportId: ctx.reportId, folderId: '', folderUrl: '', folderToken: '' };
  const { parsed } = parseDynamic(str(data.laporan, MAX_TEXT), ctx.format, ctx.values);
  const date = parseIndonesianDate(parsed.tanggal) ?? nowWib();
  try {
    const folder = await prepareReportFolder(folderOptions(ctx, date));
    return { reportId: ctx.reportId, ...folder, folderToken: signFolder(ctx.reportId, folder.folderId) };
  } catch (error) {
    // Unggahan masih bisa berjalan: folder akan dibuat oleh Apps Script.
    console.warn('[drive] folder belum siap:', (error as Error).message);
    return { reportId: ctx.reportId, folderId: '', folderUrl: '', folderToken: '' };
  }
}

/** Langkah 2: unggah satu foto. */
export async function uploadPhoto(data: SubmitData) {
  const dataUrl = typeof data.foto?.data === 'string' ? data.foto.data : '';
  if (dataUrl.length > MAX_PHOTO_CHARS) throw new ApiError('Ukuran foto melebihi batas upload.', 413, 'payload_too_large');
  const { mime } = assertImageDataUrl(dataUrl);
  const ctx = await loadContext(data);
  const { parsed } = parseDynamic(str(data.laporan, MAX_TEXT), ctx.format, ctx.values);
  const date = parseIndonesianDate(parsed.tanggal) ?? nowWib();
  const index = clamp(Number(data.noFoto) || 1, 1, MAX_PHOTOS);
  const folderId = str(data.folderId, 200);
  const trusted = folderId && verifyFolder(ctx.reportId, folderId, str(data.folderToken, 100));
  const result = await uploadPhotoToDateFolder({
    ...folderOptions(ctx, date),
    folderId: trusted ? folderId : undefined,
    fileName: buildPhotoFileName({
      source: data.foto?.source === 'camera' ? 'camera' : 'gallery', date,
      person: parsed.namaDanru || parsed.danru || parsed.pelapor,
      // Sidik isi membuat retry memakai berkas yang sama, sedangkan foto pengganti selalu berkas baru.
      index, mime, digest: crypto.createHash('sha256').update(dataUrl).digest('hex').slice(0, 8),
    }),
    mime, dataUrl,
  });
  return { linkFile: result.linkFile, fileId: result.fileId, folderId: result.folderId, namaFile: result.fileName, folderUrl: result.folderUrl, noFoto: index };
}

function normalizePhotos(value: unknown): PhotoLink[] {
  return (Array.isArray(value) ? value : []).map((item: any) => ({
    link: str(item?.link, 500), namaFile: str(item?.namaFile, 200) || 'foto',
    source: item?.source === 'gallery' ? 'gallery' : 'camera',
    fileId: str(item?.fileId, 200), folderId: str(item?.folderId, 200),
    meta: normalizeMeta(item?.meta),
  })).filter(photo => photo.link);
}

export function normalizeMeta(value: any): PhotoLink['meta'] {
  const point = coordinate(value?.lat, value?.lng);
  return {
    hasGps: Boolean(point), lat: point?.lat ?? null, lng: point?.lng ?? null,
    datetime: str(value?.datetime, 40) || null, address: str(value?.address, 300) || null,
  };
}

/** Langkah 3: simpan ke Firestore, lalu proyeksikan ke Sheet. */
export async function submitReport(data: SubmitData) {
  const laporan = str(data.laporan, MAX_TEXT);
  if (!laporan) throw new ApiError('Teks laporan kosong. Lengkapi formulir lebih dulu.', 400, 'empty_report');
  const ctx = await loadContext(data);
  const { parsed, values, missing } = parseDynamic(laporan, ctx.format, ctx.values);
  if (missing.length) throw new ApiError(`Data laporan belum lengkap: ${missing.map(m => m.label).join(', ')}.`, 400, 'incomplete_report');
  const photos = normalizePhotos(data.linkFoto);
  if (!photos.length || photos.length > MAX_PHOTOS) throw new ApiError(`Jumlah foto harus antara 1 dan ${MAX_PHOTOS}.`, 400, 'invalid_photo_count');

  const { storage, format, reportId, categoryName } = ctx;
  const summary = summarize(parsed, values, format);
  const folderUrl = str(data.folderUrl, 500);
  const fields = format.fields.map(f => ({ key: String(f.key), label: String(f.label || f.key), type: f.type || 'text' }));
  const doc = await saveReport({
    ...summary,
    reportId,
    categoryId: storage.categoryId,
    subcategoryId: storage.subcategoryId,
    categoryName,
    subcategoryName: storage.displayName,
    waktuSubmit: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }),
    status: 'TERSIMPAN',
    folderDrive: folderUrl,
    folderId: photos.find(p => p.folderId)?.folderId || '',
    jumlahFoto: photos.length,
    photos,
    rawText: laporan,
    sheetNames: {
      reportSheet: storage.reportSheet, photoSheet: storage.photoSheet, narrativeSheet: storage.narrativeSheet,
      spreadsheetId: storage.spreadsheetId,
    },
    ...locate(photos, parsed, { lat: data.lat, lng: data.lng, alamat: str(data.alamat, 500) || summary.lokasi }),
    parsed: { ...parsed, dynamic: values },
    dynamicValues: values,
    formatFields: fields,
    formatVersion: format.version ?? null,
    deleted: false,
  }, ctx.submissionKey);

  const sheet = doc.deleted ? null : await syncToSheet([{ doc, fields }]);

  const draftId = str(data.draftId, 80);
  const draftRemoved = draftId ? await deleteDraft(draftId).catch(error => {
    console.warn('[draft] gagal dibersihkan:', (error as Error).message);
    return false;
  }) : false;

  return {
    reportId,
    jumlahFoto: photos.length,
    draftRemoved,
    sheet: sheet?.state ?? 'ok',
    whatsapp: {
      message: buildWaMessage(format, values, laporan, photos.length, folderUrl, { reportId, kategori: categoryName, subkategori: storage.displayName }),
      folderUrl,
    },
  };
}
