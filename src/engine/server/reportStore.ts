/**
 * Penyimpanan laporan: Firestore sebagai sumber kebenaran, Sheet mengikuti.
 * Kegagalan Sheet tidak menggagalkan laporan; statusnya dicatat di `sheetSync`
 * dan dapat disinkronkan ulang dari menu Rekap.
 */
import crypto from 'crypto';
import { getFirestore } from './firebase';
import { withSheetsFallback } from './googleAuth';
import { ApiError } from './http';
import { removeReports, safeSheetTitle, syncReports, type SheetField, type SheetReport, type SheetsClient } from './reportSheet';

export const COLLECTION = 'sadewa_reports';
const LOCK_LEASE_MS = 45_000;
const LOCK_WAIT_MS = 25_000;
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface SheetSync { state: 'ok' | 'failed'; at: number; error?: string | null }

/* ── ID laporan idempoten ──────────────────────────────────────── */

const hash = (value: string) => crypto.createHash('sha256').update(value).digest('hex');

/**
 * ID diturunkan dari kunci acak milik satu sesi kirim. Retry memakai kunci yang
 * sama sehingga menghasilkan ID yang sama, bukan laporan ganda.
 */
export function reportIdFrom(prefix: string, submissionKey: string): string {
  const code = prefix.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 16) || 'LAPORAN';
  const digest = hash(submissionKey);
  const startedAt = Number(/^(\d{13})\./.exec(submissionKey)?.[1]);
  const plausible = Math.abs(Date.now() - startedAt) < 7 * 86_400_000;
  return `SLK-${code}-${plausible ? `${startedAt}-${digest.slice(0, 6)}` : digest.slice(0, 16)}`.toUpperCase();
}

const uploadSecret = () => hash([process.env.APPS_SCRIPT_TOKEN, process.env.FIREBASE_SERVICE_ACCOUNT, process.env.GOOGLE_SERVICE_ACCOUNT_JSON].join('|'));

/** Tanda tangan agar klien tidak bisa mengarahkan unggahan ke folder Drive lain. */
export function signFolder(reportId: string, folderId: string): string {
  return crypto.createHmac('sha256', uploadSecret()).update(`${reportId}|${folderId}`).digest('hex');
}
export function verifyFolder(reportId: string, folderId: string, signature: string): boolean {
  const expected = Buffer.from(signFolder(reportId, folderId));
  const given = Buffer.from(signature);
  return expected.length === given.length && crypto.timingSafeEqual(expected, given);
}

/* ── Firestore ─────────────────────────────────────────────────── */

export function clean(value: any): any {
  if (value === null || value === undefined) return null;
  if (Array.isArray(value)) return value.map(clean);
  if (typeof value !== 'object' || value instanceof Date) return value;
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => [k, clean(v)]));
}

/** Simpan laporan baru, atau lanjutkan kiriman yang sama bila ini retry. */
export async function saveReport(entry: Record<string, any>, submissionKey: string): Promise<Record<string, any>> {
  const db = getFirestore();
  const ref = db.collection(COLLECTION).doc(entry.reportId);
  const submissionHash = hash(submissionKey);
  return db.runTransaction(async tx => {
    const current = (await tx.get(ref)).data();
    if (current && current.submissionHash !== submissionHash) throw new ApiError('ID laporan sudah dipakai. Kirim ulang laporan.', 409, 'duplicate_report');
    // Sudah diolah admin: retry yang terlambat tidak boleh menimpa hasil edit atau penghapusan.
    if (current && (current.updatedBy || current.deleted)) return current;
    const data = clean({ ...entry, submissionHash, updatedAt: Date.now(), createdAt: current?.createdAt ?? Date.now() });
    tx.set(ref, data);
    return data;
  });
}

/* ── Sinkronisasi Sheet ────────────────────────────────────────── */

const toMillis = (value: any): number =>
  typeof value?.toMillis === 'function' ? value.toMillis() : (Number(value) || Date.now());

const asText = (value: any): string => (Array.isArray(value) ? value.join(', ') : String(value ?? ''));

export function spreadsheetIdOf(doc: Record<string, any>): string {
  return String(doc.sheetNames?.spreadsheetId || process.env.GOOGLE_SHEET_ID || process.env.SPREADSHEET_ID || '').trim();
}

