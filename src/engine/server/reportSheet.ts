/**
 * Engine Google Sheet laporan.
 *
 * Sheet adalah proyeksi dari Firestore: setiap operasi membaca keadaan tab,
 * lalu mengirim SATU batchUpdate atomik. Mengulang operasi yang sama selalu
 * menghasilkan isi yang sama, jadi aman di-retry dan tidak menggandakan baris.
 *
 *  - Kolom dikenali lewat developer metadata, bukan posisi. Ganti label, urutan,
 *    atau tambah kolom di Format & Parser tidak menggeser data lama.
 *  - "No" memakai formula ROW() sehingga nomor menyesuaikan saat baris dihapus.
 *  - Teks ditulis sebagai stringValue, tidak pernah dievaluasi sebagai formula.
 */

export interface SheetField { key: string; label: string; type?: string }
export interface SheetPhoto {
  link?: string; namaFile?: string; fileId?: string; source?: string;
  meta?: { lat?: number | null; lng?: number | null; datetime?: string | null; address?: string | null } | null;
}
export interface SheetReport {
  reportId: string;
  submittedAt: number;
  categoryName: string;
  subcategoryName: string;
  fields: SheetField[];
  values: Record<string, string>;
  photos: SheetPhoto[];
  folderUrl: string;
  rawText: string;
  lat: number | null;
  lng: number | null;
  sheetNames: { reportSheet: string; photoSheet: string; narrativeSheet: string };
}

type Cell = string | number | { formula: string } | { serial: number };
interface Column { id: string; label: string; width: number }
interface TabPlan { title: string; columns: Column[]; rows: Map<string, Record<string, Cell>[]> }
interface TabState { sheetId: number; columnCount: number; slots: { header: string; id: string }[]; isNew: boolean }

/** Subset googleapis yang dipakai; memudahkan pengujian dengan klien tiruan. */
export interface SheetsClient {
  spreadsheets: {
    get(params: any): Promise<{ data: any }>;
    batchUpdate(params: any): Promise<{ data: any }>;
    values: { batchGet(params: any): Promise<{ data: any }> };
  };
}

const META_KEY = 'sadewa_col';
const ID_COLUMN = '@id';
const ID_HEADERS = ['id laporan', 'id_laporan', 'report id', 'reportid'];
const HEADER_COLOR = { red: 0.12, green: 0.31, blue: 0.47 };
const WHITE = { red: 1, green: 1, blue: 1 };
const BAND = { red: 0.95, green: 0.97, blue: 1 };
const ROW_FIELDS = 'userEnteredValue,userEnteredFormat(numberFormat,wrapStrategy,verticalAlignment)';

const norm = (value: unknown) => String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
const quote = (title: string) => `'${title.replace(/'/g, "''")}'`;
const mapsUrl = (lat: unknown, lng: unknown) =>
  typeof lat === 'number' && typeof lng === 'number' ? `https://www.google.com/maps?q=${lat},${lng}` : '';

/** Nama tab yang sah: tanpa karakter terlarang dan maksimal 100 karakter. */
export function safeSheetTitle(name: string, fallback: string): string {
  return (String(name || '').replace(/[[\]*?/\\:]/g, ' ').replace(/\s+/g, ' ').trim() || fallback).slice(0, 100);
}

function columnLetter(index: number): string {
  let out = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
  return out;
}

/** Epoch ms menjadi nomor seri Sheet dalam WIB. */
const wibSerial = (ms: number): Cell => ({ serial: (ms + 7 * 3_600_000) / 86_400_000 + 25_569 });

const WIDTH: Record<string, number> = { multiline: 340, table: 340, location: 300, checklist: 240, number: 110, time: 110, date: 190, datetime: 240 };

function typedCell(field: SheetField, value: string): Cell {
  const text = String(value ?? '').trim();
  return field.type === 'number' && /^-?\d{1,15}([.,]\d+)?$/.test(text) ? Number(text.replace(',', '.')) : text;
}

/* ── Rencana isi tab ───────────────────────────────────────────── */

