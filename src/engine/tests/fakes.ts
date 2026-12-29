/**
 * Tiruan layanan luar di memori: Firestore, Google Sheets, Drive, Cloudinary, dan
 * Apps Script. Aturan yang pernah menimbulkan bug nyata ikut ditiru: hanya pemilik
 * yang boleh membuang berkas, service account tanpa kuota tidak bisa membuat
 * berkas, dan operasi Sheet di luar ukuran grid ditolak.
 */

interface Cell { userEnteredValue?: { stringValue?: string; numberValue?: number; formulaValue?: string }; userEnteredFormat?: any }
export interface FakeTab { sheetId: number; title: string; rowCount: number; columnCount: number; frozen: number; rows: Cell[][]; meta: Map<number, string> }
interface DriveItem { id: string; name: string; mimeType: string; parents: string[]; trashed: boolean; owner: 'sa' | 'script'; permissionIds: string[] }
interface State {
  docs: Map<string, Map<string, any>>; tabs: FakeTab[]; drive: Map<string, DriveItem>; nextId: number;
  /** Isi untuk mensimulasikan Sheet yang sedang gagal. */
  sheetError: Error | null;
}

const holder = globalThis as unknown as { __sadewaFakes?: State };
export const state: State = holder.__sadewaFakes ??= { docs: new Map(), tabs: [], drive: new Map(), nextId: 1, sheetError: null };
const newId = (prefix: string) => `${prefix}${state.nextId++}`;
const copy = <T>(value: T): T => structuredClone(value);

/* ── Firestore ─────────────────────────────────────────────────── */

const DELETE = '__delete__';
export const FieldValue = { serverTimestamp: () => ({ _now: true }), delete: () => DELETE };
export const cert = (value: unknown) => value;
export const getApps = () => [{}];
export const initializeApp = () => ({});

const collectionOf = (name: string) => {
  if (!state.docs.has(name)) state.docs.set(name, new Map());
  return state.docs.get(name)!;
};
const settle = (data: any) => Object.fromEntries(Object.entries(data).filter(([, v]) => v !== DELETE).map(([k, v]: [string, any]) => {
  if (v === undefined) throw new Error(`Firestore menolak undefined pada "${k}".`);
  return [k, v?._now ? { seconds: Math.floor(Date.now() / 1000), _seconds: Math.floor(Date.now() / 1000) } : copy(v)];
}));

class Ref {
  constructor(readonly path: string, readonly id: string) {}
  async get() { return this.snapshot(); }
  snapshot() {
    const data = collectionOf(this.path).get(this.id);
    return { exists: Boolean(data), id: this.id, ref: this, data: () => (data ? copy(data) : undefined) };
  }
  async set(data: any, options?: { merge?: boolean }) {
    const base = options?.merge ? collectionOf(this.path).get(this.id) || {} : {};
    collectionOf(this.path).set(this.id, settle({ ...base, ...data }));
  }
  async update(data: any) {
    const base = collectionOf(this.path).get(this.id);
    if (!base) throw new Error(`Dokumen ${this.path}/${this.id} tidak ada.`);
    collectionOf(this.path).set(this.id, settle({ ...base, ...data }));
  }
  async delete() { collectionOf(this.path).delete(this.id); }
}

class Query {
  constructor(readonly path: string, readonly filters: [string, string, any][] = [], readonly max = Infinity, readonly order: [string, string] | null = null) {}
  doc(id = newId('doc')) { return new Ref(this.path, id); }
  async add(data: any) { const ref = this.doc(); await ref.set(data); return ref; }
  where(field: string, op: string, value: any) { return new Query(this.path, [...this.filters, [field, op, value]], this.max, this.order); }
  limit(max: number) { return new Query(this.path, this.filters, max, this.order); }
  orderBy(field: string, direction = 'asc') { return new Query(this.path, this.filters, this.max, [field, direction]); }
  count() { return { get: async () => { const { size } = await this.get(); return { data: () => ({ count: size }) }; } }; }
  async get() {
    if (this.filters.length && this.order) throw new Error('FAILED_PRECONDITION: butuh indeks komposit.');
    let docs = [...collectionOf(this.path).keys()].map(id => new Ref(this.path, id).snapshot())
      .filter(d => this.filters.every(([f, op, v]) => (op === 'in' ? v.includes(d.data()![f]) : d.data()![f] === v)));
    if (this.order) {
      const [field, direction] = this.order;
      docs = docs.filter(d => d.data()![field] !== undefined)
        .sort((a, b) => (a.data()![field] < b.data()![field] ? -1 : 1) * (direction === 'desc' ? -1 : 1));
    }
    docs = docs.slice(0, this.max);
    return { docs, empty: !docs.length, size: docs.length };
  }
}

