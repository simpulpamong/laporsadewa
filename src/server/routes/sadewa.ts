import { Router } from 'express';
import {
  buildPhotoFileName,
  FIELD_LABELS,
  formatDateFolder,
  formatMonthFolder,
  mimeToExt,
  parseIndonesianDate,
  parseReport,
} from '../lib-shared/parser/whatsapp/parser.js';
import { parseDynamic, type DynamicFormatConfig } from '../lib-shared/parser/dynamic/parse.js';
import { uploadPhotoToDateFolder } from '../lib-shared/server/googleDrive.js';
import { saveReportWithPhotos, type PhotoLink } from '../lib-shared/server/googleSheets.js';
import { deleteDraft, getDraft } from '../lib-shared/server/drafts.js';
import { ApiError, assertImageDataUrl, checkRateLimit, ok, route, str } from '../lib-shared/server/http.js';
import { MAX_PHOTOS } from '../lib-shared/constants.js';
import { resolveSubcategory, resolvedStorageConfig, writeRekap } from '../lib-shared/server/dynamicConfig.js';
import { renderWaTemplate } from '../lib-shared/format.js';

const router = Router();
const MAX_TEXT = 20_000;
const MAX_PHOTO_CHARS = 6 * 1024 * 1024;

interface SadewaBody {
  action?: string;
  data?: {
    foto?: { data?: string; mime?: string; source?: string };
    meta?: Record<string, unknown> | null;
    laporan?: string;
    noFoto?: number;
    jumlahTotal?: number;
    linkFoto?: unknown[];
    folderUrl?: string;
    draftId?: string | null;
    reportId?: string;
    idempotencyKey?: string;
    alamat?: string;
    lat?: number | string;
    lng?: number | string;
    kategori?: string;
    /** Nilai kolom form admin (key field → nilai) — sumber kebenaran struktur laporan. */
    dynamicValues?: Record<string, unknown>;
  };
}

function responseMessage(laporan: string, photoCount: number, folderUrl?: string): string {
  const header = '*LAPORAN SADEWA SATPOL PP PONOROGO*';
  const body = String(laporan || '').trim();
  const photoText = folderUrl
    ? `*Dokumentasi (${photoCount} foto):*\n${folderUrl}`
    : `*Dokumentasi:* ${photoCount} foto (tautan folder belum tersedia)`;
  return `${header}\n\n${body}\n\n${photoText}\n\nLaporan tersimpan di Google Drive dan database Firestore.`;
}

/**
 * Pesan WhatsApp per format: template milik subkategori (kolom → token {key})
 * plus lampiran dokumentasi. Token meta tersedia: {reportId}, {jumlahFoto},
 * {folderUrl}, {tanggalSubmit}, {kategori}, {subkategori}.
 */
function buildWaMessage(
  format: { whatsappTemplate?: string; whatsappHeader?: string; whatsappFooter?: string; template?: string } | undefined,
  values: Record<string, string>,
  laporan: string,
  photoCount: number,
  folderUrl: string | undefined,
  meta: { reportId: string; kategori: string; subkategori: string },
): string {
  const template = String(format?.whatsappTemplate || format?.template || '').trim();
  const header = String(format?.whatsappHeader || '').trim();
  const footer = String(format?.whatsappFooter || '').trim();
  const photoText = folderUrl
    ? `*Dokumentasi (${photoCount} foto):*\n${folderUrl}`
    : `*Dokumentasi:* ${photoCount} foto (tautan folder belum tersedia)`;
  if (!template) return responseMessage(laporan, photoCount, folderUrl);
  const rendered = renderWaTemplate(template, {
    values,
    meta: {
      ...meta,
      jumlahFoto: String(photoCount),
      folderUrl: folderUrl || '',
      tanggalSubmit: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }),
    },
  });
  return [header, rendered.trim(), footer, photoText].filter(Boolean).join('\n\n');
}

