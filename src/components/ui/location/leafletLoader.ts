declare global {
  interface Window {
    L?: any;
    __sadewaLeafletLoading?: boolean;
    __sadewaLeafletReady?: Array<() => void>;
    __sadewaLeafletError?: string;
  }
}

const LEAFLET_CSS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
const LEAFLET_JS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';

export const MAP_TILES = {
  osm: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attr: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
    label: 'Peta',
  },
  sat: {
    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    attr: '&copy; Google',
    maxZoom: 20,
    label: 'Satelit',
  },
} as const;

export type BasemapId = keyof typeof MAP_TILES;

/** Muat Leaflet sekali saja dari CDN; aman dipanggil berulang & dari beberapa komponen. */
export function ensureLeaflet(onReady: (error?: string) => void): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    onReady('Peta hanya tersedia di browser.');
    return () => {};
  }
  if (window.L) {
    onReady();
    return () => {};
  }

  window.__sadewaLeafletReady = window.__sadewaLeafletReady || [];
  let cancelled = false;
  const callback = () => {
    if (cancelled) return;
    if (window.L) onReady();
    else onReady(window.__sadewaLeafletError || 'Peta gagal dimuat. Periksa koneksi internet.');
  };
  window.__sadewaLeafletReady.push(callback);

  if (window.__sadewaLeafletError && !window.__sadewaLeafletLoading) {
    window.__sadewaLeafletReady = window.__sadewaLeafletReady.filter(fn => fn !== callback);
    onReady(window.__sadewaLeafletError);
    return () => { cancelled = true; };
  }

  if (window.__sadewaLeafletLoading) {
    return () => { cancelled = true; };
  }

  window.__sadewaLeafletLoading = true;
  window.__sadewaLeafletError = undefined;

  if (!document.getElementById('sadewa-leaflet-css')) {
    const link = document.createElement('link');
    link.id = 'sadewa-leaflet-css';
    link.rel = 'stylesheet';
    link.href = LEAFLET_CSS;
    document.head.appendChild(link);
  }

  const finish = (error?: string) => {
    if (window.__sadewaLeafletLoading === false && !window.__sadewaLeafletReady?.length) return;
    window.__sadewaLeafletLoading = false;
    window.__sadewaLeafletError = error;
    const queue = window.__sadewaLeafletReady || [];
    window.__sadewaLeafletReady = [];
    queue.forEach(fn => fn());
  };

  const existing = document.getElementById('sadewa-leaflet-js') as HTMLScriptElement | null;
  if (existing) {
    const onExistingLoad = () => finish(window.L ? undefined : 'Peta gagal dimuat.');
    const onExistingError = () => finish('Peta gagal dimuat. Periksa koneksi internet.');
    existing.addEventListener('load', onExistingLoad, { once: true });
    existing.addEventListener('error', onExistingError, { once: true });
    return () => {
      cancelled = true;
      existing.removeEventListener('load', onExistingLoad);
      existing.removeEventListener('error', onExistingError);
    };
  }

  const script = document.createElement('script');
  script.id = 'sadewa-leaflet-js';
  script.src = LEAFLET_JS;
  script.async = true;
  script.onload = () => finish(window.L ? undefined : 'Peta gagal dimuat.');
  script.onerror = () => {
    try { script.remove(); } catch { /* abaikan */ }
    finish('Peta gagal dimuat. Periksa koneksi internet.');
  };
  document.head.appendChild(script);

  return () => {
    cancelled = true;
  };
}

export function createPinIcon(L: any): any {
  return L.divIcon({
    className: 'sadewa-map-pin-wrap',
    html: '<span class="sadewa-map-pin"><span class="sadewa-map-pin-dot"></span></span>',
    iconSize: [34, 44],
    iconAnchor: [17, 40],
    popupAnchor: [0, -36],
  });
}
