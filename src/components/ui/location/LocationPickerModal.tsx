import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import Icon from '../Icon';
import { reverseGeocode, searchPlaces, type SearchPlace } from '@/features/core/geocoding';
import LocationMapCanvas, { type MapFocusRequest } from './LocationMapCanvas';
import type { BasemapId } from './leafletLoader';
import {
  MAP_CENTER,
  describeGeoError,
  formatLatLng,
  formatLocationValue,
  isValidPoint,
  parseLocationValue,
  readRecentLocations,
  rememberLocation,
  type LocationPoint,
  type RecentLocation,
} from './locationValue';

interface LocationPickerModalProps {
  open: boolean;
  value: string;
  onClose: () => void;
  onApply: (value: string) => void;
  title?: string;
}

function round6(value: number): number {
  return Number(value.toFixed(6));
}

function getDevicePosition(timeout = 12_000): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Perangkat tidak mendukung geolokasi.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout,
      maximumAge: 15_000,
    });
  });
}

function accuracyLabel(accuracy: number | null): string {
  if (accuracy === null || !Number.isFinite(accuracy)) return '';
  if (accuracy <= 15) return `Akurasi tinggi ±${Math.round(accuracy)} m`;
  if (accuracy <= 50) return `Akurasi baik ±${Math.round(accuracy)} m`;
  return `Akurasi kasar ±${Math.round(accuracy)} m`;
}

/**
 * Modal pemilih lokasi profesional:
 *  - pencarian tempat (Nominatim) dengan debounce & pilihan keyboard,
 *  - peta Leaflet (street/satelit) dengan pin yang dapat digeser,
 *  - tombol "Lokasi Saya" dengan GPS akurasi tinggi,
 *  - input koordinat manual + reverse geocoding otomatis,
 *  - alamat dapat diedit dan riwayat lokasi tersimpan lokal.
 */