function normalizePhotoLinks(value: unknown): PhotoLink[] {
  if (!Array.isArray(value)) return [];
  const links: PhotoLink[] = [];
  for (const item of value) {
    if (typeof item === 'string') {
      const link = item.trim();
      if (link) links.push({ link, namaFile: link.split('/').pop() || 'foto' });
      continue;
    }
    if (item && typeof item === 'object') {
      const v = item as Record<string, unknown>;
      const link = str(v.link || v.url, 500);
      if (!link) continue;
      links.push({
        link,
        namaFile: str(v.namaFile, 200) || link.split('/').pop() || 'foto',
        source: str(v.source, 20) || 'camera',
        meta: (v.meta as PhotoLink['meta']) ?? null,
        fileId: str(v.fileId, 200),
        folderId: str(v.folderId, 200),
        folderUrl: str(v.folderUrl, 500),
      });
    }
  }
  return links;
}

function describePhoto(photo: PhotoLink): string {
  const origin = photo.source === 'camera' ? 'kamera langsung' : 'galeri perangkat';
  const gps = photo.meta?.hasGps ? 'dengan koordinat GPS/watermark' : 'tanpa koordinat GPS';
  return `Dokumentasi ${origin}, ${gps}.`;
}

function resolveFormat(resolved: Awaited<ReturnType<typeof resolveSubcategory>>): DynamicFormatConfig | undefined {
  const raw = (resolved.subcategory as any)?.format as DynamicFormatConfig | undefined;
  if (!raw) return undefined;
  return {
    fields: Array.isArray(raw.fields) ? raw.fields : [],
    template: raw.template || '',
    stopLabels: raw.stopLabels,
    whatsappTemplate: raw.whatsappTemplate,
    whatsappHeader: raw.whatsappHeader,
    whatsappFooter: raw.whatsappFooter,
    version: raw.version,
  };
}

async function generateReportId(body: SadewaBody) {
  const resolved = await resolveSubcategory(str(body.data?.kategori, 120) || 'kebakaran');
  if (resolved.source === 'static' && !resolved.staticKey) throw new ApiError('Kategori/subkategori tidak dikenal.', 400, 'invalid_category');
  const storage = resolvedStorageConfig(resolved);
  const categoryCode = (storage.driveFolder || storage.reportSheet || 'LAPORAN').replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 16) || 'LAPORAN';
  const appsScriptUrl = process.env.APPS_SCRIPT_URL;
  if (appsScriptUrl) {
    try {
      const response = await fetch(appsScriptUrl, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'generateReportId', token: process.env.APPS_SCRIPT_TOKEN || '', data: { prefix: categoryCode, categoryCode } }),
        cache: 'no-store',
      });
      const result = await response.json().catch(() => ({} as any)) as { success?: boolean; reportId?: string; data?: { reportId?: string } };
      const reportId = result.reportId || result.data?.reportId;
      if (response.ok && result.success !== false && reportId) return ok({ reportId });
    } catch {}
  }
  const now = new Date();
  const stamp = `${String(now.getDate()).padStart(2,'0')}${String(now.getMonth()+1).padStart(2,'0')}${now.getFullYear()}-${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}${String(now.getSeconds()).padStart(2,'0')}`;
  return ok({ reportId: `${categoryCode}-${stamp}` });
}

