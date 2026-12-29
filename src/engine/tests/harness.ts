/** Menjalankan server aplikasi yang asli di atas layanan tiruan, lengkap dengan XHR untuk klien pengirim. */
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { addDriveItem, appsScript, state } from './fakes';

const FAKED = /^(firebase-admin\/(app|firestore)|googleapis|cloudinary)$/;

const listen = (handler: http.RequestListener) => new Promise<{ url: string; close: () => void }>(resolve => {
  const server = http.createServer(handler).listen(0, '127.0.0.1', () => resolve({
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () => { server.close(); server.closeAllConnections(); },
  }));
});

/** XHR secukupnya untuk engine/transfer: progres unggah lalu respons. */
class FakeXhr {
  upload: { onprogress?: (e: object) => void; onload?: () => void } = {};
  onload?: () => void; onerror?: () => void; ontimeout?: () => void;
  status = 0; responseText = ''; timeout = 0;
  private url = ''; private headers: Record<string, string> = {};
  open(_method: string, url: string) { this.url = url; }
  setRequestHeader(name: string, value: string) { this.headers[name] = value; }
  async send(body: string) {
    this.upload.onprogress?.({ lengthComputable: true, loaded: body.length / 2, total: body.length });
    try {
      const response = await fetch(this.url, { method: 'POST', headers: this.headers, body });
      this.upload.onload?.();
      this.status = response.status; this.responseText = await response.text();
      this.onload?.();
    } catch { this.onerror?.(); }
  }
}

/** FileReader secukupnya untuk engine/transfer. */
class FakeFileReader {
  result = ''; onload?: () => void; onerror?: () => void;
  async readAsDataURL(blob: Blob) {
    this.result = `data:${blob.type};base64,${Buffer.from(await blob.arrayBuffer()).toString('base64')}`;
    this.onload?.();
  }
}

export async function startApp(entry: string) {
  const root = process.cwd();
  const outfile = path.join(root, 'node_modules/.cache/sadewa-test', `app-${process.pid}.mjs`);
  await build({
    entryPoints: [path.join(root, entry)], outfile, bundle: true, platform: 'node', format: 'esm', logLevel: 'error',
    external: ['vite'],
    plugins: [{
      name: 'layanan-tiruan',
      setup(b) {
        b.onResolve({ filter: FAKED }, () => ({ path: path.join(root, 'src/engine/tests/fakes.ts') }));
        b.onResolve({ filter: /^[^./]/ }, args => (args.kind === 'entry-point' || path.isAbsolute(args.path) ? undefined : { path: args.path, external: true }));
      },
    }],
  });

  const script = await listen(async (req, res) => {
    let raw = ''; for await (const chunk of req) raw += chunk;
    res.setHeader('Content-Type', 'application/json').end(JSON.stringify(appsScript(JSON.parse(raw))));
  });
  // Nilai tiruan menimpa .env, jadi pengujian tidak mungkin menyentuh layanan produksi.
  Object.assign(process.env, {
    VERCEL: '1', APPS_SCRIPT_URL: script.url, APPS_SCRIPT_TOKEN: 'uji', GOOGLE_SHEET_ID: 'sheet-uji',
    GOOGLE_DRIVE_FOLDER_ID: addDriveItem({ name: 'ROOT', owner: 'sa' }).id, FIREBASE_SERVICE_ACCOUNT: '{}',
    GOOGLE_SERVICE_ACCOUNT_JSON: '{}', DEVELOPER_EMAIL: '', GOOGLE_REFRESH_TOKEN: '',
    CLOUDINARY_CLOUD_NAME: 'uji', CLOUDINARY_API_KEY: 'uji', CLOUDINARY_API_SECRET: 'uji',
  });
  const { default: handler } = await import(pathToFileURL(outfile).href);
  const app = await listen(handler);
  Object.assign(globalThis, { XMLHttpRequest: FakeXhr, FileReader: FakeFileReader });
  return { url: app.url, close: () => { app.close(); script.close(); } };
}

/** Subkategori uji dengan setiap jenis kolom. */
export const FIELDS = [
  { key: 'tanggal', label: 'Tanggal', type: 'date', required: true },
  { key: 'jam', label: 'Jam Kejadian', type: 'time' },
  { key: 'mulai', label: 'Mulai Kegiatan', type: 'datetime' },
  { key: 'lokasi', label: 'Lokasi', type: 'location', required: true },
  { key: 'jenis', label: 'Jenis', type: 'select', options: ['Kebakaran', 'Evakuasi'] },
  { key: 'status_akhir', label: 'Status Akhir', type: 'radio', options: ['Tuntas', 'Lanjut'] },
  { key: 'apd', label: 'APD', type: 'checklist', options: ['Helm, rompi', 'Sepatu'] },
  { key: 'barang', label: 'Barang', type: 'table', options: ['Nama', 'Jumlah'] },
  { key: 'korban', label: 'Jumlah Korban', type: 'number' },
  { key: 'kronologi', label: 'Kronologi', type: 'multiline' },
  { key: 'pelapor', label: 'Pelapor', type: 'text', role: 'pelapor' },
] as const;

export function seedCategories() {
  state.docs.set('report_categories', new Map([['cat1', { name: 'DAMKAR', slug: 'damkar', order: 1, active: true }], ['cat2', { name: 'TIBUM', slug: 'tibum', order: 2, active: true }]]));
  state.docs.set('report_subcategories', new Map([
    ['sub1', { name: 'Kebakaran', slug: 'kebakaran', categoryId: 'cat1', order: 1, active: true, format: { fields: FIELDS, template: '', version: 1 } }],
    ['sub2', { name: 'Piket', slug: 'piket', categoryId: 'cat2', order: 1, active: true, format: { fields: FIELDS.slice(0, 4), template: '' } }],
  ]));
}

/** JPEG semu yang unik per nomor; server hanya memeriksa tanda tangan berkasnya. */
export const jpeg = (seed: number) => `data:image/jpeg;base64,${Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(3_000, seed)]).toString('base64')}`;