let transactions: Promise<unknown> = Promise.resolve();
const database = {
  collection: (name: string) => new Query(name),
  /** Transaksi dijalankan berurutan; hasil akhirnya sama dengan isolasi Firestore. */
  runTransaction<T>(task: (tx: any) => Promise<T>): Promise<T> {
    const run = transactions.then(async () => {
      const writes: (() => Promise<void>)[] = [];
      const result = await task({
        get: (target: Ref) => { if (writes.length) throw new Error('Baca harus mendahului tulis.'); return target.get(); },
        set: (ref: Ref, data: any, options?: any) => { writes.push(() => ref.set(data, options)); },
        update: (ref: Ref, data: any) => { writes.push(() => ref.update(data)); },
        delete: (ref: Ref) => { writes.push(() => ref.delete()); },
      });
      for (const write of writes) await write();
      return result;
    });
    transactions = run.catch(() => undefined);
    return run;
  },
  batch() {
    const writes: (() => Promise<void>)[] = [];
    return {
      set: (ref: Ref, data: any, options?: any) => { writes.push(() => ref.set(data, options)); },
      update: (ref: Ref, data: any) => { writes.push(() => ref.update(data)); },
      delete: (ref: Ref) => { writes.push(() => ref.delete()); },
      commit: async () => { for (const write of writes) await write(); },
    };
  },
};
export const getFirestore = () => database;

/* ── Google Sheets ─────────────────────────────────────────────── */

const cellText = (cell: Cell | undefined, rowIndex: number): string => {
  const value = cell?.userEnteredValue;
  if (value?.formulaValue === '=ROW()-1') return String(rowIndex);
  return String(value?.formulaValue ?? value?.numberValue ?? value?.stringValue ?? '');
};
export const readTab = (title: string): string[][] => {
  const tab = state.tabs.find(t => t.title === title);
  if (!tab) return [];
  return tab.rows.map((row, r) => Array.from({ length: tab.columnCount }, (_, c) => cellText(row[c], r))).filter(row => row.some(Boolean));
};
const tabByRange = (range: string) => {
  const match = /^'((?:[^']|'')+)'!(.+)$/.exec(range);
  const tab = state.tabs.find(t => t.title === match?.[1].replace(/''/g, "'"));
  if (!match || !tab) throw new Error(`Unable to parse range: ${range}`);
  return { tab, address: match[2] };
};
const columnIndex = (letters: string) => [...letters].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

function shiftMeta(tab: FakeTab, from: number, by: number) {
  tab.meta = new Map([...tab.meta].filter(([c]) => by > 0 || c < from || c >= from - by).map(([c, id]) => [c >= from ? c + by : c, id]));
}