function buildPlans(reports: SheetReport[]): TabPlan[] {
  const plans = new Map<string, TabPlan>();
  const plan = (title: string): TabPlan => {
    const existing = plans.get(title);
    if (existing) return existing;
    const created: TabPlan = { title, columns: [], rows: new Map() };
    plans.set(title, created);
    return created;
  };
  const add = (tab: TabPlan, columns: Column[], id: string, rows: Record<string, Cell>[]) => {
    let at = -1;
    for (const column of columns) {
      const index = tab.columns.findIndex(c => c.id === column.id);
      if (index >= 0) at = index;
      else tab.columns.splice(at += 1, 0, column);
    }
    tab.rows.set(id, [...(tab.rows.get(id) || []), ...rows]);
  };

  for (const r of [...reports].sort((a, b) => a.submittedAt - b.submittedAt)) {
    const lead: Column[] = [
      { id: '@no', label: 'No', width: 50 },
      { id: '@waktu', label: 'Waktu Submit', width: 160 },
      { id: ID_COLUMN, label: 'ID Laporan', width: 250 },
      { id: '@kategori', label: 'Kategori', width: 130 },
      { id: '@sub', label: 'Subkategori', width: 190 },
    ];
    const base: Record<string, Cell> = {
      '@no': { formula: '=ROW()-1' }, '@waktu': wibSerial(r.submittedAt), [ID_COLUMN]: r.reportId,
      '@kategori': r.categoryName, '@sub': r.subcategoryName,
    };

    const fields = r.fields.filter(f => f.key && !['photo', 'file'].includes(f.type || ''));
    const answers: Column[] = fields.length
      ? fields.map(f => ({ id: `f:${f.key}`, label: f.label || f.key, width: WIDTH[f.type || ''] || 180 }))
      : [{ id: '@isi', label: 'Isi Laporan', width: 420 }];
    const row: Record<string, Cell> = {
      ...base, '@isi': r.rawText, '@folder': r.folderUrl, '@jumlah': r.photos.length,
      '@lat': r.lat ?? '', '@lng': r.lng ?? '', '@maps': mapsUrl(r.lat, r.lng), '@status': 'TERSIMPAN',
    };
    for (const f of fields) row[`f:${f.key}`] = typedCell(f, r.values[f.key]);
    add(plan(r.sheetNames.reportSheet), [
      ...lead, ...answers,
      { id: '@folder', label: 'Folder Drive', width: 260 },
      { id: '@jumlah', label: 'Jumlah Foto', width: 100 },
      { id: '@lat', label: 'Latitude', width: 110 },
      { id: '@lng', label: 'Longitude', width: 110 },
      { id: '@maps', label: 'Google Maps', width: 240 },
      { id: '@status', label: 'Status', width: 110 },
    ], r.reportId, [row]);

    add(plan(r.sheetNames.photoSheet), [
      ...lead,
      { id: '@foto', label: 'Foto Ke', width: 70 },
      { id: '@nama', label: 'Nama File', width: 280 },
      { id: '@url', label: 'URL Drive', width: 280 },
      { id: '@lat', label: 'Latitude', width: 110 },
      { id: '@lng', label: 'Longitude', width: 110 },
      { id: '@maps', label: 'Google Maps', width: 240 },
      { id: '@sumber', label: 'Sumber Foto', width: 110 },
      { id: '@waktufoto', label: 'Waktu Foto', width: 160 },
      { id: '@alamat', label: 'Alamat Foto', width: 320 },
    ], r.reportId, r.photos.map((p, i) => ({
      ...base, '@foto': i + 1, '@nama': p.namaFile || '', '@url': p.link || '',
      '@lat': p.meta?.lat ?? '', '@lng': p.meta?.lng ?? '', '@maps': mapsUrl(p.meta?.lat, p.meta?.lng),
      '@sumber': p.source === 'gallery' ? 'GALERI' : 'KAMERA',
      '@waktufoto': p.meta?.datetime || '', '@alamat': p.meta?.address || '',
    })));

    add(plan(r.sheetNames.narrativeSheet), [
      ...lead,
      { id: '@narasi', label: 'Narasi Asli', width: 560 },
      { id: '@folder', label: 'Folder Drive', width: 260 },
    ], r.reportId, [{ ...base, '@narasi': r.rawText, '@folder': r.folderUrl }]);
  }
  return [...plans.values()];
}