async function uploadFoto(body: SadewaBody) {
  const foto = body.data?.foto;
  const dataUrl = typeof foto?.data === 'string' ? foto.data : '';
  assertImageDataUrl(dataUrl, 'foto');
  if (dataUrl.length > MAX_PHOTO_CHARS) throw new ApiError('Ukuran foto melebihi batas upload.', 413, 'payload_too_large');
  const source = foto?.source === 'camera' ? 'camera' : 'gallery';
  const mime = str(foto?.mime, 60) || 'image/jpeg';
  const total = clamp(Number(body.data?.jumlahTotal) || 1, 1, MAX_PHOTOS);
  const index = clamp(Number(body.data?.noFoto) || 1, 1, MAX_PHOTOS);
  const resolved = await resolveSubcategory(str(body.data?.kategori, 120) || 'kebakaran');
  if (resolved.source === 'static' && !resolved.staticKey) throw new ApiError('Kategori/subkategori tidak dikenal.', 400, 'invalid_category');
  const storage = resolvedStorageConfig(resolved);
  const dynamicFormat = resolveFormat(resolved);
  const laporan = str(body.data?.laporan, MAX_TEXT);
  const clientValues = body.data?.dynamicValues && typeof body.data.dynamicValues === 'object' ? body.data.dynamicValues : undefined;
  const parsed = (dynamicFormat?.fields?.length || dynamicFormat?.template || resolved.source === 'dynamic')
    ? parseDynamic(laporan, dynamicFormat || { fields: [], template: '' }, clientValues).parsed
    : parseReport(laporan);
  const reportDate = parseIndonesianDate((parsed as any).tanggal) ?? new Date();
  const fileName = buildPhotoFileName({
    source, date: reportDate,
    namaDanru: (parsed as any).namaDanru || (parsed as any).danru || (parsed as any).pelapor || '',
    index, total, extension: mimeToExt(mime),
  });
  const result = await uploadPhotoToDateFolder({
    folderMonth: formatMonthFolder(reportDate), folderDate: formatDateFolder(reportDate),
    category: storage.driveFolder || storage.displayName || str(body.data?.kategori, 60),
    driveFolder: storage.driveFolder, driveRootFolderId: storage.driveRootFolderId,
    reportId: str(body.data?.reportId, 100), idempotencyKey: str(body.data?.idempotencyKey, 160),
    fileName, mime, dataUrl,
  });
  return ok({ linkFile: result.linkFile, fileId: result.fileId, folderId: result.folderId, namaFile: result.fileName, folderUrl: result.folderUrl, noFoto: index, storage: result.storage });
}

