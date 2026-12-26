import { useApp } from '../core/AppContext';
import { composeManualAddress, autoWatermarkLogo, type WatermarkContext } from '../core/watermark';
import type { BuildContext } from '../core/usePhotoProcessor';

function parseCoord(value: string): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Konteks watermark sadewa dengan format yang sama seperti kategori lain. */
export function useSadewaWatermarkContext(): BuildContext {
  const { category, location, coords } = useApp();
  const wmLogo = autoWatermarkLogo(category);
  const isDamkar = wmLogo === 'damkar';
  const isLinmas = wmLogo === 'linmas';
  const brand = category.watermarkBrand || (isDamkar ? 'DAMKAR PONOROGO' : isLinmas ? 'LINMAS PONOROGO' : 'SATPOL PP PONOROGO');

  return input => {
    const lat = input.exif?.gps?.lat ?? parseCoord(coords.lat);
    const lng = input.exif?.gps?.lng ?? parseCoord(coords.lng);
    const gps = lat !== null && lng !== null && !(Math.abs(lat) < 0.000001 && Math.abs(lng) < 0.000001) ? { lat, lng } : null;

    // Watermark: cukup kategori utama saja (tanpa subkategori), rapi & konsisten.
    const categoryLabel = String(
      category.parentCategory?.name ||
      (isDamkar ? 'DAMKAR' : isLinmas ? 'LINMAS' : 'SATPOL PP') ||
      'LAPORAN'
    ).trim().toUpperCase();

    const context: WatermarkContext = {
      program: categoryLabel,
      unit: '',
      fallbackAddress: composeManualAddress(location),
      gps,
      manualGps: !input.exif?.gps && !!gps,
      address: input.address,
      capturedAt: input.capturedAt,
      brand,
      watermarkLogo: wmLogo,
    };
    return context;
  };
}
