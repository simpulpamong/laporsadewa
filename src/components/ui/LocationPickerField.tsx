import { useCallback, useMemo, useState } from 'react';
import { Crosshair, LoaderCircle, MapPin, X } from 'lucide-react';
import LocationPickerModal from './location/LocationPickerModal';
import {
  describeGeoError,
  formatLatLng,
  formatLocationValue,
  parseLocationValue,
  rememberLocation,
  type LocationPoint,
} from './location/locationValue';
import { reverseGeocode } from '@/features/core/geocoding';

interface LocationPickerFieldProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

function currentPosition(timeout = 12_000): Promise<GeolocationPosition> {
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

/**
 * Kolom lokasi: ketik alamat bebas, pilih titik lewat peta interaktif, atau
 * ambil titik GPS perangkat langsung dari tombol cepat.
 * Styling mandiri di TSX.
 */
export default function LocationPickerField({
  id,
  value,
  onChange,
  placeholder = 'Tulis alamat atau pilih titik di peta…',
  disabled = false,
}: LocationPickerFieldProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [quickError, setQuickError] = useState('');
  const [quickNote, setQuickNote] = useState('');

  const parsed = useMemo(() => parseLocationValue(value), [value]);
  const hasValue = Boolean(String(value || '').trim());

  const openPicker = useCallback(() => {
    setQuickError('');
    setQuickNote('');
    setModalOpen(true);
  }, []);

  const pickDeviceLocation = useCallback(async () => {
    if (locating || disabled) return;
    setLocating(true);
    setQuickError('');
    setQuickNote('');
    try {
      const position = await currentPosition();
      const point: LocationPoint = {
        lat: Number(position.coords.latitude.toFixed(6)),
        lng: Number(position.coords.longitude.toFixed(6)),
      };
      let address = '';
      try {
        const result = await reverseGeocode(point.lat, point.lng);
        address = result.full || [result.road, ...(result.parts || [])].filter(Boolean).join(', ');
      } catch {
        address = '';
      }
      const finalAddress = address || formatLatLng(point);
      onChange(formatLocationValue(finalAddress, point));
      rememberLocation(finalAddress, point);
      setQuickNote('Lokasi perangkat berhasil dipakai. Anda bisa menyunting alamat bila perlu.');
    } catch (cause) {
      const geoError = cause as GeolocationPositionError;
      setQuickError(describeGeoError(geoError && typeof geoError.code === 'number' ? geoError : null));
    } finally {
      setLocating(false);
    }
  }, [locating, disabled, onChange]);

  const inputCls = 'w-full min-h-[50px] h-[50px] rounded-[10px] border border-[var(--wa-border)]/70 bg-[var(--wa-panel)]/45 text-[15px] text-[var(--wa-text)] px-[14px] pr-11 py-3 outline-none transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-[var(--wa-text-muted)] dark:placeholder:text-[var(--wa-text-muted)] hover:border-[rgba(134,150,160,0.35)] focus:border-[var(--wa-accent)] focus:ring-4 focus:ring-[var(--wa-accent)]/10 disabled:opacity-45 disabled:cursor-not-allowed text-ellipsis';

  return (
    <>
      <div className="flex flex-col gap-2.5 min-w-0">
        <div className="relative">
          <input
            id={id}
            type="text"
            className={inputCls}
            value={value}
            disabled={disabled}
            placeholder={placeholder}
            onChange={event => {
              onChange(event.target.value);
              setQuickError('');
              setQuickNote('');
            }}
            aria-describedby={id ? `${id}-hint` : undefined}
          />
          {hasValue ? (
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 grid h-7 w-7 place-items-center rounded-lg border border-[var(--wa-border)] bg-[var(--wa-panel)] text-[var(--wa-icon)] hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-500/10 transition-colors"
              onClick={() => {
                onChange('');
                setQuickNote('');
                setQuickError('');
              }}
              aria-label="Kosongkan lokasi"
              title="Kosongkan lokasi"
              disabled={disabled}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openPicker}
            disabled={disabled}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[var(--wa-border)] bg-[var(--wa-panel)] px-3 py-2 text-[12px] font-semibold text-[var(--wa-text)] transition-colors hover:bg-[var(--wa-list-hover)] disabled:opacity-50"
          >
            <MapPin className="w-4 h-4 text-[var(--wa-text)]" /> Pilih di Peta
          </button>
          <button
            type="button"
            onClick={() => void pickDeviceLocation()}
            disabled={disabled || locating}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[var(--wa-border)] bg-[var(--wa-panel)] px-3 py-2 text-[12px] font-semibold text-[var(--wa-text)] transition-colors hover:bg-[var(--wa-list-hover)] disabled:opacity-50"
          >
            {locating ? <LoaderCircle className="w-4 h-4 animate-spin-custom" /> : <Crosshair className="w-4 h-4 text-[var(--wa-text)]" />}
            {locating ? 'Mencari lokasi…' : 'Lokasi Saya'}
          </button>
          {parsed.coords ? (
            <span id={id ? `${id}-hint` : undefined} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--wa-text-muted)] px-1">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--wa-accent)]" /> Koordinat tersimpan
            </span>
          ) : null}
        </div>

        {quickNote ? (
          <p className="m-0 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-[12px] leading-relaxed text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200" role="status">
            <span className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
            <span>{quickNote}</span>
          </p>
        ) : null}
        {quickError ? (
          <p className="m-0 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-[12px] leading-relaxed text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-200" role="alert">
            <span className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
            <span>{quickError}</span>
          </p>
        ) : null}
      </div>

      <LocationPickerModal
        open={modalOpen}
        value={value}
        onClose={() => setModalOpen(false)}
        onApply={onChange}
      />
    </>
  );
}