/* ── Membaca keadaan tab ───────────────────────────────────────── */

async function listTabs(client: SheetsClient, spreadsheetId: string) {
  const res = await client.spreadsheets.get({ spreadsheetId, fields: 'sheets(properties(sheetId,title,gridProperties(columnCount)))' });
  return ((res.data.sheets || []) as any[]).map(s => ({
    sheetId: Number(s.properties.sheetId),
    title: String(s.properties.title),
    columnCount: Number(s.properties.gridProperties?.columnCount || 0),
  })).filter(t => t.columnCount > 0);
}

async function readHeaders(client: SheetsClient, spreadsheetId: string, titles: string[]): Promise<Map<string, TabState>> {
  const states = new Map<string, TabState>();
  if (!titles.length) return states;
  const res = await client.spreadsheets.get({
    spreadsheetId,
    ranges: titles.map(title => `${quote(title)}!1:1`),
    fields: 'sheets(properties(sheetId,title,gridProperties(columnCount)),data(rowData(values(formattedValue)),columnMetadata(developerMetadata(metadataKey,metadataValue))))',
  });
  for (const sheet of (res.data.sheets || []) as any[]) {
    const data = sheet.data?.[0] || {};
    const headers: string[] = (data.rowData?.[0]?.values || []).map((v: any) => String(v?.formattedValue ?? ''));
    const ids: string[] = (data.columnMetadata || []).map((c: any) =>
      String((c?.developerMetadata || []).find((m: any) => m.metadataKey === META_KEY)?.metadataValue || ''));
    let width = Math.max(headers.length, ids.length);
    while (width > 0 && !norm(headers[width - 1]) && !ids[width - 1]) width -= 1;
    states.set(String(sheet.properties.title), {
      sheetId: Number(sheet.properties.sheetId),
      columnCount: Number(sheet.properties.gridProperties?.columnCount || 0),
      slots: Array.from({ length: width }, (_, i) => ({ header: headers[i] || '', id: ids[i] || '' })),
      isNew: width === 0,
    });
  }
  return states;
}

const idColumnOf = (state: TabState) => {
  const byMeta = state.slots.findIndex(s => s.id === ID_COLUMN);
  return byMeta >= 0 ? byMeta : state.slots.findIndex(s => ID_HEADERS.includes(norm(s.header)));
};

/** Indeks baris (0-based) per ID laporan untuk tiap tab. */
async function readRowIndex(client: SheetsClient, spreadsheetId: string, tabs: [string, TabState][]) {
  const result = new Map<string, Map<string, number[]>>();
  const targets = tabs.map(([title, state]) => ({ title, column: idColumnOf(state) })).filter(t => t.column >= 0);
  if (!targets.length) return result;
  const res = await client.spreadsheets.values.batchGet({
    spreadsheetId,
    ranges: targets.map(t => `${quote(t.title)}!${columnLetter(t.column)}2:${columnLetter(t.column)}`),
  });
  targets.forEach((target, i) => {
    const index = new Map<string, number[]>();
    ((res.data.valueRanges?.[i]?.values || []) as any[][]).forEach((row, at) => {
      const id = String(row?.[0] ?? '').trim();
      if (id) index.set(id, [...(index.get(id) || []), at + 1]);
    });
    result.set(target.title, index);
  });
  return result;
}

/* ── Menyusun request ──────────────────────────────────────────── */

function cellData(cell: Cell | undefined) {
  const format: any = { wrapStrategy: 'WRAP', verticalAlignment: 'TOP' };
  if (cell === undefined || cell === '') return { userEnteredFormat: format };
  if (typeof cell === 'number') return { userEnteredValue: { numberValue: cell }, userEnteredFormat: format };
  // Batas keras Google Sheet: 50.000 karakter per sel.
  if (typeof cell === 'string') return { userEnteredValue: { stringValue: cell.slice(0, 49_000) }, userEnteredFormat: format };
  if ('formula' in cell) return { userEnteredValue: { formulaValue: cell.formula }, userEnteredFormat: format };
  return {
    userEnteredValue: { numberValue: cell.serial },
    userEnteredFormat: { ...format, numberFormat: { type: 'DATE_TIME', pattern: 'dd/mm/yyyy hh:mm:ss' } },
  };
}

