import { Readable } from 'stream';
import { getMainFolderId, withDriveFallback } from './googleAuth';


const FOLDER_MIME = 'application/vnd.google-apps.folder';
const APPS_SCRIPT_TIMEOUT_MS = 90_000;

function getDeveloperEmail(): string {
  return process.env.DEVELOPER_EMAIL || '';
}

/**
 * Cache folder per instance server.
 * Peta `folderPending` mencegah belasan request paralel membuat folder kembar
 * saat beberapa foto diunggah bersamaan.
 */
const folderCache = new Map<string, string>();
const folderPending = new Map<string, Promise<string>>();

/** Beri akses publik agar hasil bisa dipratinjau tanpa login. */
async function shareReader(fileId: string): Promise<void> {
  try {
    await withDriveFallback(drive =>
      drive.permissions.create({
        fileId,
        supportsAllDrives: true,
        resource: { role: 'reader', type: 'anyone' },
      } as never),
    );
  } catch (error) {
    console.warn('[drive] gagal memberi akses reader', fileId, (error as Error).message);
  }
}

async function shareDeveloper(fileId: string): Promise<void> {
  const email = getDeveloperEmail();
  if (!email) return;
  try {
    await withDriveFallback(drive =>
      drive.permissions.create({
        fileId,
        supportsAllDrives: true,
        resource: { role: 'writer', type: 'user', emailAddress: email },
      } as never),
    );
  } catch (error) {
    console.warn('[drive] gagal berbagi folder ke developer', (error as Error).message);
  }
}

async function createSharedFolder(parentId: string, name: string): Promise<string> {
  const folder = await withDriveFallback(drive =>
    drive.files.create({
      supportsAllDrives: true,
      requestBody: { name, mimeType: FOLDER_MIME, parents: [parentId] },
      fields: 'id,permissionIds',
    }),
  );

  const folderId = folder.data.id!;
  // Izin diwarisi dari folder induk; bagikan ulang hanya bila induknya belum publik.
  if (!folder.data.permissionIds?.includes('anyoneWithLink')) {
    await Promise.all([shareReader(folderId), shareDeveloper(folderId)]);
  }
  return folderId;
}

/**
 * Ambil folder anak, buat bila belum ada.
 * Aman dipanggil bersamaan: permintaan paralel berbagi satu promise.
 */
