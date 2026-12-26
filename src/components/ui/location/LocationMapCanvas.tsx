import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../Icon';
import { createPinIcon, ensureLeaflet, MAP_TILES, type BasemapId } from './leafletLoader';

export interface MapFocusRequest {
  lat: number;
  lng: number;
  zoom?: number;
  nonce: number;
}

interface LocationMapCanvasProps {
  point: { lat: number; lng: number };
  onPick: (point: { lat: number; lng: number }) => void;
  basemap: BasemapId;
  focus?: MapFocusRequest | null;
  interactive?: boolean;
  className?: string;
  ariaLabel?: string;
}

const round6 = (value: number) => Number(value.toFixed(6));

/**
 * Kanvas Leaflet terisolasi. Semua lifecycle peta (init, tile layer, marker,
 * resize, cleanup) ditangani di sini supaya modal lokasi tetap ringkas dan
 * tidak bocor memori saat dibuka-tutup berulang.
 */
export default function LocationMapCanvas({
  point,
  onPick,
  basemap,
  focus,
  interactive = true,
  className = '',
  ariaLabel = 'Peta interaktif untuk memilih titik lokasi',
}: LocationMapCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const tileRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const onPickRef = useRef(onPick);
  const pointRef = useRef(point);
  const basemapRef = useRef(basemap);

  useEffect(() => { onPickRef.current = onPick; }, [onPick]);
  useEffect(() => { pointRef.current = point; }, [point]);
  useEffect(() => { basemapRef.current = basemap; }, [basemap]);

  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [mapMoving, setMapMoving] = useState(false);

  /* Muat Leaflet + inisialisasi peta */
  useEffect(() => {
    let disposed = false;
    const cancelLoad = ensureLeaflet(loadError => {
      if (disposed || !hostRef.current) return;
      const L = window.L;
      if (!L) {
        setError(loadError || 'Peta tidak tersedia.');
        return;
      }
      try {
        if (mapRef.current) {
          try { mapRef.current.remove(); } catch { /* sudah dilepas */ }
        }
        const start = pointRef.current;
        const map = L.map(hostRef.current, {
          center: [start.lat, start.lng],
          zoom: 16,
          zoomControl: interactive,
          attributionControl: true,
          dragging: interactive,
          touchZoom: interactive,
          scrollWheelZoom: interactive,
          doubleClickZoom: interactive,
          boxZoom: interactive,
          keyboard: interactive,
          tap: interactive,
        });
        mapRef.current = map;

        const tile = MAP_TILES[basemapRef.current] || MAP_TILES.osm;
        tileRef.current = L.tileLayer(tile.url, {
          attribution: tile.attr,
          maxZoom: tile.maxZoom,
        }).addTo(map);

        const marker = L.marker([start.lat, start.lng], {
          icon: createPinIcon(L),
          draggable: interactive,
          keyboard: false,
          title: 'Titik lokasi laporan',
          zIndexOffset: 500,
        }).addTo(map);
        markerRef.current = marker;

        const commitLatLng = (latlng: { lat: number; lng: number }) => {
          const next = { lat: round6(latlng.lat), lng: round6(latlng.lng) };
          onPickRef.current(next);
        };

        marker.on('dragstart', () => setMapMoving(true));
        marker.on('dragend', () => {
          setMapMoving(false);
          commitLatLng(marker.getLatLng());
        });
        map.on('click', (event: any) => {
          if (!interactive) return;
          marker.setLatLng(event.latlng);
          commitLatLng(event.latlng);
        });
        map.on('dragstart zoomstart', () => setMapMoving(true));
        map.on('dragend zoomend', () => setMapMoving(false));

        setReady(true);
        window.setTimeout(() => {
          if (disposed) return;
          try { map.invalidateSize(); } catch { /* peta sudah dilepas */ }
        }, 140);
      } catch (cause) {
        setError((cause as Error)?.message || 'Peta gagal dimuat.');
      }
    });

    return () => {
      disposed = true;
      cancelLoad();
      if (mapRef.current) {
        try { mapRef.current.remove(); } catch { /* abaikan */ }
      }
      mapRef.current = null;
      markerRef.current = null;
      tileRef.current = null;
    };
    // Peta sengaja diinisialisasi sekali per mount; perubahan titik/basemap
    // ditangani effect terpisah di bawah.
  }, [interactive]);

  /* Sinkronkan titik dari parent (mis. hasil pencarian / input koordinat) */
  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker || !ready) return;
    const current = marker.getLatLng();
    const currentLat = round6(current.lat);
    const currentLng = round6(current.lng);
    const nextLat = round6(point.lat);
    const nextLng = round6(point.lng);
    if (currentLat === nextLat && currentLng === nextLng) return;
    marker.setLatLng([nextLat, nextLng]);
    if (interactive) map.panTo([nextLat, nextLng], { animate: true, duration: 0.28 });
  }, [point.lat, point.lng, ready, interactive]);

  /* Ganti basemap tanpa menghancurkan peta */
  useEffect(() => {
    const L = window.L;
    const map = mapRef.current;
    if (!L || !map || !ready) return;
    if (tileRef.current) {
      try { map.removeLayer(tileRef.current); } catch { /* abaikan */ }
    }
    const tile = MAP_TILES[basemap] || MAP_TILES.osm;
    tileRef.current = L.tileLayer(tile.url, {
      attribution: tile.attr,
      maxZoom: tile.maxZoom,
    }).addTo(map);
    if (tileRef.current.bringToBack) tileRef.current.bringToBack();
  }, [basemap, ready]);

  /* Fokus peta saat pengguna memilih hasil pencarian / lokasi saya */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !focus) return;
    try {
      map.setView([focus.lat, focus.lng], focus.zoom ?? 17, { animate: true });
    } catch { /* abaikan */ }
  }, [focus, ready]);

  const recenter = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    try { map.setView([point.lat, point.lng], Math.max(map.getZoom() || 16, 17), { animate: true }); } catch { /* abaikan */ }
  }, [point.lat, point.lng]);

  return (
    <div className={`relative w-full h-[210px] sm:h-[230px] min-h-[190px] bg-[var(--wa-panel-header-2)] ${className}`.trim()}>
      <div ref={hostRef} className="absolute inset-0 z-[1] h-full w-full" role="application" aria-label={ariaLabel} />

      {!ready && !error ? (
        <div className="absolute inset-0 z-[400] flex items-center justify-center gap-3 bg-white/85 dark:bg-[var(--wa-app-bg)]/75 px-5 text-[13px] font-semibold text-[var(--wa-text-muted)] dark:text-[var(--wa-text-muted)]" role="status">
          <Icon name="loader" className="spin" />
          <span>Menyiapkan peta…</span>
        </div>
      ) : null}

      {error ? (
        <div className="absolute inset-0 z-[400] flex flex-col items-center justify-center gap-2 bg-white/90 dark:bg-[var(--wa-panel)]/90 px-6 text-center" role="alert">
          <Icon name="cloudOff" className="text-[var(--wa-text-muted)]" />
          <div className="flex flex-col gap-1">
            <strong className="text-[13px] text-[var(--wa-text)] dark:text-[var(--wa-text)]">Peta belum bisa dimuat</strong>
            <span className="text-[12px] leading-relaxed text-[var(--wa-text-muted)] dark:text-[var(--wa-text-muted)]">{error} Anda tetap bisa mengetik alamat & koordinat manual.</span>
          </div>
        </div>
      ) : null}

      {ready && !error ? (
        <>
          {mapMoving ? (
            <span className="absolute left-1/2 bottom-[2.6rem] z-[900] -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)]/95 px-2.5 py-1 text-[10px] font-semibold text-[var(--wa-text)] shadow-sm backdrop-blur-sm whitespace-nowrap" aria-live="polite">
              <Icon name="mapPin" size={12} /> Lepas pin untuk memperbarui alamat
            </span>
          ) : null}
          <button
            type="button"
            className="absolute right-2 bottom-7 z-[900] grid h-8 w-8 place-items-center rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)]/95 text-[var(--wa-text)] shadow-sm backdrop-blur-sm hover:bg-[var(--wa-list-hover)] transition-colors"
            onClick={recenter}
            title="Pusatkan ke pin"
            aria-label="Pusatkan peta ke pin"
          >
            <Icon name="crosshair" size={14} />
          </button>
        </>
      ) : null}
    </div>
  );
}
