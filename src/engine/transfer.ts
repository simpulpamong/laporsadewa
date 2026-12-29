/**
 * Mesin kirim laporan di sisi klien: unggah paralel dengan progres byte yang
 * sebenarnya, retry, dan kiriman idempoten. Dipakai SADEWA dan SADEWA Admin.
 */

export class RequestError extends Error {
  constructor(message: string, readonly code?: string, readonly status = 0) {
    super(message);
    this.name = 'RequestError';
  }
}

interface PostOptions {
  headers?: Record<string, string>;
  timeout?: number;
  /** Pecahan body yang sudah keluar dari perangkat, 0 sampai 1. */
  onUpload?: (fraction: number) => void;
}

/** POST JSON lewat XHR; `fetch` belum menyediakan progres unggah. */
function postJson<T>(url: string, body: unknown, { headers, timeout = 70_000, onUpload }: PostOptions = {}): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.timeout = timeout * (isSlowNetwork() ? 2 : 1);
    xhr.setRequestHeader('Content-Type', 'application/json');
    for (const [name, value] of Object.entries(headers || {})) {
      if (name.toLowerCase() !== 'content-type') xhr.setRequestHeader(name, value);
    }
    xhr.upload.onprogress = event => { if (event.lengthComputable) onUpload?.(event.loaded / event.total); };
    xhr.upload.onload = () => onUpload?.(1);
    xhr.onload = () => {
      let payload: any = null;
      try { payload = JSON.parse(xhr.responseText); } catch { /* halaman error dari proxy */ }
      if (xhr.status >= 200 && xhr.status < 300 && payload && payload.success !== false) resolve(payload as T);
      else reject(new RequestError(payload?.message || `Permintaan gagal (${xhr.status}).`, payload?.code, xhr.status));
    };
    xhr.onerror = () => reject(new RequestError('Tidak dapat menghubungi server. Periksa koneksi internet.', 'network'));
    xhr.ontimeout = () => reject(new RequestError('Koneksi terlalu lama, coba lagi.', 'timeout'));
    xhr.send(JSON.stringify(body));
  });
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/** Kesalahan validasi (4xx) tidak diulang, kecuali pembatasan laju. */
async function withRetry<T>(task: () => Promise<T>, attempts = 3): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      const status = error instanceof RequestError ? error.status : 0;
      if (attempt >= attempts || (status >= 400 && status < 500 && status !== 429)) throw error;
      await sleep((status === 429 ? 6_000 : 900) * attempt + Math.random() * 400);
    }
  }
}

function connection(): { effectiveType?: string; saveData?: boolean } {
  return (typeof navigator !== 'undefined' && (navigator as any).connection) || {};
}
const isSlowNetwork = () => /2g|3g/.test(connection().effectiveType || '') || Boolean(connection().saveData);

/* ── Progres ───────────────────────────────────────────────────── */

export interface TransferProgress { percent: number; step: number; sub: string }

const FRAME_MS = 50;
const PREPARE_END = 6;
const UPLOAD_END = 88;

/**
 * Meter progres. Target dihitung dari byte terkirim dan foto yang selesai; saat
 * menunggu server ia mendekati batas tahap secara melambat. Nilai tampil
 * mengejar target dengan halus dan tidak pernah mundur atau melompat.
 */
function createMeter(render: (progress: TransferProgress) => void) {
  let target = 0; let shown = 0; let step = 0; let sub = '';
  let last = performance.now();
  let estimate: (() => number) | null = null;
  let inertia = 280;
  // Interval, bukan requestAnimationFrame: tetap berjalan saat tab di latar belakang.
  const timer = setInterval(() => {
    const now = performance.now();
    if (estimate) target = Math.max(target, estimate());
    shown += (target - shown) * (1 - Math.exp(-(now - last) / inertia));
    last = now;
    render({ percent: shown, step, sub });
  }, FRAME_MS);
  return {
    phase(nextStep: number, text: string, next: () => number) { step = nextStep; sub = text; estimate = next; },
    label(text: string) { sub = text; },
    async finish(nextStep: number, text: string) {
      step = nextStep; sub = text; estimate = null; target = 100;
      inertia = 70; // hasil sudah pasti: tutup cepat, jangan menahan pengguna
      while (shown < 99.5) await sleep(FRAME_MS);
      clearInterval(timer);
      render({ percent: 100, step, sub });
    },
    stop() { clearInterval(timer); },
  };
}

