import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { formatFieldValue, parseTable, serializeTable, splitChoices, toControlValue } from '../fieldCodec';
import { buildFormText, extractCoords, normalizeFieldValue, serializeDynamicValues, validateFormValues } from '../formValues';
import { answersFromText, readAnswers, roleField, summarize } from '../answers';
import { configuredFields } from '../fields';
import { parseIndonesianDate } from '../reportMeta';
import { removeReports, syncReports, type SheetReport } from '../server/reportSheet';
import { FIELDS } from './harness';
import { readTab, sheetsClient, state } from './fakes';

const fields = FIELDS.map(f => ({ ...f, options: 'options' in f ? [...f.options] : undefined }));
const control = {
  tanggal: '2026-03-03', jam: '07:05', mulai: '2026-03-03T07:30', lokasi: '-7.869500, 111.462000 — Alun-alun',
  jenis: 'Kebakaran', status_akhir: 'Tuntas', apd: ['Helm, rompi', 'Sepatu'], barang: 'Selang | 2\nHelm | 5', korban: '0',
  kronologi: 'Api dari dapur.\nPadam 30 menit.', pelapor: 'Suyatno',
};

test('setiap jenis kolom kembali utuh dari teks tersimpan ke kontrol form', () => {
  const stored = serializeDynamicValues(fields, control);
  assert.equal(stored.tanggal, 'Selasa, 3 Maret 2026');
  assert.equal(stored.jam, '07.05 WIB');
  assert.equal(stored.mulai, 'Selasa, 3 Maret 2026 pukul 07.30 WIB');
  for (const field of fields) assert.deepEqual(toControlValue(field, stored[field.key]), control[field.key as keyof typeof control], field.key);
  for (const field of fields) assert.equal(formatFieldValue(field, stored[field.key]), stored[field.key], `${field.key} idempoten`);
});

test('nilai yang dibaca server dari form sama dengan nilai yang dikirim', () => {
  const stored = serializeDynamicValues(fields, control);
  const { values, missing } = readAnswers(fields, stored);
  assert.deepEqual(missing, []);
  assert.deepEqual(Object.fromEntries(fields.map(f => [f.key, values[f.key]])), stored);
});

test('data umum laporan mengikuti peran yang dipilih admin, bukan nama kolom', () => {
  const custom = configuredFields({ fields: [
    { key: 'pelapor', label: 'Pelapor', type: 'text' }, { key: 'lokasi', label: 'Lokasi', type: 'text' },
    { key: 'a1', label: 'Titik Api', type: 'location' }, { key: 'a2', label: 'Kapan', type: 'datetime' },
    { key: 'a3', label: 'Ketua Tim', type: 'text', role: 'pelapor' },
  ] });
  const values = { pelapor: 'Warga', lokasi: 'Dapur', a1: 'Alun-alun', a2: '3 Maret 2026', a3: 'Suyatno' };
  assert.deepEqual(summarize(custom, values), { lokasi: 'Alun-alun', tanggal: '3 Maret 2026', pelapor: 'Suyatno' });
  assert.equal(roleField(custom.map(f => (f.key === 'lokasi' ? { ...f, role: 'lokasi' as const } : f)), 'lokasi')!.key, 'lokasi', 'pilihan admin mengalahkan jenis kolom');
  assert.deepEqual(summarize(custom.slice(0, 2), values), { lokasi: '', tanggal: '', pelapor: '' });
});

test('format yang belum diatur admin tidak memunculkan kolom karangan', () => {
  assert.deepEqual(configuredFields(null), []);
  assert.deepEqual(configuredFields({ fields: [] }), []);
});

test('teks draft lama hanya dibaca lewat label dan alias dari admin', () => {
  const custom = [
    { key: 'x', label: 'Titik Api', type: 'text' as const }, { key: 'y', label: 'Uraian', type: 'multiline' as const, aliases: ['Cerita'] },
  ];
  assert.deepEqual(answersFromText(custom, '*Lokasi:* Pasar\n- Titik Api : Dapur\nCerita:\nBaris 1\nBaris 2\n\nPenutup'), { x: 'Dapur', y: 'Baris 1\nBaris 2' });
  assert.deepEqual(answersFromText(custom, 'Kepada Yth.\n\n- Titik Api : \n- Cerita : \n\nDemikian laporan'), {}, 'template kosong tidak menjadi isian');
});

test('nomor rumah tidak dianggap koordinat', () => {
  assert.equal(extractCoords('Jl. Diponegoro No. 5, 12'), null);
  assert.deepEqual(extractCoords('-7.869500, 111.462000 — Alun-alun'), { lat: -7.8695, lng: 111.462 });
});