function applyRequest(tabs: FakeTab[], request: any): any {
  const [kind, body] = Object.entries(request)[0] as [string, any];
  const find = (id: number) => {
    const tab = tabs.find(t => t.sheetId === id);
    if (!tab) throw new Error(`Invalid ${kind}: No grid with id: ${id}`);
    return tab;
  };
  switch (kind) {
    case 'addSheet': {
      const { title, gridProperties } = body.properties;
      if (tabs.some(t => t.title === title)) throw new Error(`Tab ${title} sudah ada.`);
      const tab: FakeTab = { sheetId: state.nextId++, title, rowCount: gridProperties.rowCount, columnCount: gridProperties.columnCount, frozen: gridProperties.frozenRowCount || 0, rows: [], meta: new Map() };
      tabs.push(tab);
      return { addSheet: { properties: { sheetId: tab.sheetId, title } } };
    }
    case 'appendDimension': {
      const tab = find(body.sheetId);
      if (body.dimension === 'ROWS') tab.rowCount += body.length; else tab.columnCount += body.length;
      return {};
    }
    case 'insertDimension': {
      const { sheetId, dimension, startIndex, endIndex } = body.range;
      const tab = find(sheetId); const length = endIndex - startIndex;
      const limit = dimension === 'ROWS' ? tab.rowCount : tab.columnCount;
      if (startIndex >= limit) throw new Error(`insertDimension: startIndex ${startIndex} di luar grid ${limit}.`);
      if (dimension === 'ROWS') {
        while (tab.rows.length < startIndex) tab.rows.push([]);
        tab.rows.splice(startIndex, 0, ...Array.from({ length }, () => []));
        tab.rowCount += length;
      } else {
        for (const row of tab.rows) { while (row.length < startIndex) row.push({}); row.splice(startIndex, 0, ...Array.from({ length }, () => ({}))); }
        tab.columnCount += length; shiftMeta(tab, startIndex, length);
      }
      return {};
    }
    case 'deleteDimension': {
      const { sheetId, dimension, startIndex, endIndex } = body.range;
      const tab = find(sheetId); const length = endIndex - startIndex;
      if (dimension === 'ROWS') {
        if (tab.rowCount - length <= tab.frozen) throw new Error('Tidak boleh menghapus semua baris yang tidak dibekukan.');
        tab.rows.splice(startIndex, length); tab.rowCount -= length;
      } else {
        for (const row of tab.rows) row.splice(startIndex, length);
        tab.columnCount -= length; shiftMeta(tab, startIndex, -length);
      }
      return {};
    }
    case 'updateCells': {
      const tab = find(body.start.sheetId);
      body.rows.forEach((row: any, r: number) => row.values.forEach((value: Cell, c: number) => {
        const rowIndex = body.start.rowIndex + r; const column = body.start.columnIndex + c;
        if (rowIndex >= tab.rowCount || column >= tab.columnCount) throw new Error(`updateCells di luar grid: ${rowIndex},${column}`);
        while (tab.rows.length <= rowIndex) tab.rows.push([]);
        const cells = tab.rows[rowIndex]; while (cells.length <= column) cells.push({});
        cells[column] = { ...cells[column], userEnteredValue: value.userEnteredValue, ...(value.userEnteredFormat ? { userEnteredFormat: value.userEnteredFormat } : {}) };
      }));
      return {};
    }
    case 'appendCells': {
      const tab = find(body.sheetId);
      let last = tab.rows.length;
      while (last > 0 && !tab.rows[last - 1].some(cell => cell.userEnteredValue)) last -= 1;
      tab.rows.length = last;
      for (const row of body.rows) tab.rows.push(copy(row.values));
      tab.rowCount = Math.max(tab.rowCount, tab.rows.length);
      return {};
    }
    case 'createDeveloperMetadata': {
      const { metadataValue, location } = body.developerMetadata;
      find(location.dimensionRange.sheetId).meta.set(location.dimensionRange.startIndex, metadataValue);
      return {};
    }
    case 'updateSheetProperties': case 'updateDimensionProperties': case 'repeatCell': case 'addBanding': return {};
    default: throw new Error(`Request Sheet tidak dikenal: ${kind}`);
  }
}

const failIfDown = () => { if (state.sheetError) throw state.sheetError; };
export const sheetsClient = {
  spreadsheets: {
    async get({ ranges, fields }: any) {
      failIfDown();
      const picked = ranges ? ranges.map((r: string) => tabByRange(r).tab) : state.tabs;
      return { data: { sheets: picked.map((tab: FakeTab) => ({
        properties: { sheetId: tab.sheetId, title: tab.title, gridProperties: { rowCount: tab.rowCount, columnCount: tab.columnCount } },
        ...(String(fields).includes('data(') ? { data: [{
          rowData: [{ values: Array.from({ length: tab.columnCount }, (_, c) => ({ formattedValue: cellText(tab.rows[0]?.[c], 0) })) }],
          columnMetadata: Array.from({ length: tab.columnCount }, (_, c) => (tab.meta.has(c) ? { developerMetadata: [{ metadataKey: 'sadewa_col', metadataValue: tab.meta.get(c) }] } : {})),
        }] } : {}),
      })) } };
    },
    /** Atomik seperti aslinya: satu request gagal membatalkan seluruh batch. */
    async batchUpdate({ requestBody }: any) {
      failIfDown();
      const draft = copy(state.tabs);
      const replies = requestBody.requests.map((r: any) => applyRequest(draft, r));
      state.tabs = draft;
      return { data: { replies } };
    },
    values: {
      async batchGet({ ranges }: any) {
        failIfDown();
        return { data: { valueRanges: ranges.map((range: string) => {
          const { tab, address } = tabByRange(range);
          const [, letters] = /^([A-Z]+)2:/.exec(address)!;
          if (tab.rowCount < 2) throw new Error(`Range (${range}) exceeds grid limits.`);
          const values = tab.rows.slice(1).map((row, r) => { const text = cellText(row[columnIndex(letters)], r + 1); return text ? [text] : []; });
          while (values.length && !values[values.length - 1].length) values.pop();
          return { values };
        }) } };
      },
    },
  },
};