/** Kurva waktu tunggu server: cepat di awal, mendekati 1 tanpa pernah menyentuhnya. */
const waiting = (since: number, typicalMs: number) => 1 - Math.exp(-(performance.now() - since) / typicalMs);

/** Kerjakan foto secara paralel. Berhenti mengambil foto baru setelah ada yang gagal, lalu lempar kegagalannya. */
async function eachPhoto<T>(items: T[], task: (item: T, index: number) => Promise<void>): Promise<void> {
  let cursor = 0; let failure: unknown = null;
  const worker = async () => {
    while (cursor < items.length && !failure) {
      const index = cursor++;
      try { await task(items[index], index); } catch (error) { failure ??= error; }
    }
  };
  await Promise.all(Array.from({ length: Math.min(isSlowNetwork() ? 2 : 4, items.length) }, worker));
  if (failure) throw failure;
}

/* ── Kirim laporan ─────────────────────────────────────────────── */

export interface TransferPhoto {
  id: string; data: string; mime: string; source: 'camera' | 'gallery';
  meta: { hasGps: boolean; lat: number | null; lng: number | null; datetime: string | null; address: string | null };
}
export interface TransferReport {
  kategori: string; laporan: string; dynamicValues?: Record<string, unknown>;
  alamat?: string; lat?: number | string; lng?: number | string; draftId?: string | null;
  /** Versi format yang sedang tampil, agar laporan tetap sah walau admin menggantinya di tengah pengisian. */
  formatVersion?: number;
}
export interface TransferResult {
  reportId: string; jumlahFoto: number; draftRemoved: boolean; sheet: 'ok' | 'failed';
  whatsapp: { message: string; folderUrl: string };
}
interface UploadedPhoto { link: string; namaFile: string; fileId: string; folderId: string; source: string; meta: TransferPhoto['meta']; folderUrl: string }

interface Submission { key: string; kategori: string; photoIds: string[] }
const SUBMISSION_KEY = 'sadewa:submission';
let current: Submission | null = null;
const finished = new Map<string, UploadedPhoto>();

/**
 * Kunci bertahan selama laporan yang sama belum berhasil terkirim, termasuk
 * setelah halaman dimuat ulang. Laporan lain (tidak berbagi satu foto pun)
 * selalu mendapat kunci baru sehingga tidak menimpa laporan sebelumnya.
 */
function submissionFor(kategori: string, photoIds: string[]): string {
  if (!current) {
    try { current = JSON.parse(sessionStorage.getItem(SUBMISSION_KEY) || 'null'); } catch { /* sesi rusak atau diblokir */ }
  }
  const same = current?.kategori === kategori && current.photoIds.some(id => photoIds.includes(id));
  const random = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  if (!same) finished.clear();
  current = { key: same ? current!.key : `${Date.now()}.${random()}`, kategori, photoIds };
  try { sessionStorage.setItem(SUBMISSION_KEY, JSON.stringify(current)); } catch { /* mode privat */ }
  return current.key;
}

function clearSubmission() {
  current = null;
  finished.clear();
  try { sessionStorage.removeItem(SUBMISSION_KEY); } catch { /* mode privat */ }
}