/** Selaraskan kolom; mengembalikan request dan posisi akhir tiap kolom. */
function alignColumns(plan: TabPlan, state: TabState, created: boolean) {
  const requests: any[] = [];
  const work = state.slots.map(s => ({ ...s, planned: '' }));
  for (const column of plan.columns) {
    const hit = work.find(s => !s.planned && s.id === column.id);
    if (hit) hit.planned = column.id;
  }
  for (const column of plan.columns) {
    if (work.some(s => s.planned === column.id)) continue;
    const hit = work.find(s => !s.planned && !s.id && norm(s.header) === norm(column.label));
    if (hit) hit.planned = column.id;
  }

  let columnCount = state.columnCount;
  let after = -1;
  for (const column of plan.columns) {
    const found = work.findIndex(s => s.planned === column.id);
    if (found >= 0) { after = found; continue; }
    const at = after + 1;
    if (at >= columnCount) {
      requests.push({ appendDimension: { sheetId: state.sheetId, dimension: 'COLUMNS', length: 1 } });
      columnCount += 1;
    } else if (!state.isNew) {
      requests.push({ insertDimension: { range: { sheetId: state.sheetId, dimension: 'COLUMNS', startIndex: at, endIndex: at + 1 }, inheritFromBefore: at > 0 } });
      columnCount += 1;
    }
    work.splice(at, 0, { header: '', id: '', planned: column.id });
    after = at;
  }

  const position = new Map<string, number>();
  let changed = false;
  work.forEach((slot, index) => {
    const column = plan.columns.find(c => c.id === slot.planned);
    if (!column) return;
    position.set(column.id, index);
    const range = { sheetId: state.sheetId, dimension: 'COLUMNS', startIndex: index, endIndex: index + 1 };
    if (slot.header !== column.label) {
      changed = true;
      requests.push({ updateCells: { start: { sheetId: state.sheetId, rowIndex: 0, columnIndex: index }, rows: [{ values: [{ userEnteredValue: { stringValue: column.label } }] }], fields: 'userEnteredValue' } });
    }
    if (!slot.header) requests.push({ updateDimensionProperties: { range, properties: { pixelSize: column.width }, fields: 'pixelSize' } });
    if (!slot.id) {
      changed = true;
      requests.push({ createDeveloperMetadata: { developerMetadata: { metadataKey: META_KEY, metadataValue: column.id, location: { dimensionRange: range }, visibility: 'DOCUMENT' } } });
    }
  });

  if (changed) {
    requests.push({ updateSheetProperties: { properties: { sheetId: state.sheetId, gridProperties: { frozenRowCount: 1 } }, fields: 'gridProperties.frozenRowCount' } });
    requests.push({ repeatCell: {
      range: { sheetId: state.sheetId, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: work.length },
      cell: { userEnteredFormat: { backgroundColor: HEADER_COLOR, textFormat: { bold: true, foregroundColor: WHITE }, horizontalAlignment: 'CENTER', verticalAlignment: 'MIDDLE', wrapStrategy: 'WRAP' } },
      fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment,wrapStrategy)',
    } });
  }
  if (created) {
    requests.push({ addBanding: { bandedRange: { range: { sheetId: state.sheetId, startRowIndex: 0, startColumnIndex: 0, endColumnIndex: work.length }, rowProperties: { headerColor: HEADER_COLOR, firstBandColor: WHITE, secondBandColor: BAND } } } });
  }
  return { requests, position };
}

/** Tulis hanya kolom yang dikelola; kolom tambahan milik pengguna tidak disentuh. */
function writeRow(sheetId: number, rowIndex: number, row: Record<string, Cell>, position: Map<string, number>) {
  const cells = [...position].map(([id, index]) => ({ index, data: cellData(row[id]) })).sort((a, b) => a.index - b.index);
  const requests: any[] = [];
  for (let i = 0; i < cells.length;) {
    let end = i + 1;
    while (end < cells.length && cells[end].index === cells[end - 1].index + 1) end += 1;
    requests.push({ updateCells: { start: { sheetId, rowIndex, columnIndex: cells[i].index }, rows: [{ values: cells.slice(i, end).map(c => c.data) }], fields: ROW_FIELDS } });
    i = end;
  }
  return requests;
}