function getOrCreateFolder(parentId: string, name: string): Promise<string> {
  const key = `${parentId}::${name}`;
  const cached = folderCache.get(key);
  if (cached) return Promise.resolve(cached);

  const pending = folderPending.get(key);
  if (pending) return pending;

  const task = (async () => {
    const escaped = name.replace(/'/g, "\\'");
    const listed = await withDriveFallback(drive =>
      drive.files.list({
        q: `'${parentId}' in parents and name = '${escaped}' and mimeType = '${FOLDER_MIME}' and trashed = false`,
        fields: 'files(id)',
        spaces: 'drive',
        supportsAllDrives: true,
        includeItemsFromAllDrives: true,
        pageSize: 1,
      } as never),
    );

    const found = listed.data.files?.[0]?.id;
    if (found) {
      folderCache.set(key, found);
      return found;
    }

    const created = await createSharedFolder(parentId, name);
    folderCache.set(key, created);
    return created;
  })().finally(() => {
    folderPending.delete(key);
  });

  folderPending.set(key, task);
  return task;
}

interface UploadResult {
  linkFile: string;
  fileId: string;
  folderId: string;
  folderUrl: string;
  fileName: string;
  storage: 'apps-script' | 'next';
}

interface UploadOptions {
  folderMonth: string;
  folderDate: string;
  category?: string;
  reportId?: string;
  /** Nama unik per isi foto: retry menemukan berkas yang sama alih-alih menggandakannya. */
  fileName: string;
  mime: string;
  /** Data URL berisi foto. */
  dataUrl: string;
  /** Override nama folder kategori/subkategori (dinamis dari Firestore/app). */
  driveFolder?: string;
  /** Root folder Drive per-kategori/sub (dari admin). Fallback ke env global. */
  driveRootFolderId?: string;
  /** Folder laporan yang sudah disiapkan; melewati pencarian folder per foto. */
  folderId?: string;
}

const folderUrlOf = (id: string) => `https://drive.google.com/drive/folders/${id}`;

/** Siapkan folder laporan sekali sebelum foto diunggah paralel (mencegah folder kembar). */
export async function prepareReportFolder(options: Omit<UploadOptions, 'fileName' | 'mime' | 'dataUrl'>): Promise<{ folderId: string; folderUrl: string }> {
  const folderId = await resolveUploadFolder(options);
  return { folderId, folderUrl: folderUrlOf(folderId) };
}

/**
 * Unggah satu foto ke Drive dan kembalikan link publik + link folder.
 *
 * Apps Script menjadi jalur upload utama bila dikonfigurasi. Drive API hanya
 * digunakan bila Apps Script memang tidak dikonfigurasi.
 */
export async function uploadPhotoToDateFolder(options: UploadOptions): Promise<UploadResult> {
  const appsScriptUrl = process.env.APPS_SCRIPT_URL;
  return appsScriptUrl ? uploadViaAppsScript(appsScriptUrl, options) : uploadViaDriveApi(options);
}

async function resolveUploadFolder(options: Omit<UploadOptions, 'fileName' | 'mime' | 'dataUrl'>): Promise<string> {
  if (options.folderId) return options.folderId;
  let parent = options.driveRootFolderId || getMainFolderId();
  const catFolder = options.driveFolder || (options.category ? String(options.category).replace(/[^A-Za-z0-9_-]+/g, '_').toUpperCase() : '');
  if (catFolder) parent = await getOrCreateFolder(parent, catFolder);
  parent = await getOrCreateFolder(parent, options.folderMonth);
  parent = await getOrCreateFolder(parent, options.folderDate);
  if (options.reportId) parent = await getOrCreateFolder(parent, options.reportId);
  return parent;
}

async function uploadViaAppsScript(
  endpoint: string,
  options: UploadOptions,
): Promise<UploadResult> {
  const comma = options.dataUrl.indexOf(',');
  const base64 = comma >= 0 ? options.dataUrl.slice(comma + 1) : options.dataUrl;

  // Biarkan Apps Script resolve folder (menggunakan izin/script properties miliknya).
  // Hindari resolve via Drive API di sisi Next.js saat Apps Script tersedia (mencegah gagal
  // karena kredensial Next.js tidak punya akses ke folder ID tertentu).
  let preResolvedFolderId = '';
  try { preResolvedFolderId = await resolveUploadFolder(options); } catch (error) {
    console.warn('[drive] folder disiapkan Apps Script:', (error as Error).message);
  }
  const rootFolderId = options.driveRootFolderId || process.env.GOOGLE_DRIVE_FOLDER_ID || process.env.FOLDER_UTAMA_ID || undefined;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), APPS_SCRIPT_TIMEOUT_MS);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'upload',
        token: process.env.APPS_SCRIPT_TOKEN || '',
        driveFolder: options.driveFolder || options.category || '',
        category: options.category || '',
        date: options.folderDate,
        reportId: options.reportId || '',
        folderId: preResolvedFolderId || undefined,
        // Apps Script membaca root dari `data`, bukan dari level atas.
        data: { rootFolderId },
        fileData: { content: base64, mimeType: options.mime, name: options.fileName },
      }),
      signal: controller.signal,
      cache: 'no-store',
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(
        `Apps Script gagal (status ${response.status})${detail ? `: ${detail.slice(0, 160)}` : ''}`,
      );
    }

    const result = (await response.json()) as {
      success?: boolean;
      message?: string;
      url?: string;
      linkFile?: string;
      folderUrl?: string;
      fileId?: string;
      folderId?: string;
    };

    if (result?.success === false) {
      throw new Error(result.message || 'Apps Script menolak unggahan.');
    }

    const linkFile = result.url || result.linkFile || '';
    const folderUrl = result.folderUrl || '';
    if (!linkFile) throw new Error('Apps Script tidak mengembalikan URL berkas.');
    if (!folderUrl) throw new Error('Apps Script tidak mengembalikan URL folder.');

    return { linkFile, fileId: result.fileId || '', folderId: result.folderId || '', folderUrl, fileName: options.fileName, storage: 'apps-script' };
  } finally {
    clearTimeout(timer);
  }
}

/** Pesan yang bisa ditindaklanjuti saat service account kehabisan kuota Drive. */
function describeDriveAuthError(error: unknown): never {
  const message = String((error as Error)?.message || error);
  if (/do not have storage quota|shared drives/i.test(message)) {
    const hasOAuth = Boolean(
      process.env.GOOGLE_CLIENT_ID &&
        process.env.GOOGLE_CLIENT_SECRET &&
        process.env.GOOGLE_REFRESH_TOKEN,
    );
    throw new Error(
      hasOAuth
        ? 'Akun Google yang dipakai tidak punya kuota penyimpanan Drive. Gunakan akun berbayar atau folder Shared Drive.'
        : 'Service account tidak punya kuota penyimpanan Drive. Isi GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, dan GOOGLE_REFRESH_TOKEN agar upload memakai akun Anda sendiri.',
    );
  }
  throw error;
}

async function uploadViaDriveApi(options: UploadOptions): Promise<UploadResult> {
  const reportFolderId = await resolveUploadFolder(options);

  const comma = options.dataUrl.indexOf(',');
  const base64 = comma >= 0 ? options.dataUrl.slice(comma + 1) : options.dataUrl;
  const buffer = Buffer.from(base64, 'base64');

  let fileId: string;
  try {
    const file = await withDriveFallback(drive =>
      drive.files.create({
        supportsAllDrives: true,
        resource: { name: options.fileName, parents: [reportFolderId] },
        media: { mimeType: options.mime || 'image/jpeg', body: Readable.from(buffer) },
        fields: 'id',
      } as never),
    );
    fileId = file.data.id!;
  } catch (error) {
    describeDriveAuthError(error);
  }

  await shareReader(fileId);

  return {
    linkFile: `https://drive.google.com/file/d/${fileId}/view?usp=sharing`,
    fileId,
    folderId: reportFolderId,
    folderUrl: folderUrlOf(reportFolderId),
    fileName: options.fileName,
    storage: 'next',
  };
}
