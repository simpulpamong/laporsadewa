import { useCallback, useState } from 'react';
import { MapPin, Crosshair, Navigation, RotateCcw, LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Group, MiniField, SettingsNotice, type SettingsSection } from './SettingsControls';
import { defaultLocation, type ManualLocation } from '@/features/core/types';
import { reverseGeocode } from '@/features/core/geocoding';

interface Props {
  open: SettingsSection | null;
  onToggle: (id: SettingsSection) => void;
  location: ManualLocation;
  coords: { lat: string; lng: string };
  onUpdateLocation: (p: Partial<ManualLocation>) => void;
  onUpdateCoords: (p: Partial<{ lat: string; lng: string }>) => void;
}

const STRIP = /^(desa|kel\.?|kelurahan|kec\.?|kecamatan|kab\.?|kabupaten|kota|dukuh)\s+/i;

function parseCoords(v: string) {
  const n = Number(v.trim().replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function extractManual(full: string, parts: string[]) {
  const next: Partial<ManualLocation> = {};
  const list = parts.length ? parts : full.split(',').map(s => s.trim()).filter(Boolean);
  for (const p of list) {
    const c = p.trim();
    if (/^kec(\.|amatan)\b/i.test(c))             next.kec = c.replace(/^kec(\.|amatan)\s*/i, '');
    else if (/^(kab\.|kabupaten|kota)\b/i.test(c)) next.kab = c.replace(/^(kab\.|kabupaten|kota)\s*/i, '');
    else if (/^(desa|kel\.|kelurahan)\b/i.test(c)) next.desa = c.replace(/^(desa|kel\.|kelurahan)\s*/i, '');
    else if (/^dukuh\b/i.test(c))                  next.nodukuh = c.replace(/^dukuh\s*/i, '');
  }
  const road = list.find(p => !STRIP.test(p) && !/^\d{5}$/.test(p) && !/indonesia$/i.test(p));
  if (road) {
    const m = /\bNo\.?\s*([\w/-]+)/i.exec(road);
    if (m) { next.nodukuh = next.nodukuh || m[1]; next.jalan = road.replace(/\s*No\.?\s*[\w/-]+/i, '').trim() || road; }
    else next.jalan = road;
  }
  if (!Object.keys(next).length) next.jalan = full;
  return next;
}

export default function LocationSettingsGroup({ open, onToggle, location, coords, onUpdateLocation, onUpdateCoords }: Props) {
  const [filling, setFilling] = useState(false);
  const [note, setNote] = useState<{ tone: 'info' | 'warn'; text: string } | null>(null);

  const fillFromCoords = useCallback(async (lat: string, lng: string) => {
    const la = parseCoords(lat), lo = parseCoords(lng);
    if (la === null || lo === null) { setNote({ tone: 'warn', text: 'Isi Latitude dan Longitude yang valid.' }); return; }
    setFilling(true); setNote(null);
    try {
      const addr = await reverseGeocode(la, lo);
      const parsed = extractManual(addr.full, addr.parts);
      onUpdateLocation(parsed);
      setNote({ tone: 'info', text: 'Alamat diisi dari koordinat. Periksa kembali sebelum dipakai.' });
    } catch {
      setNote({ tone: 'warn', text: 'Gagal membaca alamat dari koordinat.' });
    } finally { setFilling(false); }
  }, [onUpdateLocation]);

  const locateCurrent = useCallback(() => {
    if (!navigator.geolocation) { setNote({ tone: 'warn', text: 'Perangkat tidak mendukung geolokasi.' }); return; }
    setFilling(true); setNote(null);
    navigator.geolocation.getCurrentPosition(
      pos => {
        const lat = pos.coords.latitude.toFixed(6), lng = pos.coords.longitude.toFixed(6);
        onUpdateCoords({ lat, lng });
        void fillFromCoords(lat, lng).finally(() => setFilling(false));
      },
      () => { setFilling(false); setNote({ tone: 'warn', text: 'Lokasi GPS tidak dapat dibaca.' }); },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 30_000 },
    );
  }, [fillFromCoords, onUpdateCoords]);

  return (
    <Group title="Lokasi Manual" id="lokasi" open={open} onToggle={onToggle}
      icon={<MapPin className="w-3.5 h-3.5" />}
      badge={location.kec || location.kab || undefined}
    >
      <div className="space-y-3.5">
        <p className="text-xs text-[var(--wa-text-muted)] leading-relaxed">
          Digunakan sebagai cadangan saat foto tidak memiliki koordinat GPS.
        </p>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={locateCurrent} disabled={filling}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors',
              'border-[var(--wa-border)] bg-[var(--wa-panel-header-2)]/40 text-[var(--wa-text)] hover:border-blue-500/40 hover:bg-[var(--wa-accent)]/10 hover:text-[var(--wa-accent)]',
              filling && 'opacity-60 cursor-not-allowed',
            )}>
            {filling ? <LoaderCircle className="w-3.5 h-3.5 animate-spin-custom" /> : <Crosshair className="w-3.5 h-3.5" />}
            {filling ? 'Membaca lokasi…' : 'Lokasi saat ini'}
          </button>
          <button type="button"
            onClick={() => void fillFromCoords(coords.lat, coords.lng)}
            disabled={filling || (!coords.lat && !coords.lng)}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors',
              'border-[var(--wa-border)] bg-[var(--wa-panel-header-2)]/40 text-[var(--wa-text)] hover:border-blue-500/40 hover:bg-[var(--wa-accent)]/10 hover:text-[var(--wa-accent)]',
              (filling || (!coords.lat && !coords.lng)) && 'opacity-40 cursor-not-allowed',
            )}>
            <Navigation className="w-3.5 h-3.5" /> Isi dari koordinat
          </button>
        </div>

        {note && <SettingsNotice tone={note.tone}>{note.text}</SettingsNotice>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <MiniField label="Jalan / gang" value={location.jalan} placeholder="Jl. Diponegoro" onChange={v => onUpdateLocation({ jalan: v })} />
          </div>
          <MiniField label="No / dukuh" value={location.nodukuh} placeholder="No. 12 / Dukuh Krajan" onChange={v => onUpdateLocation({ nodukuh: v })} />
          <MiniField label="Desa / kelurahan" value={location.desa} placeholder="Nama desa" onChange={v => onUpdateLocation({ desa: v })} />
          <MiniField label="Kecamatan" value={location.kec} placeholder="Nama kecamatan" onChange={v => onUpdateLocation({ kec: v })} />
          <MiniField label="Kabupaten" value={location.kab} placeholder="Ponorogo" onChange={v => onUpdateLocation({ kab: v })} />
          <MiniField label="Provinsi" value={location.prov} placeholder="Jawa Timur" onChange={v => onUpdateLocation({ prov: v })} />
          <MiniField label="Latitude" value={coords.lat} placeholder="-7.865900" inputMode="decimal" onChange={v => onUpdateCoords({ lat: v })} />
          <MiniField label="Longitude" value={coords.lng} placeholder="111.464900" inputMode="decimal" onChange={v => onUpdateCoords({ lng: v })} />
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-[var(--wa-text-muted)] leading-relaxed">Kosongkan jika ingin kembali ke bawaan.</p>
          <button type="button"
            onClick={() => { onUpdateLocation({ ...defaultLocation }); onUpdateCoords({ lat: '', lng: '' }); setNote(null); }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--wa-text-muted)] hover:text-[var(--wa-text)] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>
    </Group>
  );
}