test('template tanpa token diisi lewat label dan alias, sisanya tetap tercantum', () => {
  const old = [
    { key: 'hari', label: 'Hari', type: 'text' as const }, { key: 'tanggal', label: 'Tanggal', type: 'text' as const },
    { key: 'waktu', label: 'Waktu', type: 'time' as const, aliases: ['Jam'] }, { key: 'rincian_kegiatan', label: 'Rincian Kegiatan', type: 'multiline' as const },
    { key: 'objek_reklame', label: 'Objek Reklame', type: 'multiline' as const }, { key: 'pelapor', label: 'Yang Melaporkan', type: 'text' as const },
  ];
  const template = '*Hari Pelaksanaan dan Lokasi Kegiatan :*\n\n- Hari/Tanggal : \n- Jam      : \n\n*Rincian Kegiatan :*\n1. \n\nYang Melaporkan\n(Nama Petugas)\n\nTembusan :\n1. Kasatpol PP';
  const text = buildFormText(old, { hari: 'Rabu', tanggal: 'Rabu, 30 Desember 2026', waktu: '08:15', rincian_kegiatan: 'Bongkar', objek_reklame: 'Baliho', pelapor: 'Budi' }, template);
  assert.equal(text, '*Hari Pelaksanaan dan Lokasi Kegiatan :*\n\n- Hari/Tanggal : Rabu, 30 Desember 2026\n- Jam      : 08.15 WIB\n\n*Rincian Kegiatan :*\n1. Bongkar\n- Objek Reklame : Baliho\n\nYang Melaporkan\n(Budi)\n\nTembusan :\n1. Kasatpol PP');
});

test('opsi checklist yang mengandung koma tidak terpecah', () => {
  assert.deepEqual(splitChoices('Helm, rompi, Sepatu', ['Helm, rompi', 'Sepatu']), ['Helm, rompi', 'Sepatu']);
});

test('tabel menjaga baris baru, spasi saat mengetik, dan membuang baris kosong saat disimpan', () => {
  assert.deepEqual(parseTable('Ahmad  | 1\n|', 2), [['Ahmad ', '1'], ['', '']]);
  assert.equal(formatFieldValue({ key: 'barang', type: 'table' }, serializeTable([['Selang', '2'], ['', '']])), 'Selang | 2');
});

test('validasi menolak pilihan asing dan kolom wajib yang kosong', () => {
  const issues = validateFormValues(fields, { ...control, tanggal: '', jenis: 'Banjir' });
  assert.deepEqual(issues.map(i => i.key), ['tanggal', 'jenis']);
  assert.equal(normalizeFieldValue(fields[0], '31 Februari 2026'), '');
});

test('tanggal Indonesia terbaca dalam berbagai penulisan', () => {
  for (const text of ['Sabtu, 26 September 2026', '26/09/2026', '2026-09-26', '26September 2026']) {
    const date = parseIndonesianDate(text)!;
    assert.deepEqual([date.getFullYear(), date.getMonth(), date.getDate()], [2026, 8, 26], text);
  }
});

/* ── Sheet ─────────────────────────────────────────────────────── */

const report = (id: string, at: number, patch: Partial<SheetReport> = {}): SheetReport => ({
  reportId: id, submittedAt: Date.UTC(2026, 2, 3, at), categoryName: 'DAMKAR', subcategoryName: 'Kebakaran',
  fields: [{ key: 'lokasi', label: 'Lokasi' }, { key: 'korban', label: 'Korban', type: 'number' }],
  values: { lokasi: `Lokasi ${id}`, korban: '2' },
  photos: [{ link: `https://foto/${id}/1`, namaFile: '1.jpg' }, { link: `https://foto/${id}/2`, namaFile: '2.jpg' }],
  folderUrl: 'https://folder', rawText: `Teks ${id}`, lat: -7.8, lng: 111.4,
  sheetNames: { reportSheet: 'KEBAKARAN', photoSheet: 'FOTO', narrativeSheet: 'NARASI' }, ...patch,
});
const sync = (...reports: SheetReport[]) => syncReports(sheetsClient, 'x', reports);
const column = (tab: string, header: string) => { const [head, ...rows] = readTab(tab); const at = head.indexOf(header); assert.ok(at >= 0, `kolom ${header} ada`); return rows.map(r => r[at]); };

beforeEach(() => { state.tabs = []; state.sheetError = null; });

