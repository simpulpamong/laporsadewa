/** Alur kirim dan draft yang wajib berperilaku sama di SADEWA dan SADEWA Admin. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchDraft, sendDraft, sendReport, type TransferPhoto, type TransferProgress, type TransferReport } from '../transfer';
import { serializeDynamicValues, buildFormText } from '../formValues';
import { readTab, state } from './fakes';
import { FIELDS, jpeg } from './harness';

export interface Target { url: string; submit: string; drafts: string; headers: Record<string, string> }

const fields = FIELDS.map(f => ({ ...f, options: 'options' in f ? [...f.options] : undefined }));
export const photo = (n: number): TransferPhoto => ({ id: `p${n}`, data: jpeg(n), mime: 'image/jpeg', source: 'camera', meta: { hasGps: n === 1, lat: n === 1 ? -7.87 : null, lng: n === 1 ? 111.46 : null, datetime: null, address: null } });
export const sampleReport = (patch: Record<string, unknown> = {}): TransferReport => {
  const values = { tanggal: '2026-03-03', jam: '07:05', lokasi: 'Alun-alun', apd: ['Helm, rompi'], barang: 'Selang | 2', korban: '1', pelapor: 'Suyatno', kronologi: 'Api padam.', ...patch } as Record<string, string | string[]>;
  return { kategori: 'kebakaran', laporan: buildFormText(fields, values, ''), dynamicValues: serializeDynamicValues(fields, values) };
};
export const activeFiles = () => [...state.drive.values()].filter(f => f.owner === 'script' && !f.trashed);
export const columnOf = (tab: string, header: string) => { const [head, ...rows] = readTab(tab); return rows.map(r => r[head.indexOf(header)]); };
const reports = () => state.docs.get('sadewa_reports') || new Map();

export function submitFlow(target: () => Target) {
  const send = (report: TransferReport, photos: TransferPhoto[], onProgress: (p: TransferProgress) => void = () => undefined) =>
    sendReport(target().url + target().submit, report, photos, onProgress, target().headers);

  test('kirim laporan: Firestore, Drive, dan Sheet terisi; progres halus tanpa mundur', async () => {
    const seen: TransferProgress[] = [];
    const result = await send(sampleReport(), [photo(1), photo(2), photo(3)], p => seen.push(p));
    assert.equal(result.sheet, 'ok');
    const doc = reports().get(result.reportId);
    assert.equal(doc.jumlahFoto, 3);
    assert.equal(doc.lat, -7.87);
    assert.equal(doc.dynamicValues.tanggal, 'Selasa, 3 Maret 2026');
    assert.equal(doc.dynamicValues.apd, 'Helm, rompi');
    assert.equal(activeFiles().length, 3);
    assert.equal(new Set(activeFiles().flatMap(f => f.parents)).size, 1, 'semua foto dalam satu folder');
    assert.deepEqual(columnOf('KEBAKARAN', 'ID Laporan'), [result.reportId]);
    assert.equal(columnOf('DOKUMENTASI KEBAKARAN', 'ID Laporan').length, 3);

    const percents = seen.map(p => p.percent);
    assert.equal(percents.at(-1), 100);
    percents.reduce((before, now) => { assert.ok(now >= before, `mundur dari ${before} ke ${now}`); return now; }, 0);
    const jump = Math.max(...percents.map((p, i) => p - (percents[i - 1] ?? 0)));
    assert.ok(jump < 60, `lompatan terbesar ${jump}`);
  });

  test('pengiriman kedua dengan Sheet mati tetap tersimpan dan ditandai', async () => {
    state.sheetError = Object.assign(new Error('Sheet mati'), { code: 400 });
    const result = await send(sampleReport({ lokasi: 'Pasar' }), [photo(4)]);
    state.sheetError = null;
    assert.equal(result.sheet, 'failed');
    assert.equal(reports().get(result.reportId).sheetSync.state, 'failed');
  });

  test('retry setelah respons hilang tidak menggandakan laporan maupun foto', async () => {
    const before = reports().size; const filesBefore = activeFiles().length;
    const realFetch = globalThis.fetch;
    let dropped = false;
    // Server selesai menyimpan, tetapi jawabannya tidak pernah sampai ke perangkat.
    globalThis.fetch = async (input, init) => {
      const response = await realFetch(input, init);
      if (!dropped && String(init?.body).includes('"submitLaporan"')) { dropped = true; throw new TypeError('koneksi putus'); }
      return response;
    };
    try { await send(sampleReport({ lokasi: 'Terminal' }), [photo(5), photo(6)]); } finally { globalThis.fetch = realFetch; }
    assert.ok(dropped);
    assert.equal(reports().size, before + 1);
    assert.equal(activeFiles().length, filesBefore + 2);
  });

  test('laporan tidak lengkap dan kategori asing ditolak dengan pesan jelas', async () => {
    await assert.rejects(send(sampleReport({ lokasi: '' }), [photo(7)]), /Lokasi/);
    await assert.rejects(send({ ...sampleReport(), kategori: 'ngawur' }, [photo(8)]));
  });

  test('draft: foto paralel lengkap, simpan ulang di tempat, tetap ada setelah dimuat, hilang setelah terkirim', async () => {
    const endpoint = target().url + target().drafts; const { headers } = target();
    const report = sampleReport({ lokasi: 'Stasiun' });
    const input = { teks: report.laporan, label: 'Kebakaran', kategori: 'Kebakaran', dynamicValues: report.dynamicValues as Record<string, string> };
    const photos = [11, 12, 13, 14, 15].map(n => ({ ...photo(n), sizeKB: 3 }));
    const draftId = await sendDraft(endpoint, input, photos, () => undefined, headers);
    assert.equal(await sendDraft(endpoint, { ...input, draftId }, photos.slice(0, 4), () => undefined, headers), draftId);
    for (let i = 0; i < 2; i += 1) {
      const loaded = await fetchDraft(endpoint, draftId, () => undefined, headers);
      assert.equal(loaded.photos.length, 4);
      assert.deepEqual(new Set(loaded.photos.map(p => p.data)), new Set(photos.slice(0, 4).map(p => p.data)));
      assert.equal(loaded.dynamicValues!.lokasi, 'Stasiun');
    }
    const result = await send({ ...report, draftId }, [photo(11)]);
    assert.equal(result.draftRemoved, true);
    assert.equal(state.docs.get('sadewa-drafts')!.size, 0);
  });
}
