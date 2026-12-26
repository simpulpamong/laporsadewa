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
import { cn } from '@/lib/cn';
import { usePortalScope } from '../PortalScope';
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

  const { container, scoped } = usePortalScope();
  if (!open || typeof document === 'undefined') return null;

  const target = (scoped && container) ? container : document.body;

  const node = (
    <div
      className={cn(
        'z-[9000] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4',
        scoped ? 'absolute left-0 right-0 bottom-0 top-[68px]' : 'fixed inset-0',
      )}
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="w-full max-w-[540px] max-h-[88dvh] sm:max-h-[min(88dvh,660px)] bg-[var(--wa-panel)] border border-[var(--wa-border)] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="loc-modal-title"
      >
        <div className="sm:hidden shrink-0 flex justify-center pt-2 pb-0.5" aria-hidden="true">
          <div className="h-1 w-9 rounded-full bg-[rgba(134,150,160,0.45)]" />
        </div>

        <header className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--wa-border)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)]" aria-hidden="true">
              <Icon name="mapPin" size={16} />
            </span>
            <div className="min-w-0">
              <h2 id="loc-modal-title" className="m-0 text-[15px] font-bold text-[var(--wa-text)] leading-tight truncate">{title}</h2>
              <p className="m-0 mt-0.5 text-[11px] text-[var(--wa-text-muted)] truncate">Pilih titik di peta atau cari alamat</p>
            </div>
          </div>
          <button
            type="button"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[var(--wa-border)] bg-[var(--wa-panel)] text-[var(--wa-text-muted)] hover:bg-[var(--wa-list-hover)] hover:text-[var(--wa-text)] transition-colors"
            onClick={onClose}
            aria-label="Tutup pemilih lokasi"
          >
            <Icon name="x" size={16} />
          </button>
        </header>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-3.5 flex flex-col gap-3">
          {/* Pencarian tempat */}
          <div className="relative">
            <div className="flex items-center gap-2 min-h-[42px] px-3 rounded-xl border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)]/70 focus-within:border-[var(--wa-accent)] focus-within:ring-4 focus-within:ring-[rgba(var(--wa-accent-rgb),0.12)] transition-[border-color,box-shadow]">
              <Icon name="search" size={16} className="shrink-0 text-[var(--wa-text-muted)]" />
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
                className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[13px] text-[var(--wa-text)] placeholder:text-[var(--wa-text-muted)] py-2.5"
              />
              {searching ? (
                <span className="text-[var(--wa-text-muted)] inline-flex shrink-0" aria-label="Mencari…"><Icon name="loader" size={15} className="spin" /></span>
              ) : query ? (
                <button
                  type="button"
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[var(--wa-chip-bg)] text-[var(--wa-text-muted)] hover:text-[var(--wa-text)] transition-colors"
                  onClick={() => {
                    setQuery('');
                    setResults([]);
                    setSearchError('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Bersihkan pencarian"
                >
                  <Icon name="x" size={13} />
                </button>
              ) : null}
            </div>

            {searchOpen && query.trim().length >= 3 ? (
              <div
                className="absolute top-[calc(100%+6px)] left-0 right-0 z-30 bg-[var(--wa-panel)] border border-[var(--wa-border)] rounded-xl shadow-lg max-h-[220px] overflow-auto p-1.5"
                role="listbox"
                aria-label="Hasil pencarian lokasi"
              >
                {searchError && !searching ? (
                  <div className="px-2.5 py-2.5 text-[11px] text-[var(--wa-text-muted)] flex items-center gap-2">
                    <Icon name="search" size={14} />
                    <span>{searchError}</span>
                  </div>
                ) : null}
                {results.map(item => (
                  <button
                    key={item.placeId}
                    type="button"
                    role="option"
                    aria-selected={false}
                    className="w-full flex items-start gap-2.5 px-2 py-2 rounded-lg hover:bg-[var(--wa-list-hover)] text-left transition-colors"
                    onClick={() => chooseSearchResult(item)}
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)] mt-0.5" aria-hidden="true">
                      <Icon name="mapPinned" size={13} />
                    </span>
                    <span className="min-w-0 flex-1 flex flex-col gap-0.5">
                      <strong className="text-[12px] font-semibold text-[var(--wa-text)] truncate">{item.shortLabel}</strong>
                      <small className="text-[10px] text-[var(--wa-text-muted)] leading-snug line-clamp-2">{item.label}</small>
                    </span>
                    <Icon name="chevronRight" size={14} className="shrink-0 mt-1 text-[var(--wa-text-muted)]" />
                  </button>
                ))}
                {!searching && !results.length && !searchError ? (
                  <div className="px-2.5 py-2.5 text-[11px] text-[var(--wa-text-muted)]">
                    Ketik minimal 3 huruf untuk mencari tempat.
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {!searchOpen && recents.length > 0 && !query ? (
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1 shrink-0 text-[10px] font-semibold text-[var(--wa-text-muted)]">
                <Icon name="history" size={12} /> Terakhir
              </span>
              <div className="flex flex-1 min-w-0 gap-1.5 overflow-x-auto scrollbar-hide">
                {recents.slice(0, 3).map(recent => (
                  <button
                    key={`${recent.lat}-${recent.lng}-${recent.usedAt}`}
                    type="button"
                    className="inline-flex shrink-0 items-center gap-1 max-w-[170px] px-2.5 py-1 rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)] text-[10px] font-semibold text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)] transition-colors"
                    onClick={() => chooseRecent(recent)}
                    title={recent.address}
                  >
                    <Icon name="mapPin" size={11} className="shrink-0 text-[var(--wa-accent)]" />
                    <span className="truncate">{recent.address}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Peta */}
          <div className="loc-map-wrap relative rounded-xl overflow-hidden border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)] shrink-0">
            <LocationMapCanvas
              point={point}
              onPick={onMapPick}
              basemap={basemap}
              focus={focus}
              ariaLabel="Peta pemilihan lokasi"
            />

            <div className="absolute left-2 bottom-2 z-[900]">
              <button
                type="button"
                className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)]/95 px-2.5 py-1 text-[11px] font-semibold text-[var(--wa-text)] shadow-sm backdrop-blur-sm hover:bg-[var(--wa-list-hover)] transition-colors disabled:opacity-70"
                onClick={locateMe}
                disabled={locating}
              >
                <Icon name={locating ? 'loader' : 'locate'} size={13} className={locating ? 'spin' : ''} />
                {locating ? 'Mencari…' : 'Lokasi Saya'}
              </button>
            </div>

            <div
              className="absolute right-2 top-2 z-[900] inline-flex items-center gap-0.5 rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)]/95 p-0.5 shadow-sm backdrop-blur-sm"
              role="group"
              aria-label="Jenis peta"
            >
              <button
                type="button"
                className={cn(
                  'inline-flex min-h-[26px] items-center rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors',
                  basemap === 'osm' ? 'wa-accent-btn shadow-sm' : 'text-[var(--wa-text-muted)] hover:text-[var(--wa-text)]',
                )}
                onClick={() => setBasemap('osm')}
              >
                Peta
              </button>
              <button
                type="button"
                className={cn(
                  'inline-flex min-h-[26px] items-center rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors',
                  basemap === 'sat' ? 'wa-accent-btn shadow-sm' : 'text-[var(--wa-text-muted)] hover:text-[var(--wa-text)]',
                )}
                onClick={() => setBasemap('sat')}
              >
                Satelit
              </button>
            </div>
          </div>

          {notice ? (
            <p className="m-0 flex items-start gap-2 rounded-xl border border-[var(--wa-success-border)] bg-[var(--wa-success-bg)] px-3 py-2 text-[11px] leading-relaxed text-[var(--wa-success-text)]" role="status">
              <Icon name="info" size={14} className="shrink-0 mt-0.5" />
              <span className="min-w-0 flex-1">{notice}</span>
              {accuracy !== null ? (
                <span className="shrink-0 rounded-full border border-[var(--wa-success-border)] bg-[var(--wa-panel)]/70 px-1.5 py-0.5 text-[9px] font-semibold">
                  {accuracyLabel(accuracy)}
                </span>
              ) : null}
            </p>
          ) : null}

          {error ? (
            <p className="m-0 flex items-start gap-2 rounded-xl border border-[var(--wa-danger-border)] bg-[var(--wa-danger-bg)] px-3 py-2 text-[11px] leading-relaxed text-[var(--wa-danger-text)]" role="alert">
              <Icon name="triangleAlert" size={14} className="shrink-0 mt-0.5" />
              <span className="min-w-0 flex-1">{error}</span>
            </p>
          ) : null}

          {/* Alamat terdeteksi */}
          <div className="flex flex-col gap-1.5 rounded-xl border border-[var(--wa-border)] bg-[var(--wa-panel-header-2)]/70 px-3 py-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--wa-text)]">
                <Icon name="mapPin" size={13} className="text-[var(--wa-accent)]" /> Alamat terdeteksi
              </span>
              {resolving ? (
                <span className="inline-flex items-center gap-1 text-[10px] text-[var(--wa-text-muted)]" role="status">
                  <Icon name="loader" size={12} className="spin" /> Mencari alamat…
                </span>
              ) : null}
            </div>
            <textarea
              className="w-full min-h-[58px] rounded-lg border border-[var(--wa-border)] bg-[var(--wa-panel)] px-2.5 py-2 text-[13px] leading-relaxed text-[var(--wa-text)] outline-none focus:border-[var(--wa-accent)] focus:ring-4 focus:ring-[rgba(var(--wa-accent-rgb),0.10)] resize-y placeholder:text-[var(--wa-text-muted)]"
              rows={2}
              value={address}
              onChange={event => setAddress(event.target.value)}
              placeholder="Alamat akan terisi otomatis dari titik peta, atau ketik manual…"
              aria-label="Alamat lokasi"
            />
          </div>
        </div>

        <footer className="shrink-0 flex flex-wrap items-center gap-2 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] sm:pb-3 border-t border-[var(--wa-border)] bg-[var(--wa-panel)]">
          <button
            type="button"
            className="inline-flex min-h-[36px] items-center gap-1.5 text-[12px] font-semibold text-[var(--wa-danger-text)] hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition mr-auto"
            onClick={handleClear}
            disabled={!value.trim() && !address.trim()}
          >
            <Icon name="trash" size={14} /> Kosongkan
          </button>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-[var(--wa-border)] bg-[var(--wa-panel)] px-3.5 py-2 text-[12px] font-semibold text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)] transition-colors"
              onClick={onClose}
            >
              Batal
            </button>
            <button
              type="button"
              className="wa-accent-btn inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-[12px] font-semibold shadow-sm active:scale-[0.98] transition-transform"
              onClick={handleUse}
            >
              <Icon name="check" size={15} /> Gunakan Lokasi
            </button>
          </div>
        </footer>
      </div>
    </div>
  );

  return createPortal(node, target);
}
