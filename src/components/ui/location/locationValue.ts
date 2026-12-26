export interface LocationPoint {
  lat: number;
  lng: number;
}

interface ParsedLocationValue {
  address: string;
  coords: LocationPoint | null;
}

export interface RecentLocation extends LocationPoint {
  address: string;
  usedAt: number;
  label?: string;
}

export const MAP_CENTER: LocationPoint = { lat: -7.8697, lng: 111.4708 };
const RECENT_KEY = 'sadewa:v5:recent-locations';
const MAX_RECENT = 6;

export function isValidPoint(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}


/** Ambil pasangan koordinat dari teks alamat bebas. */
export function parseLocationValue(value?: string | null): ParsedLocationValue {
  const raw = String(value || '').trim();
  if (!raw) return { address: '', coords: null };
  const match = /\(?\s*(-?\d{1,2}[.,]\d+)\s*[,;]\s*(-?\d{1,3}[.,]\d+)\s*\)?/m.exec(raw);
  if (!match) return { address: raw, coords: null };
  const lat = Number(match[1].replace(',', '.'));
  const lng = Number(match[2].replace(',', '.'));
  if (!isValidPoint(lat, lng)) return { address: raw, coords: null };
  const address = raw.replace(match[0], '').replace(/[\s,;()]+$/g, '').replace(/^[\s,;()]+/g, '').trim();
  return { address: address || raw, coords: { lat, lng } };
}

/** Format nilai kolom lokasi: alamat + koordinat agar bisa dipulihkan & dipakai watermark. */
export function formatLocationValue(address: string, coords: LocationPoint | null): string {
  const clean = String(address || '').trim().replace(/[\s,;]+$/g, '');
  if (coords && isValidPoint(coords.lat, coords.lng)) {
    const suffix = `(${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)})`;
    return clean ? `${clean} ${suffix}` : suffix;
  }
  return clean;
}

export function formatLatLng(coords: LocationPoint): string {
  return `${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`;
}

export function readRecentLocations(): RecentLocation[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is RecentLocation => Boolean(
        item && typeof item.address === 'string' &&
        typeof item.lat === 'number' && typeof item.lng === 'number' &&
        isValidPoint(item.lat, item.lng),
      ))
      .slice(0, MAX_RECENT);
  } catch {
    return [];
  }
}

export function rememberLocation(address: string, coords: LocationPoint): RecentLocation[] {
  const clean = String(address || '').trim();
  if (!clean || !isValidPoint(coords.lat, coords.lng)) return readRecentLocations();
  const entry: RecentLocation = {
    address: clean,
    lat: Number(coords.lat.toFixed(6)),
    lng: Number(coords.lng.toFixed(6)),
    usedAt: Date.now(),
  };
  const current = readRecentLocations();
  const deduped = current.filter(item => {
    const distance = Math.abs(item.lat - entry.lat) + Math.abs(item.lng - entry.lng);
    return distance > 0.00002 && item.address.toLowerCase() !== entry.address.toLowerCase();
  });
  const next = [entry, ...deduped].slice(0, MAX_RECENT);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch { /* abaikan kuota penuh */ }
  return next;
}


export function describeGeoError(error: GeolocationPositionError | null | undefined): string {
  if (!error) return 'Lokasi perangkat tidak tersedia.';
  switch (error.code) {
    case 1: return 'Izin lokasi ditolak. Aktifkan izin lokasi di pengaturan browser lalu coba lagi.';
    case 2: return 'Sinyal lokasi tidak tersedia. Pastikan GPS aktif lalu coba lagi.';
    case 3: return 'Waktu pencarian lokasi habis. Coba di area terbuka atau pilih titik manual di peta.';
    default: return error.message || 'Gagal membaca lokasi perangkat.';
  }
}