test('header rapi seperti hasil Google Form dan urut sesuai format', async () => {
  await sync(report('A', 1));
  assert.deepEqual(readTab('KEBAKARAN')[0], ['No', 'Waktu Submit', 'ID Laporan', 'Kategori', 'Subkategori', 'Lokasi', 'Korban', 'Folder Drive', 'Jumlah Foto', 'Latitude', 'Longitude', 'Google Maps', 'Status']);
});

test('menghapus baris tengah menaikkan baris bawah dan merapikan nomor', async () => {
  await sync(report('A', 1), report('B', 2), report('C', 3));
  assert.equal(await removeReports(sheetsClient, 'x', ['B']), 4); // 1 laporan + 2 foto + 1 narasi
  assert.deepEqual(column('KEBAKARAN', 'ID Laporan'), ['A', 'C']);
  assert.deepEqual(column('KEBAKARAN', 'No'), ['1', '2']);
  assert.deepEqual(column('FOTO', 'ID Laporan'), ['A', 'A', 'C', 'C']);
  await removeReports(sheetsClient, 'x', ['A', 'C']);
  assert.equal(readTab('KEBAKARAN').length, 1);
  await sync(report('D', 4));
  assert.deepEqual(column('KEBAKARAN', 'No'), ['1']);
});

test('sinkron ulang memperbarui di tempat, tidak menggandakan', async () => {
  await sync(report('A', 1), report('B', 2));
  await sync(report('A', 1, { values: { lokasi: 'Baru', korban: '7' } }));
  assert.deepEqual(column('KEBAKARAN', 'Lokasi'), ['Baru', 'Lokasi B']);
  assert.deepEqual(column('KEBAKARAN', 'Korban'), ['7', '2']);
});

test('baris foto bertambah dan berkurang tepat di bawah laporannya', async () => {
  await sync(report('A', 1), report('B', 2));
  const photos = [1, 2, 3].map(n => ({ link: `baru${n}`, namaFile: `${n}` }));
  await sync(report('A', 1, { photos }));
  assert.deepEqual(column('FOTO', 'URL Drive'), ['baru1', 'baru2', 'baru3', 'https://foto/B/1', 'https://foto/B/2']);
  await sync(report('A', 1, { photos: photos.slice(2) }));
  assert.deepEqual(column('FOTO', 'URL Drive'), ['baru3', 'https://foto/B/1', 'https://foto/B/2']);
  assert.deepEqual(column('FOTO', 'No'), ['1', '2', '3']);
});

test('ganti label, tambah kolom, dan kolom buatan pengguna tidak menggeser data', async () => {
  await sync(report('A', 1));
  // Pengguna menyisipkan kolom sendiri di antara kolom engine.
  await sheetsClient.spreadsheets.batchUpdate({ requestBody: { requests: [
    { insertDimension: { range: { sheetId: state.tabs[0].sheetId, dimension: 'COLUMNS', startIndex: 5, endIndex: 6 } } },
    { updateCells: { start: { sheetId: state.tabs[0].sheetId, rowIndex: 0, columnIndex: 5 }, rows: [{ values: [{ userEnteredValue: { stringValue: 'Catatan Saya' } }] }] } },
    { updateCells: { start: { sheetId: state.tabs[0].sheetId, rowIndex: 1, columnIndex: 5 }, rows: [{ values: [{ userEnteredValue: { stringValue: 'penting' } }] }] } },
  ] } });
  const changed = [{ key: 'lokasi', label: 'Alamat Kejadian' }, { key: 'regu', label: 'Regu' }, { key: 'korban', label: 'Korban', type: 'number' }];
  await sync(report('B', 2, { fields: changed, values: { lokasi: 'X', regu: 'II', korban: '1' } }));
  assert.deepEqual(readTab('KEBAKARAN')[0].slice(5, 9), ['Catatan Saya', 'Alamat Kejadian', 'Regu', 'Korban']);
  assert.deepEqual(column('KEBAKARAN', 'Catatan Saya'), ['penting', '']);
  assert.deepEqual(column('KEBAKARAN', 'Alamat Kejadian'), ['Lokasi A', 'X']);
  assert.deepEqual(column('KEBAKARAN', 'Korban'), ['2', '1']);
});

test('isian yang diawali tanda sama dengan tetap teks, bukan formula', async () => {
  await sync(report('A', 1, { values: { lokasi: '=IMPORTRANGE("x")', korban: '' } }));
  const cell = state.tabs[0].rows[1][5].userEnteredValue;
  assert.deepEqual(cell, { stringValue: '=IMPORTRANGE("x")' });
});
