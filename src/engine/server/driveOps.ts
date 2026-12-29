/**
 * Buang dan pulihkan item Drive.
 *
 * Foto dimiliki akun Apps Script sedangkan folder dimiliki service account, dan
 * Drive hanya mengizinkan PEMILIK membuang item. Karena itu keduanya dipakai,
 * lalu hasilnya diperiksa: kegagalan dilaporkan, tidak ditelan.
 */
import { withDriveFallback } from './googleAuth';

export interface DriveResult { ok: boolean; done: string[]; failed: string[] }

async function callAppsScript(action: string, data: Record<string, unknown>): Promise<void> {
  const url = process.env.APPS_SCRIPT_URL;
  if (!url) return;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, token: process.env.APPS_SCRIPT_TOKEN || '', data }),
    signal: AbortSignal.timeout(30_000),
  });
  const result = await response.json().catch(() => null) as { success?: boolean; message?: string } | null;
  if (!response.ok || !result || result.success === false) throw new Error(result?.message || `Apps Script gagal (${response.status}).`);
}

/** `true` bila item sudah pada keadaan yang diminta. File yang tidak ada dianggap sudah terbuang. */
async function isSettled(id: string, trashed: boolean): Promise<boolean> {
  try {
    const res = await withDriveFallback(drive => drive.files.get({ fileId: id, fields: 'trashed', supportsAllDrives: true }));
    return Boolean(res.data.trashed) === trashed;
  } catch (error: any) {
    return trashed && Number(error?.code || error?.status || error?.response?.status) === 404;
  }
}

async function pending(ids: string[], trashed: boolean): Promise<string[]> {
  const settled = await Promise.all(ids.map(id => isSettled(id, trashed)));
  return ids.filter((_, i) => !settled[i]);
}

export async function setTrashed(ids: (string | undefined | null)[], trashed: boolean): Promise<DriveResult> {
  const targets = [...new Set(ids.map(id => String(id || '').trim()).filter(Boolean))];
  let left = await pending(targets, trashed);

  // 1) Item milik service account.
  await Promise.all(left.map(id => withDriveFallback(drive =>
    drive.files.update({ fileId: id, supportsAllDrives: true, requestBody: { trashed } })).catch(() => undefined)));
  if (left.length) left = await pending(left, trashed);

  // 2) Item milik akun Apps Script. `sheetNames` sengaja kosong: baris Sheet diurus reportSheet.
  if (left.length) {
    try {
      if (trashed) await callAppsScript('trashDrive', { fileIds: left });
      else await callAppsScript('restoreFromTrash', { reportId: 'drive-only', fileIds: left, sheetNames: {} });
    } catch (error) {
      console.error('[drive] Apps Script:', (error as Error).message);
    }
    left = await pending(left, trashed);
  }
  if (left.length) console.error(`[drive] ${left.length} item gagal ${trashed ? 'dibuang' : 'dipulihkan'}.`);
  return { ok: !left.length, done: targets.filter(id => !left.includes(id)), failed: left };
}

/**
 * Buang atau pulihkan seluruh berkas laporan. File ditangani terpisah dari
 * folder: file di dalam folder terbuang hanya "ikut" terbuang, dan akan tersisa
 * di Drive pemiliknya saat folder itu dibersihkan Google.
 */
export async function setReportTrashed(doc: Record<string, any>, trashed: boolean): Promise<DriveResult> {
  const files = (Array.isArray(doc.photos) ? doc.photos : []).map((p: any) => p?.fileId);
  const folder = [doc.folderId];
  const first = await setTrashed(trashed ? files : folder, trashed);
  const second = await setTrashed(trashed ? folder : files, trashed);
  return { ok: first.ok && second.ok, done: [...first.done, ...second.done], failed: [...first.failed, ...second.failed] };
}
