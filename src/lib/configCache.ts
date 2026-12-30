type DynamicFieldType =
  | 'text'
  | 'number'
  | 'date'
  | 'time'
  | 'datetime'
  | 'multiline'
  | 'location'
  | 'photo'
  | 'file'
  | 'select'
  | 'radio'
  | 'checklist';

interface DynamicField {
  key: string;
  label: string;
  aliases?: string[];
  required?: boolean;
  type?: DynamicFieldType | string;
  placeholder?: string;
  options?: string[];
  helper?: string;
}

export interface DynamicFormat {
  template?: string;
  fields?: DynamicField[];
  whatsappTemplate?: string;
  whatsappHeader?: string;
  whatsappFooter?: string;
  version?: number;
}

export type DynamicCategory = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  order?: number;
  active?: boolean;
};

export type DynamicSubcategory = DynamicCategory & {
  categoryId: string;
  format?: DynamicFormat;
};

export type DynamicConfig = {
  success: boolean;
  fallback: boolean;
  categories: DynamicCategory[];
  subcategories: DynamicSubcategory[];
  message?: string;
};

const MEM: { data: DynamicConfig | null; at: number; inflight: Promise<DynamicConfig> | null } = { data: null, at: 0, inflight: null };
const KEY = 'sadewa:cfg:v2';
const LEGACY_KEY = 'sadewa:cfg:v1';
const TTL = 4_000; // cepat berefek setelah admin simpan (ikon/kategori/sub/format)

function isConfig(value: unknown): value is { data: DynamicConfig; at: number } {
  const candidate = value as { data?: DynamicConfig; at?: number } | null;
  return Boolean(
    candidate &&
    candidate.data?.success === true &&
    Array.isArray(candidate.data.categories) &&
    Array.isArray(candidate.data.subcategories) &&
    typeof candidate.at === 'number',
  );
}

function readSession(): { data: DynamicConfig; at: number } | null {
  try {
    const raw = sessionStorage.getItem(KEY) || sessionStorage.getItem(LEGACY_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (isConfig(value)) return value;
  } catch { /* sessionStorage tidak tersedia / data rusak */ }
  return null;
}

function writeSession(data: DynamicConfig) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ data, at: Date.now() }));
    sessionStorage.removeItem(LEGACY_KEY);
  } catch { /* kuota penuh — abaikan */ }
}

const CONFIG_TIMEOUT = 15_000;

async function fetchFresh(force = false): Promise<DynamicConfig> {
  const url = force ? `/api/config?force=1&t=${Date.now()}` : '/api/config';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CONFIG_TIMEOUT);
  try {
    const r = await fetch(url, { cache: 'no-store', signal: controller.signal });
    const data = await r.json().catch(() => null) as DynamicConfig | null;
    if (!r.ok || !data?.success || !Array.isArray(data.categories) || !Array.isArray(data.subcategories)) {
      throw new Error(data?.message || `Gagal memuat kategori laporan (HTTP ${r.status}).`);
    }
    MEM.data = data;
    MEM.at = Date.now();
    writeSession(data);
    return data;
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') {
      throw new Error('Permintaan terlalu lama. Periksa koneksi internet lalu coba lagi.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/** Konfigurasi terakhir yang diketahui, tanpa menunggu jaringan. */
export function peekConfig(): DynamicConfig | null {
  if (!MEM.data) {
    const s = readSession();
    if (s) { MEM.data = s.data; MEM.at = s.at; }
  }
  return MEM.data;
}

/** Stale-while-revalidate: kembalikan cache instan bila ada, revalidasi di latar. Gesit & tetap segar. */
export async function fetchConfigSWR(opts?: { force?: boolean }): Promise<DynamicConfig> {
  const now = Date.now();
  if (!opts?.force && peekConfig()?.categories.length && now - MEM.at < TTL) return MEM.data!;
  if (MEM.inflight) {
    return opts?.force || !MEM.data?.categories.length ? MEM.inflight : MEM.data;
  }
  MEM.inflight = fetchFresh(Boolean(opts?.force)).finally(() => { MEM.inflight = null; });
  if (opts?.force || !MEM.data?.categories.length) return MEM.inflight;
  MEM.inflight.catch(() => { /* revalidasi latar gagal tidak mengganggu cache */ });
  return MEM.data;
}

/** Cari subkategori dari slug/id, fallback pencocokan nama (case-insensitive). */
export function findSubcategory(cfg: DynamicConfig | null | undefined, key?: string | null): DynamicSubcategory | null {
  const needle = String(key || '').trim().toLowerCase();
  if (!cfg || !needle) return null;
  const exact = cfg.subcategories.find(s => s.slug === key || s.id === key);
  if (exact) return exact;
  return cfg.subcategories.find(s => String(s.slug || '').toLowerCase() === needle || String(s.id || '').toLowerCase() === needle) || null;
}