const megabytes = (chars: number) => (chars * 0.75 / 1_048_576).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export async function sendReport(
  endpoint: string,
  report: TransferReport,
  photos: TransferPhoto[],
  onProgress: (progress: TransferProgress) => void,
  headers?: Record<string, string>,
): Promise<TransferResult> {
  const submissionKey = submissionFor(report.kategori, photos.map(p => p.id));
  const base = { ...report, submissionKey };
  const post = <T>(action: string, data: object, options: PostOptions = {}) =>
    withRetry(() => postJson<T>(endpoint, { action, data: { ...base, ...data } }, { headers, ...options }));
  const meter = createMeter(onProgress);

  try {
    // Tahap 1: ID dan folder.
    const preparedAt = performance.now();
    meter.phase(0, 'Menyiapkan folder laporan…', () => PREPARE_END * waiting(preparedAt, 1_200));
    const folder = await post<{ reportId: string; folderId: string; folderToken: string }>('generateReportId', {}, { timeout: 40_000 });

    // Tahap 2: foto. Bobot tiap foto sebanding ukurannya.
    const total = photos.reduce((sum, p) => sum + p.data.length, 0) || 1;
    const states = photos.map(() => ({ sent: 0, waitingSince: 0, done: false }));
    const fractionOf = (s: typeof states[number]) =>
      (s.done ? 1 : 0.6 * s.sent + (s.waitingSince ? 0.36 * waiting(s.waitingSince, 2_200) : 0));
    const describe = () => {
      const done = states.filter(s => s.done).length;
      const sent = photos.reduce((sum, p, i) => sum + p.data.length * (states[i].done ? 1 : states[i].sent), 0);
      meter.label(sent >= total && done < photos.length
        ? `Menyimpan foto ke Drive… ${done} dari ${photos.length} selesai`
        : `Mengunggah foto · ${done} dari ${photos.length} selesai · ${megabytes(sent)} dari ${megabytes(total)} MB`);
    };
    meter.phase(1, 'Mengunggah foto…', () => PREPARE_END + (UPLOAD_END - PREPARE_END)
      * photos.reduce((sum, p, i) => sum + (p.data.length / total) * fractionOf(states[i]), 0));

    const uploaded: UploadedPhoto[] = new Array(photos.length);
    await eachPhoto(photos, async (photo, index) => {
      const state = states[index];
      const cacheKey = `${submissionKey}:${photo.id}:${photo.data.length}:${photo.data.slice(-32)}`;
      const cached = finished.get(cacheKey);
      uploaded[index] = cached ? { ...cached, meta: photo.meta } : await withRetry(async () => {
        state.sent = 0; state.waitingSince = 0;
        const result = await postJson<{ linkFile: string; namaFile: string; fileId: string; folderId: string; folderUrl: string }>(endpoint, {
          action: 'uploadFoto',
          data: {
            ...base, noFoto: index + 1, reportId: folder.reportId, folderId: folder.folderId, folderToken: folder.folderToken,
            foto: { data: photo.data, mime: photo.mime, source: photo.source },
          },
        }, {
          headers, timeout: 80_000,
          onUpload: fraction => {
            state.sent = fraction;
            if (fraction >= 1 && !state.waitingSince) state.waitingSince = performance.now();
            describe();
          },
        });
        return { link: result.linkFile, namaFile: result.namaFile, fileId: result.fileId, folderId: result.folderId, folderUrl: result.folderUrl, source: photo.source, meta: photo.meta };
      });
      finished.set(cacheKey, uploaded[index]);
      state.done = true;
      describe();
    });

    // Tahap 3: database dan Sheet.
    const savedAt = performance.now();
    meter.phase(2, 'Menyimpan laporan dan memperbarui Spreadsheet…', () => UPLOAD_END + (99 - UPLOAD_END) * waiting(savedAt, 2_500));
    const result = await post<TransferResult>('submitLaporan', {
      reportId: folder.reportId, linkFoto: uploaded, folderUrl: uploaded.find(p => p.folderUrl)?.folderUrl || '',
    }, { timeout: 75_000 });
    clearSubmission();
    await meter.finish(3, 'Laporan tersimpan');
    return result;
  } finally {
    meter.stop();
  }
}

/** Kirim satu foto untuk laporan yang sudah tersimpan. Tidak diulang otomatis karena menambah foto tidak idempoten. */
export async function sendPhoto<T>(endpoint: string, body: object, onProgress: (percent: number) => void, headers?: Record<string, string>): Promise<T> {
  const meter = createMeter(({ percent }) => onProgress(percent));
  let sent = 0; let since = 0;
  meter.phase(0, '', () => 55 * sent + (since ? 42 * waiting(since, 3_500) : 0));
  try {
    const result = await postJson<T>(endpoint, body, { headers, onUpload: fraction => { sent = fraction; if (fraction >= 1) since ||= performance.now(); } });
    await meter.finish(1, '');
    return result;
  } finally {
    meter.stop();
  }
}

/* ── Draft ─────────────────────────────────────────────────────── */

export interface DraftInput {
  draftId?: string | null; teks: string; label: string; kategori: string; dynamicValues: Record<string, string>;
  lat?: number | null; lng?: number | null; alamat?: string | null;
}
export type DraftPhoto = TransferPhoto & { sizeKB: number };
export interface LoadedDraft {
  draftId: string; teks: string; dynamicValues: Record<string, string> | null;
  lat: number | null; lng: number | null; alamat: string | null; kategori: string | null;
  photos: { data: string; mime: string; source: 'camera' | 'gallery'; sizeKB: number; meta: TransferPhoto['meta'] }[];
}