async function submitLaporan(body: SadewaBody) {
  const laporan = str(body.data?.laporan, MAX_TEXT);
  if (!laporan) throw new ApiError('Teks laporan kosong. Lengkapi formulir lebih dulu.', 400, 'empty_report');
  const resolved = await resolveSubcategory(str(body.data?.kategori, 120) || 'kebakaran');
  if (resolved.source === 'static' && !resolved.staticKey) throw new ApiError('Kategori/subkategori tidak dikenal.', 400, 'invalid_category');
  const storage = resolvedStorageConfig(resolved);
  const format = resolveFormat(resolved) || { fields: [], template: '' };
  const useDynamic = Boolean(format.fields && format.fields.length > 0);
  const clientValues = body.data?.dynamicValues && typeof body.data.dynamicValues === 'object' ? body.data.dynamicValues : undefined;

  let parsed: any;
  let missingLabels: string[] = [];
  let dynamicValues: Record<string, string> | undefined;
  if (useDynamic) {
    const dyn = parseDynamic(laporan, format, clientValues);
    parsed = dyn.parsed;
    missingLabels = dyn.missing.map(m => m.label || m.key);
    dynamicValues = dyn.values;
  } else if (resolved.source === 'dynamic') {
    const dyn = parseDynamic(laporan, { fields: [], template: format.template || '' }, clientValues);
    parsed = dyn.parsed;
    missingLabels = [];
    dynamicValues = dyn.values;
  } else {
    parsed = parseReport(laporan);
    missingLabels = (parsed.missing || []).map((field: keyof typeof FIELD_LABELS) => FIELD_LABELS[field]);
    dynamicValues = clientValues
      ? Object.fromEntries(Object.entries(clientValues).map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : String(v ?? '')]))
      : undefined;
  }
  if (missingLabels.length) throw new ApiError(`Data laporan belum lengkap: ${missingLabels.join(', ')}.`, 400, 'incomplete_report');

  const links = normalizePhotoLinks(body.data?.linkFoto);
  if (!links.length || links.length > MAX_PHOTOS) throw new ApiError(`Jumlah foto harus antara 1 dan ${MAX_PHOTOS}.`, 400, 'invalid_photo_count');
  const folderUrl = str(body.data?.folderUrl, 500);
  const categoryCode = storage.reportSheet.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 16) || 'LAPORAN';
  const submitDate = new Date();
  // ID final selalu dibuat server-side; reportId dari client hanya referensi idempotency.
  const reportId = `SLK-${categoryCode}-${submitDate.getTime()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const isLegacySlug = resolved.staticKey === 'kebakaran' || resolved.staticKey === 'odnk';
  const useFormatColumns = Boolean(resolved.source === 'dynamic' && format.fields?.length && (storage.spreadsheetId || !isLegacySlug));
  const formatFields = useFormatColumns ? format.fields!.map((f: any) => ({ key: String(f.key), label: String(f.label || f.key) })) : undefined;
  if (!dynamicValues) {
    dynamicValues = (parsed as any)?.dynamic && typeof (parsed as any).dynamic === 'object' ? (parsed as any).dynamic : undefined;
  }

  // Fallback: isi field umum dari dynamicValues bila parser semantik tidak mengisi.
  const dv = (dynamicValues && typeof dynamicValues === 'object') ? dynamicValues as Record<string, any> : {};
  const dvGet = (...patterns: RegExp[]) => {
    for (const [k, v] of Object.entries(dv)) {
      const val = Array.isArray(v) ? v.join(', ') : String(v ?? '').trim();
      if (!val) continue;
      if (patterns.some(re => re.test(k))) return val;
    }
    for (const f of (format.fields || []) as any[]) {
      const key = String(f?.key || '');
      const label = String(f?.label || '');
      const valRaw = dv[key];
      const val = Array.isArray(valRaw) ? valRaw.join(', ') : String(valRaw ?? '').trim();
      if (!val) continue;
      if (patterns.some(re => re.test(label) || re.test(key))) return val;
    }
    return '';
  };
  const topLokasi = parsed.lokasi || dvGet(/^(lokasi|alamat|tempat|lokasi_kejadian)$/i, /lokasi|alamat|tempat/i);
  const topTanggal = parsed.tanggal || dvGet(/^(tanggal|tgl|hari_tanggal|tanggal_kejadian)$/i, /tanggal|tgl/i);
  const topWaktu = (parsed as any).waktu || parsed.waktuLaporanMasuk || dvGet(/^(waktu|jam|pukul|jam_kejadian|waktu_kejadian)$/i, /waktu|jam|pukul/i);
  const topPelapor = parsed.yangMelaporkan || parsed.namaDanru || parsed.danru || dvGet(/pelapor|petugas|yang_melapor|nama_pelapor|pelapor_petugas/i);
  const topKronologi = parsed.kronologi || dvGet(/kronolog|uraian_kejadian/i);
  const topTindakan = parsed.tindakan || dvGet(/tindakan|penanganan|upaya/i);
  const topKeterangan = parsed.keterangan || dvGet(/keterangan|catatan/i);

  const photoWithGps = links.find(p => (p.meta as any)?.hasGps && typeof (p.meta as any)?.lat === 'number' && typeof (p.meta as any)?.lng === 'number');
  const bodyLat = Number(body.data?.lat);
  const bodyLng = Number(body.data?.lng);
  const bodyGps = (Number.isFinite(bodyLat) && Number.isFinite(bodyLng) && Math.abs(bodyLat) <= 90 && Math.abs(bodyLng) <= 180)
    ? { lat: bodyLat, lng: bodyLng } : null;
  const parsedLat = Number(parsed.latitude);
  const parsedLng = Number(parsed.longitude);
  const lat = (photoWithGps?.meta as any)?.lat
    ?? (Number.isFinite(parsedLat) ? parsedLat : null)
    ?? bodyGps?.lat
    ?? null;
  const lng = (photoWithGps?.meta as any)?.lng
    ?? (Number.isFinite(parsedLng) ? parsedLng : null)
    ?? bodyGps?.lng
    ?? null;
  const hasGps = Number.isFinite(lat) && Number.isFinite(lng);
  const alamatFoto = (photoWithGps?.meta as any)?.address
    || (links.find(p => (p.meta as any)?.address)?.meta as any)?.address
    || str(body.data?.alamat, 500)
    || topLokasi
    || null;
  const waktuFoto = (photoWithGps?.meta as any)?.datetime || null;

  const parsedForSheet = { ...parsed, dynamic: dynamicValues || {} };
  await saveReportWithPhotos(
    { parsed: parsedForSheet, photos: links, folderUrl, kategori: body.data?.kategori, rawText: laporan, reportId },
    links.map(photo => ({
      idLaporan: reportId,
      kategori: body.data?.kategori,
      tanggal: topTanggal || parsed.tanggal || '',
      danru: parsed.namaDanru || parsed.danru || parsed.pelapor || topPelapor || '-',
      namaFile: photo.namaFile,
      source: photo.source || 'camera',
      meta: photo.meta,
      linkDrive: photo.link,
      fileId: photo.fileId,
      folderId: photo.folderId,
      folderUrl: photo.folderUrl || folderUrl,
      fallbackLat: hasGps ? lat ?? undefined : undefined,
      fallbackLng: hasGps ? lng ?? undefined : undefined,
      ket: describePhoto(photo),
    })),
    (resolved.source === 'dynamic')
      ? { reportSheet: storage.reportSheet, photoSheet: storage.photoSheet, narrativeSheet: storage.narrativeSheet, spreadsheetId: storage.spreadsheetId, formatFields, displayName: storage.displayName }
      : undefined,
  );

  const folderId = links.find(p => p.folderId)?.folderId || '';
  const sheetNames: any = { reportSheet: storage.reportSheet, photoSheet: storage.photoSheet, narrativeSheet: storage.narrativeSheet };
  if (storage.spreadsheetId) sheetNames.spreadsheetId = storage.spreadsheetId;
  await writeRekap({
    reportId,
    categoryId: storage.categoryId,
    subcategoryId: storage.subcategoryId,
    categoryName: (resolved as any).category?.name || storage.displayName,
    subcategoryName: storage.displayName,
    waktuSubmit: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }),
    tanggal: topTanggal || '',
    lokasi: topLokasi || '',
    waktu: topWaktu || '',
    pelapor: topPelapor || '',
    kronologi: topKronologi || '',
    tindakan: topTindakan || '',
    keterangan: topKeterangan || '',
    status: 'TERSIMPAN',
    folderDrive: folderUrl,
    folderId,
    jumlahFoto: links.length,
    photos: links.map(p => ({
      link: p.link || '', namaFile: p.namaFile || '', fileId: p.fileId || '', folderId: p.folderId || '',
      source: p.source || 'camera', meta: p.meta || null,
    })),
    rawText: laporan.slice(0, 15000),
    sheetNames,
    lat: hasGps ? lat : null,
    lng: hasGps ? lng : null,
    hasGps,
    alamatFoto,
    waktuFoto,
    googleMaps: parsed.googleMaps || (hasGps ? `https://www.google.com/maps?q=${lat},${lng}` : null),
    parsed: parsedForSheet,
    dynamicValues: dynamicValues || null,
    formatFields: formatFields || null,
    formatVersion: format.version ?? null,
    deleted: false,
  });

  const draftId = str(body.data?.draftId, 80);
  let draftRemoved = false;
  if (draftId) {
    const draft = await getDraft(draftId);
    if (draft.exists && draft.jumlahFoto === links.length) {
      await deleteDraft(draftId);
      draftRemoved = true;
    }
  }

  return ok({
    reportId,
    jumlahFoto: links.length,
    draftRemoved,
    ringkasan: { lokasi: topLokasi, hari: parsed.hari, tanggal: topTanggal, danru: parsed.danru, namaDanru: parsed.namaDanru },
    whatsapp: {
      message: buildWaMessage(
        format,
        dynamicValues || {},
        laporan,
        links.length,
        folderUrl,
        {
          reportId,
          kategori: String((resolved as any).category?.name || storage.displayName || ''),
          subkategori: String((resolved as any).subcategory?.name || storage.displayName || ''),
        },
      ),
      folderUrl,
      ready: true,
    },
  });
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(Math.round(value), min), max);
}

router.post('/', async (req, res) => {
  const r = await route(async () => {
    checkRateLimit(req as any, 'sadewa:post', 180, 60_000);
    const body = (req.body || {}) as SadewaBody;
    switch (body.action) {
      case 'generateReportId': checkRateLimit(req as any, 'sadewa:id', 30, 60_000); return generateReportId(body);
      case 'uploadFoto': checkRateLimit(req as any, 'sadewa:upload', 40, 60_000); return uploadFoto(body);
      case 'submitLaporan': checkRateLimit(req as any, 'sadewa:submit', 20, 60_000); return submitLaporan(body);
      default: throw new ApiError(`Aksi tidak dikenal: ${body.action || '(kosong)'}`, 400, 'unknown_action');
    }
  });
  if (r && typeof r.status === 'number' && r.body) res.status(r.status).json(r.body); else res.json(r);
});

export default router;