export default function LocationPickerModal({
  open,
  value,
  onClose,
  onApply,
  title = 'Pilih titik lokasi',
}: LocationPickerModalProps) {
  const [point, setPoint] = useState<LocationPoint>(MAP_CENTER);
  const [address, setAddress] = useState('');
  const [basemap, setBasemap] = useState<BasemapId>('osm');
  const [resolving, setResolving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [focus, setFocus] = useState<MapFocusRequest | null>(null);
  const [recents, setRecents] = useState<RecentLocation[]>([]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchPlace[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchError, setSearchError] = useState('');

  const panelRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const reverseTokenRef = useRef(0);
  const skipResolveRef = useRef(false);
  const searchTokenRef = useRef(0);
  const focusNonceRef = useRef(0);

  /* ── Inisialisasi saat dibuka ──────────────────────────────────── */
  useEffect(() => {
    if (!open) return;
    const parsed = parseLocationValue(value);
    const start = parsed.coords || MAP_CENTER;
    /* eslint-disable react-hooks/set-state-in-effect -- intentional modal-open reset */
    setPoint(start);
    setAddress(parsed.address || '');
    setBasemap('osm');
    setResolving(false);
    setLocating(false);
    setAccuracy(null);
    setNotice('');
    setError('');
    setQuery('');
    setResults([]);
    setSearchOpen(false);
    setSearchError('');
    setRecents(readRecentLocations());
    skipResolveRef.current = Boolean(parsed.address);
    setFocus(null);
    reverseTokenRef.current += 1;
  }, [open, value]);

  /* ESC + kunci scroll + fokus awal */
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  /* ── Reverse geocoding otomatis saat titik berubah ─────────────── */
  useEffect(() => {
    if (!open) return;
    if (skipResolveRef.current) {
      skipResolveRef.current = false;
      return;
    }
    const token = ++reverseTokenRef.current;
    setResolving(true);
    const timer = window.setTimeout(async () => {
      try {
        const result = await reverseGeocode(point.lat, point.lng);
        if (token !== reverseTokenRef.current) return;
        const label = result.full || [result.road, ...(result.parts || [])].filter(Boolean).join(', ');
        if (label) setAddress(label);
      } catch {
        if (token === reverseTokenRef.current) {
          setAddress(current => current || formatLatLng(point));
        }
      } finally {
        if (token === reverseTokenRef.current) setResolving(false);
      }
    }, 420);
    return () => window.clearTimeout(timer);
  }, [open, point]);

  /* ── Pencarian tempat dengan debounce ──────────────────────────── */
  useEffect(() => {
    if (!open) return;
    const keyword = query.trim();
    if (keyword.length < 3) {
      /* eslint-disable react-hooks/set-state-in-effect -- reset search state for short query */
      setResults([]);
      setSearching(false);
      setSearchError('');
      /* eslint-enable react-hooks/set-state-in-effect */
      return;
    }
    const token = ++searchTokenRef.current;
    setSearching(true);
    setSearchError('');
    const timer = window.setTimeout(async () => {
      try {
        const items = await searchPlaces(keyword);
        if (token !== searchTokenRef.current) return;
        setResults(items);
        setSearchOpen(true);
        if (!items.length) setSearchError('Tempat tidak ditemukan. Coba nama jalan, dukuh, atau kecamatan.');
      } catch {
        if (token === searchTokenRef.current) setSearchError('Pencarian sedang tidak tersedia. Pilih titik langsung di peta.');
      } finally {
        if (token === searchTokenRef.current) setSearching(false);
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [open, query]);

  const moveTo = useCallback((next: LocationPoint, options?: { resolve?: boolean; zoom?: number }) => {
    const safe = { lat: round6(next.lat), lng: round6(next.lng) };
    skipResolveRef.current = options?.resolve === false;
    setPoint(safe);
    focusNonceRef.current += 1;
    setFocus({ lat: safe.lat, lng: safe.lng, zoom: options?.zoom ?? 17, nonce: focusNonceRef.current });
    setError('');
  }, []);

  const onMapPick = useCallback((next: LocationPoint) => {
    const safe = { lat: round6(next.lat), lng: round6(next.lng) };
    setPoint(safe);
    setError('');
  }, []);


  const locateMe = useCallback(async () => {
    if (locating) return;
    setLocating(true);
    setError('');
    setNotice('');
    try {
      const position = await getDevicePosition();
      const next = {
        lat: round6(position.coords.latitude),
        lng: round6(position.coords.longitude),
      };
      setAccuracy(position.coords.accuracy ?? null);
      moveTo(next, { resolve: true, zoom: 18 });
      setNotice('Lokasi perangkat ditemukan. Geser pin bila perlu penyesuaian.');
    } catch (cause) {
      const geoError = cause as GeolocationPositionError;
      setError(describeGeoError(geoError && typeof geoError.code === 'number' ? geoError : null));
    } finally {
      setLocating(false);
    }
  }, [locating, moveTo]);

  const chooseSearchResult = useCallback((place: SearchPlace) => {
    const next = { lat: round6(place.lat), lng: round6(place.lng) };
    skipResolveRef.current = true;
    setPoint(next);
    setAddress(place.label);
    setQuery(place.shortLabel || place.label);
    setResults([]);
    setSearchOpen(false);
    setSearchError('');
    setError('');
    focusNonceRef.current += 1;
    setFocus({ lat: next.lat, lng: next.lng, zoom: 17, nonce: focusNonceRef.current });
    searchInputRef.current?.blur();
  }, []);

  const chooseRecent = useCallback((recent: RecentLocation) => {
    skipResolveRef.current = true;
    const next = { lat: recent.lat, lng: recent.lng };
    setPoint(next);
    setAddress(recent.address);
    setQuery('');
    setResults([]);
    setSearchOpen(false);
    setError('');
    focusNonceRef.current += 1;
    setFocus({ lat: next.lat, lng: next.lng, zoom: 17, nonce: focusNonceRef.current });
  }, []);

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && results.length > 0) {
      event.preventDefault();
      chooseSearchResult(results[0]);
    }
    if (event.key === 'Escape' && searchOpen) {
      event.preventDefault();
      event.stopPropagation();
      setSearchOpen(false);
    }
  };

  const handleUse = useCallback(() => {
    if (!isValidPoint(point.lat, point.lng)) {
      setError('Titik lokasi belum valid. Periksa koordinat lalu coba lagi.');
      return;
    }
    const finalAddress = address.trim() || formatLatLng(point);
    const formatted = formatLocationValue(finalAddress, point);
    setRecents(rememberLocation(finalAddress, point));
    onApply(formatted);
    onClose();
  }, [point, address, onApply, onClose]);

  const handleClear = useCallback(() => {
    onApply('');
    onClose();
  }, [onApply, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[1300] flex items-end sm:items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="w-full max-w-[760px] max-h-[min(94dvh,900px)] overflow-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 border-b-0 sm:border-b rounded-t-[20px] sm:rounded-[20px] shadow-2xl flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="loc-modal-title"
      >
        <div className="sm:hidden mx-auto mt-2 mb-0 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-600 shrink-0" aria-hidden="true" />
        <header className="flex items-start justify-between gap-4 px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-700/70 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300" aria-hidden="true"><Icon name="mapPin" /></span>
            <div>
              <span className="block text-[10px] font-extrabold tracking-[0.08em] uppercase text-slate-500 mb-1">Lokasi kejadian</span>
              <h2 id="loc-modal-title" className="m-0 text-[18px] font-extrabold text-slate-900 dark:text-slate-100 leading-tight">{title}</h2>
            </div>
          </div>
          <button type="button" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300" onClick={onClose} aria-label="Tutup pemilih lokasi">
            <Icon name="x" />
          </button>
        </header>

        <div className="px-4 sm:px-5 py-4 flex flex-col gap-3.5 overflow-auto">
          {/* Pencarian tempat */}
          <div className="relative">
            <div className="flex items-center gap-2.5 min-h-[48px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/50 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
              <Icon name="search" />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={event => {
                  setQuery(event.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={onSearchKeyDown}
                placeholder="Cari jalan, dukuh, sekolah, atau tempat…"
                aria-label="Cari tempat"
                autoComplete="off"
                className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[14px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 py-3"
              />
              {searching ? (
                <span className="text-slate-400 inline-flex" aria-label="Mencari…"><Icon name="loader" className="spin" /></span>
              ) : query ? (
                <button
                  type="button"
                  className="grid h-7 w-7 place-items-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                  onClick={() => {
                    setQuery('');
                    setResults([]);
                    setSearchError('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Bersihkan pencarian"
                >
                  <Icon name="x" />
                </button>
              ) : null}
            </div>

            {searchOpen && query.trim().length >= 3 ? (
              <div className="absolute top-[calc(100%+6px)] left-0 right-0 z-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg max-h-[280px] overflow-auto p-1.5" role="listbox" aria-label="Hasil pencarian lokasi">
                {searchError && !searching ? (
                  <div className="px-3 py-3 text-[12px] text-slate-500 flex items-center gap-2">
                    <Icon name="search" />
                    <span>{searchError}</span>
                  </div>
                ) : null}
                {results.map(item => (
                  <button
                    key={item.placeId}
                    type="button"
                    role="option"
                    aria-selected={false}
                    className="w-full flex items-start gap-3 px-2.5 py-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors"
                    onClick={() => chooseSearchResult(item)}
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300 mt-0.5" aria-hidden="true"><Icon name="mapPinned" /></span>
                    <span className="min-w-0 flex-1 flex flex-col gap-0.5">
                      <strong className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 truncate">{item.shortLabel}</strong>
                      <small className="text-[11px] text-slate-500 leading-snug line-clamp-2">{item.label}</small>
                    </span>
                    <Icon name="chevronRight" className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  </button>
                ))}
                {!searching && !results.length && !searchError ? (
                  <div className="px-3 py-3 text-[12px] text-slate-500 flex items-center gap-2">
                    <span>Ketik minimal 3 huruf untuk mencari tempat.</span>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {!searchOpen && recents.length > 0 && !query ? (
            <div className="flex flex-col gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500"><Icon name="history" /> Terakhir dipakai</span>
              <div className="flex flex-wrap gap-2">
                {recents.slice(0, 4).map(recent => (
                  <button
                    key={`${recent.lat}-${recent.lng}-${recent.usedAt}`}
                    type="button"
                    className="inline-flex items-center gap-1.5 max-w-full px-3 py-2 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    onClick={() => chooseRecent(recent)}
                    title={recent.address}
                  >
                    <Icon name="mapPin" className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                    <span className="truncate max-w-[260px]">{recent.address}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Peta */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
            <LocationMapCanvas
              point={point}
              onPick={onMapPick}
              basemap={basemap}
              focus={focus}
              className="loc-map-canvas"
              ariaLabel="Peta pemilihan lokasi"
            />

            <div className="absolute left-3 bottom-3 z-[500]">
              <button
                type="button"
                className="inline-flex min-h-[36px] items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-[12px] font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200"
                onClick={locateMe}
                disabled={locating}
              >
                <Icon name={locating ? 'loader' : 'locate'} className={locating ? 'spin' : ''} />
                {locating ? 'Mencari…' : 'Lokasi Saya'}
              </button>
            </div>

            <div className="absolute right-3 top-3 z-[500] inline-flex gap-1.5" role="group" aria-label="Jenis peta">
              <button
                type="button"
                className={`inline-flex min-h-[36px] items-center rounded-xl border px-3 py-2 text-[12px] font-semibold shadow-sm transition-colors ${basemap === 'osm' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white/95 border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-slate-900/95 dark:border-slate-700 dark:text-slate-200'}`}
                onClick={() => setBasemap('osm')}
              >
                Peta
              </button>
              <button
                type="button"
                className={`inline-flex min-h-[36px] items-center rounded-xl border px-3 py-2 text-[12px] font-semibold shadow-sm transition-colors ${basemap === 'sat' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white/95 border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-slate-900/95 dark:border-slate-700 dark:text-slate-200'}`}
                onClick={() => setBasemap('sat')}
              >
                Satelit
              </button>
            </div>
          </div>

          {notice ? (
            <p className="m-0 flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-[12px] leading-relaxed text-blue-800 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-200" role="status">
              <Icon name="info" /> {notice}
              {accuracy !== null ? <span className="ml-auto shrink-0 rounded-full bg-white/70 dark:bg-slate-900/50 px-2 py-0.5 text-[10px] font-semibold">{accuracyLabel(accuracy)}</span> : null}
            </p>
          ) : null}

          {error ? (
            <p className="m-0 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-[12px] leading-relaxed text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-200" role="alert">
              <Icon name="triangleAlert" /> {error}
            </p>
          ) : null}

          {/* Alamat terdeteksi */}
          <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 p-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-slate-800 dark:text-slate-100"><Icon name="mapPin" /> Alamat terdeteksi</span>
              {resolving ? (
                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500" role="status">
                  <Icon name="loader" className="spin" /> Mencari alamat…
                </span>
              ) : null}
            </div>
            <textarea
              className="w-full min-h-[72px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/60 px-3 py-2.5 text-[14px] text-slate-900 dark:text-slate-100 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 resize-y"
              rows={2}
              value={address}
              onChange={event => setAddress(event.target.value)}
              placeholder="Alamat akan terisi otomatis dari titik peta, atau ketik manual…"
              aria-label="Alamat lokasi"
            />
          </div>
        </div>

        <footer className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-slate-700/70 bg-slate-50/80 dark:bg-slate-900/50 shrink-0 flex-wrap">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-rose-600 hover:text-rose-500 disabled:opacity-40 dark:text-rose-400"
            onClick={handleClear}
            disabled={!value.trim() && !address.trim()}
          >
            <Icon name="trash" /> Kosongkan
          </button>
          <div className="flex items-center gap-2 ml-auto">
            <button type="button" className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" onClick={onClose}>
              Batal
            </button>
            <button type="button" className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-blue-700" onClick={handleUse}>
              <Icon name="check" /> Gunakan Lokasi
            </button>
          </div>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