/* ── Google Drive ──────────────────────────────────────────────── */

const FOLDER = 'application/vnd.google-apps.folder';
const httpError = (code: number, message: string) => Object.assign(new Error(message), { code });
const item = (id: string) => { const hit = state.drive.get(id); if (!hit) throw httpError(404, `File not found: ${id}`); return hit; };
export function addDriveItem(entry: Partial<DriveItem> & { name: string; owner: 'sa' | 'script' }): DriveItem {
  const created = { id: newId('drv'), mimeType: FOLDER, parents: [], trashed: false, permissionIds: ['anyoneWithLink'], ...entry };
  state.drive.set(created.id, created);
  return created;
}
const driveClient = {
  files: {
    async list({ q }: any) {
      const parent = /'([^']+)' in parents/.exec(q)?.[1]; const name = /name\s*=\s*'((?:[^'\\]|\\.)*)'/.exec(q)?.[1].replace(/\\(.)/g, '$1');
      return { data: { files: [...state.drive.values()].filter(f => !f.trashed && (!parent || f.parents.includes(parent)) && (name === undefined || f.name === name)) } };
    },
    async get({ fileId }: any) { return { data: copy(item(fileId)) }; },
    async create({ requestBody, media }: any) {
      if (media) throw httpError(403, 'Service Accounts do not have storage quota.');
      return { data: copy(addDriveItem({ ...requestBody, owner: 'sa' })) };
    },
    async update({ fileId, requestBody }: any) {
      const target = item(fileId);
      if ('trashed' in requestBody && target.owner !== 'sa') throw httpError(403, 'The user does not have sufficient permissions for this file.');
      Object.assign(target, requestBody);
      return { data: copy(target) };
    },
    async delete({ fileId }: any) {
      if (item(fileId).owner !== 'sa') throw httpError(403, 'The user does not have sufficient permissions for this file.');
      state.drive.delete(fileId);
      return { data: {} };
    },
  },
  permissions: { create: async () => ({ data: {} }) },
};

export const google = {
  auth: { fromJSON: () => ({ scopes: [] }), OAuth2: class { setCredentials() { /* tidak dipakai */ } }, GoogleAuth: class {} },
  drive: () => driveClient,
  sheets: () => sheetsClient,
};

/** Perilaku Apps Script yang ter-deploy: berkas yang dibuatnya menjadi miliknya. */
export function appsScript(body: any): object {
  const trash = (ids: string[], trashed: boolean) => ids.forEach(id => { const hit = state.drive.get(id); if (hit?.owner === 'script') hit.trashed = trashed; });
  switch (body.action) {
    case 'upload': {
      const same = [...state.drive.values()].find(f => f.name === body.fileData.name && f.parents.includes(body.folderId) && !f.trashed);
      const file = same || addDriveItem({ name: body.fileData.name, owner: 'script', mimeType: body.fileData.mimeType, parents: [body.folderId] });
      return { success: true, linkFile: `https://drive.test/${file.id}`, fileId: file.id, folderId: body.folderId, folderUrl: `https://drive.test/folders/${body.folderId}` };
    }
    case 'trashDrive': trash(body.data.fileIds, true); return { success: true };
    case 'restoreFromTrash': trash(body.data.fileIds, false); return { success: true };
    default: return { success: false, message: `Aksi tidak dikenal: ${body.action}` };
  }
}

/* ── Cloudinary ────────────────────────────────────────────────── */

const assets = new Map<string, string>();
export const v2 = {
  config: () => undefined,
  uploader: {
    upload: async (data: string, options: any) => {
      await new Promise(resolve => setTimeout(resolve, Math.random() * 20));
      const publicId = `${options.folder}/${options.public_id}`;
      assets.set(publicId, data);
      return { public_id: publicId, secure_url: data }; // data URL dapat diunduh klien tanpa jaringan
    },
    destroy: async (publicId: string) => { assets.delete(publicId); },
  },
};