const deleteRow = (sheetId: number, index: number) =>
  ({ deleteDimension: { range: { sheetId, dimension: 'ROWS', startIndex: index, endIndex: index + 1 } } });

/* ── API publik ────────────────────────────────────────────────── */

/** Tambah atau perbarui laporan. Baris lama diperbarui di tempat, tidak digandakan. */
export async function syncReports(client: SheetsClient, spreadsheetId: string, reports: SheetReport[]): Promise<void> {
  const plans = buildPlans(reports);
  if (!plans.length) return;
  const existing = new Set((await listTabs(client, spreadsheetId)).map(t => t.title));
  const missing = plans.filter(p => !existing.has(p.title));
  if (missing.length) {
    await client.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests: missing.map(p => ({
      addSheet: { properties: { title: p.title, gridProperties: { rowCount: 200, columnCount: p.columns.length, frozenRowCount: 1 } } },
    })) } });
  }

  const states = await readHeaders(client, spreadsheetId, plans.map(p => p.title));
  const index = await readRowIndex(client, spreadsheetId, [...states]);
  const requests: any[] = [];
  for (const plan of plans) {
    const state = states.get(plan.title);
    if (!state) throw new Error(`Tab ${plan.title} tidak dapat dibaca.`);
    const { requests: columnRequests, position } = alignColumns(plan, state, missing.includes(plan));
    requests.push(...columnRequests);

    const structural: { at: number; requests: any[] }[] = [];
    const appended: any[] = [];
    const width = Math.max(...position.values()) + 1;
    for (const [id, rows] of plan.rows) {
      const current = index.get(plan.title)?.get(id) || [];
      rows.slice(0, current.length).forEach((row, i) => requests.push(...writeRow(state.sheetId, current[i], row, position)));
      for (const at of current.slice(rows.length)) structural.push({ at, requests: [deleteRow(state.sheetId, at)] });
      const extra = rows.slice(current.length);
      if (extra.length && current.length) {
        const at = current[current.length - 1] + 1;
        structural.push({ at, requests: [
          { insertDimension: { range: { sheetId: state.sheetId, dimension: 'ROWS', startIndex: at, endIndex: at + extra.length }, inheritFromBefore: true } },
          ...extra.flatMap((row, i) => writeRow(state.sheetId, at + i, row, position)),
        ] });
      } else {
        for (const row of extra) {
          const values: any[] = Array.from({ length: width }, () => ({}));
          for (const [columnId, at] of position) values[at] = cellData(row[columnId]);
          appended.push({ values });
        }
      }
    }
    // Dari bawah ke atas supaya indeks baris di atasnya tetap benar.
    structural.sort((a, b) => b.at - a.at).forEach(s => requests.push(...s.requests));
    if (appended.length) requests.push({ appendCells: { sheetId: state.sheetId, rows: appended, fields: ROW_FIELDS } });
  }
  if (requests.length) await client.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests } });
}

/** Hapus seluruh baris laporan di semua tab; baris di bawahnya otomatis naik. */
export async function removeReports(client: SheetsClient, spreadsheetId: string, reportIds: string[]): Promise<number> {
  const titles = (await listTabs(client, spreadsheetId)).map(t => t.title).filter(t => !t.startsWith('_'));
  const states = await readHeaders(client, spreadsheetId, titles);
  const index = await readRowIndex(client, spreadsheetId, [...states]);
  const requests: any[] = [];
  let deleted = 0;
  for (const [title, rows] of index) {
    const targets = [...new Set(reportIds.flatMap(id => rows.get(id) || []))].sort((a, b) => b - a);
    if (!targets.length) continue;
    const { sheetId } = states.get(title)!;
    // Ganti baris yang dihapus: Sheet menolak bila tidak ada baris tersisa di bawah header beku.
    requests.push({ appendDimension: { sheetId, dimension: 'ROWS', length: targets.length } });
    requests.push(...targets.map(at => deleteRow(sheetId, at)));
    deleted += targets.length;
  }
  if (requests.length) await client.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests } });
  return deleted;
}