/** Bentuk data Sheet dari dokumen. `fields` = format subkategori terkini bila tersedia. */
export function toSheetReport(doc: Record<string, any>, fields?: SheetField[]): SheetReport {
  const raw = doc.dynamicValues || doc.parsed?.dynamic || {};
  const values = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, asText(v)]));
  const known: SheetField[] = fields?.length ? fields
    : doc.formatFields?.length ? doc.formatFields
      : Object.keys(values).map(key => ({ key, label: key }));
  const name = String(doc.subcategoryName || doc.categoryName || 'LAPORAN').toUpperCase();
  const names = doc.sheetNames || {};
  const coordinate = (v: any) => (v !== null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null);
  return {
    reportId: String(doc.reportId),
    submittedAt: toMillis(doc.createdAt),
    categoryName: String(doc.categoryName || ''),
    subcategoryName: String(doc.subcategoryName || ''),
    fields: known.map(f => ({ key: String(f.key), label: String(f.label || f.key), type: f.type })),
    values,
    photos: Array.isArray(doc.photos) ? doc.photos : [],
    folderUrl: String(doc.folderDrive || ''),
    rawText: String(doc.rawText || ''),
    lat: coordinate(doc.lat),
    lng: coordinate(doc.lng),
    sheetNames: {
      reportSheet: safeSheetTitle(names.reportSheet, name),
      photoSheet: safeSheetTitle(names.photoSheet, `DOKUMENTASI ${name}`),
      narrativeSheet: safeSheetTitle(names.narrativeSheet, `NARASI ${name}`),
    },
  };
}

/**
 * Kunci lintas instance (SADEWA dan SADEWA Admin). Nomor baris dibaca sebelum
 * ditulis, jadi dua proses bersamaan tanpa kunci bisa menghapus baris yang salah.
 */
async function withSheetLock<T>(spreadsheetId: string, task: () => Promise<T>): Promise<T> {
  const ref = getFirestore().collection('sadewa_locks').doc(`sheet-${spreadsheetId}`);
  const owner = crypto.randomUUID();
  const deadline = Date.now() + LOCK_WAIT_MS;
  for (;;) {
    const acquired = await getFirestore().runTransaction(async tx => {
      const held = (await tx.get(ref)).data();
      if (held && held.until > Date.now()) return false;
      tx.set(ref, { owner, until: Date.now() + LOCK_LEASE_MS });
      return true;
    });
    if (acquired) break;
    if (Date.now() > deadline) throw new Error('Spreadsheet sedang dipakai proses lain.');
    await sleep(250 + Math.random() * 350);
  }
  try {
    return await task();
  } finally {
    await getFirestore().runTransaction(async tx => {
      if ((await tx.get(ref)).data()?.owner === owner) tx.delete(ref);
    }).catch(() => { /* lease kedaluwarsa sendiri */ });
  }
}

function isTransient(error: any): boolean {
  const status = Number(error?.code || error?.status || error?.response?.status);
  return status === 429 || status >= 500 || /ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket hang up|network/i.test(String(error?.message || error?.code));
}

/** Seluruh operasi diulang dari pembacaan awal, sehingga retry tetap idempoten. */
function onSheet<T>(spreadsheetId: string, task: (client: SheetsClient) => Promise<T>): Promise<T> {
  return withSheetLock(spreadsheetId, async () => {
    for (let attempt = 0; ; attempt += 1) {
      try {
        return await withSheetsFallback(client => task(client as unknown as SheetsClient));
      } catch (error) {
        if (attempt >= 2 || !isTransient(error)) throw error;
        await sleep(700 * 2 ** attempt + Math.random() * 300);
      }
    }
  });
}

const reason = (error: any) => String(error?.response?.data?.error?.message || error?.message || error).slice(0, 300);

/** Sinkronkan dokumen satu spreadsheet lalu catat hasilnya di Firestore. Tidak melempar error. */
export async function syncToSheet(docs: { doc: Record<string, any>; fields?: SheetField[] }[]): Promise<SheetSync> {
  if (!docs.length) return { state: 'ok', at: Date.now(), error: null };
  const spreadsheetId = spreadsheetIdOf(docs[0].doc);
  let result: SheetSync;
  try {
    if (!spreadsheetId) throw new Error('GOOGLE_SHEET_ID belum dikonfigurasi.');
    await onSheet(spreadsheetId, client => syncReports(client, spreadsheetId, docs.map(d => toSheetReport(d.doc, d.fields))));
    result = { state: 'ok', at: Date.now(), error: null };
  } catch (error) {
    console.error('[sheet] sinkron gagal:', reason(error));
    result = { state: 'failed', at: Date.now(), error: reason(error) };
  }
  const db = getFirestore();
  const batch = db.batch();
  for (const { doc } of docs) batch.update(db.collection(COLLECTION).doc(String(doc.docId || doc.reportId)), { sheetSync: result });
  await batch.commit().catch(error => console.error('[sheet] status sinkron gagal dicatat:', reason(error)));
  return result;
}

export async function removeFromSheet(doc: Record<string, any>): Promise<{ ok: boolean; deleted: number; message?: string }> {
  const spreadsheetId = spreadsheetIdOf(doc);
  if (!spreadsheetId) return { ok: false, deleted: 0, message: 'GOOGLE_SHEET_ID belum dikonfigurasi.' };
  const ids = [doc.reportId, doc.idLaporan, doc.docId].map(v => String(v || '').trim()).filter(Boolean);
  try {
    return { ok: true, deleted: await onSheet(spreadsheetId, client => removeReports(client, spreadsheetId, ids)) };
  } catch (error) {
    console.error('[sheet] hapus baris gagal:', reason(error));
    return { ok: false, deleted: 0, message: reason(error) };
  }
}