const DRAFT_SCOPE = 'sadewa';
/** Kunci dari isi foto, sehingga menyimpan ulang tidak mengunggah foto yang sama. */
const draftPhotoKey = (photo: DraftPhoto) => `${photo.sizeKB}-${photo.data.length}-${photo.data.slice(-24)}`;

/** Simpan draft ke server. Draft aktif diperbarui di tempat; foto yang sudah ada tidak dikirim ulang. */
export async function sendDraft(
  endpoint: string, draft: DraftInput, photos: DraftPhoto[],
  onProgress: (progress: TransferProgress) => void, headers?: Record<string, string>,
): Promise<string> {
  const meter = createMeter(onProgress);
  try {
    const startedAt = performance.now();
    meter.phase(0, 'Membuat draft di server…', () => 10 * waiting(startedAt, 900));
    const { draftId } = await withRetry(() => postJson<{ draftId: string }>(endpoint, {
      ...draft, draftId: draft.draftId || undefined, action: 'create', scope: DRAFT_SCOPE, photoKeys: photos.map(draftPhotoKey),
    }, { headers, timeout: 30_000 }));

    const total = photos.reduce((sum, p) => sum + p.data.length, 0) || 1;
    const sent = photos.map(() => 0);
    let done = 0;
    const describe = () => meter.label(`Mengunggah foto · ${done} dari ${photos.length} selesai`);
    meter.phase(1, 'Mengunggah foto…', () => 10 + 86 * photos.reduce((sum, p, i) => sum + (p.data.length / total) * sent[i], 0));
    await eachPhoto(photos, async (photo, index) => {
      await withRetry(() => postJson(endpoint, {
        action: 'append', scope: DRAFT_SCOPE, draftId, photoKey: draftPhotoKey(photo), sizeKB: photo.sizeKB,
        foto: { data: photo.data, mime: photo.mime, source: photo.source }, exifMeta: photo.meta,
      }, { headers, onUpload: fraction => { sent[index] = Math.max(sent[index], fraction * 0.8); } }));
      sent[index] = 1; done += 1;
      describe();
    });
    await meter.finish(2, 'Draft tersimpan');
    return draftId;
  } finally {
    meter.stop();
  }
}

/** Muat draft beserta isi fotonya. Draft tetap ada di server sampai laporannya terkirim. */
export async function fetchDraft(
  endpoint: string, draftId: string, onProgress: (progress: TransferProgress) => void, headers?: Record<string, string>,
): Promise<LoadedDraft> {
  const meter = createMeter(onProgress);
  try {
    const startedAt = performance.now();
    meter.phase(0, 'Mencari draft…', () => 12 * waiting(startedAt, 900));
    const draft = await withRetry(() => postJson<Omit<LoadedDraft, 'photos'> & { photos: any[] }>(endpoint, { action: 'load', draftId }, { headers, timeout: 30_000 }));
    const contents: string[] = new Array(draft.photos.length);
    let done = 0;
    meter.phase(1, 'Mengunduh foto…', () => 12 + 84 * (done / (draft.photos.length || 1)));
    await eachPhoto(draft.photos, async (photo, index) => {
      contents[index] = await downloadPhoto(photo.url);
      done += 1;
      meter.label(`Mengunduh foto · ${done} dari ${draft.photos.length} selesai`);
    });
    await meter.finish(2, 'Draft dimuat');
    return {
      ...draft,
      photos: draft.photos.map((photo, index) => ({
        data: contents[index], mime: photo.mime || 'image/jpeg', source: photo.source === 'camera' ? 'camera' : 'gallery', sizeKB: Number(photo.sizeKB) || 0,
        meta: {
          hasGps: Boolean(photo.exifMeta?.hasGps), lat: photo.exifMeta?.lat ?? null, lng: photo.exifMeta?.lng ?? null,
          datetime: photo.exifMeta?.datetime || null, address: photo.exifMeta?.address || null,
        },
      })),
    };
  } finally {
    meter.stop();
  }
}

/** Unduh foto draft dari penyimpanan awan menjadi data URL. */
async function downloadPhoto(url: string): Promise<string> {
  return withRetry(async () => {
    const response = await fetch(url);
    if (!response.ok) throw new RequestError('Foto draft gagal diunduh.', 'draft_photo', response.status);
    const blob = await response.blob();
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new RequestError('Foto draft tidak dapat dibaca.', 'draft_photo'));
      reader.readAsDataURL(blob);
    });
  });
}
