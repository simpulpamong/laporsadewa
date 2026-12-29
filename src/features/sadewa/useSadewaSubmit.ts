import { useCallback, useRef, useState } from 'react';
import { useApp } from '../core/AppContext';
import { formatExifTime } from '../core/exif';
import { setProgress, startLoading, stopLoading } from '@/engine/loadingStore';
import { sendReport, type TransferPhoto } from '@/engine/transfer';
import { valueAsText } from '@/engine/formValues';
import { parseLocationValue } from '@/components/ui/location/locationValue';
import { esc } from '@/lib/html';
import { MAX_PHOTOS } from '@/lib/constants';
import type { PhotoData } from '../core/types';
import { buildWhatsAppShareUrl } from './whatsapp';
import type { SadewaFormController } from './form/useSadewaForm';

/**
 * Alur kirim laporan sadewa: validasi, unggah foto ke Drive, simpan ke database
 * dan Spreadsheet, lalu bersihkan perangkat. Pengirimannya ada di engine/transfer.
 */

const STEPS = [
  { icon: 'file', label: 'Menyiapkan laporan' },
  { icon: 'cloudUpload', label: 'Unggah foto ke Drive' },
  { icon: 'table', label: 'Simpan ke Spreadsheet' },
  { icon: 'circleCheck', label: 'Selesai' },
];

export function toTransferPhoto(photo: PhotoData): TransferPhoto {
  return {
    id: photo.id,
    data: photo.data || '',
    mime: photo.mime,
    source: photo.source,
    meta: {
      hasGps: Boolean(photo.exif?.gps),
      lat: photo.exif?.gps?.lat ?? null,
      lng: photo.exif?.gps?.lng ?? null,
      datetime: photo.exif ? formatExifTime(photo.exif) : null,
      address: photo.exifAddr?.full ?? null,
    },
  };
}

export function useSadewaSubmit(controller: SadewaFormController) {
  const { photos, scope, activeDraftId, setActiveDraftId, showAlert, resetReport } = useApp();
  const [busy, setBusy] = useState(false);
  const submittingRef = useRef(false);

  const findProblem = useCallback((): string | null => {
    if (!controller.formFields.length) return 'Format laporan subkategori ini belum diatur admin.';
    const issues = controller.revealIssues();
    if (issues.length) {
      controller.focusField(issues[0].key);
      const labels = issues.slice(0, 5).map(issue => issue.label).join(', ');
      const suffix = issues.length > 5 ? ` (+${issues.length - 5} kolom lain)` : '';
      return `${issues[0].severity === 'format' ? 'Periksa kembali isian' : 'Lengkapi kolom wajib'}: ${labels}${suffix}.`;
    }
    if (!controller.previewText.trim()) return 'Isi minimal satu kolom agar teks laporan terbentuk.';
    if (!photos.length) return 'Pilih foto sebelum mengirim.';
    if (photos.length > MAX_PHOTOS) return `Maksimal ${MAX_PHOTOS} foto per laporan.`;
    if (photos.some(photo => photo.processing)) return 'Sebagian foto masih diproses.';
    if (photos.some(photo => !photo.data)) return 'Sebagian foto belum selesai disiapkan.';
    return null;
  }, [controller, photos]);

  const submit = useCallback(async () => {
    if (submittingRef.current) return;
    if (!navigator.onLine) {
      showAlert('warn', 'Koneksi Terputus', 'Periksa koneksi internet lalu coba kirim lagi.');
      return;
    }
    const problem = findProblem();
    if (problem) {
      showAlert('warn', 'Laporan Belum Lengkap', esc(problem));
      return;
    }

    submittingRef.current = true;
    setBusy(true);
    startLoading('Mengirim Laporan…', 'Menyiapkan laporan…', STEPS);
    try {
      const { locationField } = controller;
      const place = parseLocationValue(locationField ? valueAsText(controller.getValue(locationField.key)) : '');
      const result = await sendReport('/api/sadewa', {
        kategori: scope,
        laporan: controller.previewText,
        dynamicValues: controller.dynamicValues(),
        alamat: place.address || undefined,
        lat: place.coords?.lat,
        lng: place.coords?.lng,
        draftId: activeDraftId,
        formatVersion: controller.format.version,
      }, photos.map(toTransferPhoto), ({ step, percent, sub }) => setProgress(step, percent, sub));
      stopLoading();

      setActiveDraftId(null);
      await resetReport({ silent: true });
      showAlert('success', 'Laporan Terkirim', '', {
        waText: result.whatsapp.message,
        waUrl: buildWhatsAppShareUrl(result.whatsapp.message),
      });
    } catch (error) {
      stopLoading();
      const message = (error as Error).message || 'Terjadi kesalahan saat mengirim.';
      showAlert(
        'error',
        'Gagal Mengirim Laporan',
        `${esc(message)}<br><small style="color:var(--muted)">Data tetap tersimpan di perangkat. Tekan <b>Kirim</b> lagi untuk melanjutkan: foto yang sudah terunggah tidak diulang dan laporan tidak akan ganda.</small>`,
      );
    } finally {
      submittingRef.current = false;
      setBusy(false);
    }
  }, [findProblem, controller, photos, scope, activeDraftId, setActiveDraftId, showAlert, resetReport]);

  return { submit, busy };
}
