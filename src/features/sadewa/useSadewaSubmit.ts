import { useCallback, useRef, useState } from 'react';
import { useApp } from '../core/AppContext';
import { adaptiveConcurrency, adaptiveTimeout, apiFetch, parallelLimit, withRetry } from '../core/apiClient';
import { formatExifTime } from '../core/exif';
import { esc } from '@/lib/html';
import { MAX_PHOTOS } from '@/lib/constants';
import { FIELD_LABELS, parseReport } from '@/lib/parser/whatsapp/parser';
import { parseDynamic, type DynamicFormatConfig } from '@/lib/parser/dynamic/parse';
import type { PhotoData } from '../core/types';
import { buildWhatsAppMessage, buildWhatsAppShareUrl } from './whatsapp';
import { extractCoords, valueAsText } from './form/formValues';
import { parseLocationValue } from '@/components/ui/location/locationValue';
import type { SadewaFormController } from './form/useSadewaForm';

interface SadewaSubmitOptions {
  controller?: SadewaFormController | null;
  format?: DynamicFormatConfig | null;
}

/**
 * Alur kirim laporan sadewa:
 *   1. validasi teks + foto,
 *   2. unggah foto ke Google Drive (paralel per foto),
 *   3. tulis baris laporan + detail foto ke Spreadsheet,
 *   4. hapus draft bila ada, lalu bersihkan perangkat.
 */

const STEPS = [
  { icon: 'file', label: 'Baca teks laporan' },
  { icon: 'cloudUpload', label: 'Unggah foto ke Drive' },
  { icon: 'table', label: 'Tulis ke Spreadsheet' },
  { icon: 'circleCheck', label: 'Selesai' },
];

function photoId(reportId: string, index: number, photo: PhotoData): string {
  return `${reportId}-${index + 1}-${photo.data?.slice(-32) || photo.sizeKB}`;
}

interface PhotoMetaPayload {
  hasGps: boolean;
  lat: number | null;
  lng: number | null;
  datetime: string | null;
  address: string | null;
}

interface DrivePhotoLink {
  link: string;
  namaFile: string;
  source: 'camera' | 'gallery';
  meta: PhotoMetaPayload;
  folderUrl: string;
  fileId: string;
  folderId: string;
}

export function useSadewaSubmit(options: SadewaSubmitOptions = {}) {
  const { controller = null, format: formatProp = null } = options;
  const {
    reportText,
    photos,
    scope,
    activeDraftId,
    setActiveDraftId,
    setReportText,
    showAlert,
    startLoading,
    setProgress,
    stopLoading,
    resetReport,
  } = useApp();
  const [busy, setBusy] = useState(false);
  const submittingRef = useRef(false);

  const formatCache = useRef<{ scope: string; format: DynamicFormatConfig | null; checked: boolean } | null>(null);
  const resolveFormat = useCallback(async (): Promise<DynamicFormatConfig | null> => {
    if (formatProp && Array.isArray(formatProp.fields) && formatProp.fields.length) return formatProp;
    if (formatCache.current?.scope === scope && formatCache.current.checked) return formatCache.current.format;
    try {
      const { fetchConfigSWR } = await import('@/lib/configCache');
      const r = await fetchConfigSWR();
      const sub = ((r as any)?.subcategories || []).find((s: any) => s.slug === scope || s.id === scope);
      const format = sub?.format && (Array.isArray(sub.format.fields) && sub.format.fields.length || sub.format.template)
        ? (sub.format as DynamicFormatConfig)
        : null;
      formatCache.current = { scope, format, checked: true };
      return format;
    } catch { formatCache.current = { scope, format: null, checked: true }; return null; }
  }, [formatProp, scope]);

  const validateAsync = useCallback(async (): Promise<string | null> => {
    if (controller) {
      const issues = controller.revealIssues();
      if (issues.length) {
        const first = issues[0];
        controller.focusField(first.key);
        const labels = issues.slice(0, 5).map(issue => issue.label);
        const suffix = issues.length > 5 ? ` (+${issues.length - 5} kolom lain)` : '';
        const prefix = first.severity === 'format'
          ? `Periksa kembali isian: ${labels.join(', ')}${suffix}.`
          : `Lengkapi kolom wajib: ${labels.join(', ')}${suffix}.`;
        return prefix;
      }
      if (!controller.previewText.trim()) return 'Isi minimal satu kolom agar teks laporan terbentuk.';
    } else {
      if (!reportText.trim()) return 'Tempel teks laporan sebelum mengirim.';
      const format = await resolveFormat();
      if (format) {
        const dyn = parseDynamic(reportText, format);
        if (dyn.missing.length) return `Lengkapi bagian laporan: ${dyn.missing.map(m => m.label).join(', ')}.`;
      } else if (scope === 'kebakaran' || scope === 'odnk') {
        const parsed = parseReport(reportText);
        if (parsed.missing.length) return `Lengkapi bagian laporan: ${parsed.missing.map(field => FIELD_LABELS[field]).join(', ')}.`;
      }
    }
    // untuk subkategori dinamis tanpa format wajib: validasi final di server
    if (!photos.length) return 'Pilih foto sebelum mengirim.';
    if (photos.length > MAX_PHOTOS) return `Maksimal ${MAX_PHOTOS} foto per laporan.`;
    if (photos.some(photo => photo.processing)) return 'Sebagian foto masih diproses.';
    if (photos.some(photo => !photo.data)) return 'Sebagian foto belum selesai disiapkan.';
    return null;
  }, [controller, photos, reportText, resolveFormat, scope]);

  const buildPayload = useCallback(() => {
    if (controller) {
      const dynamicValues = controller.dynamicValues();
      const locationText = controller.locationField
        ? controller.getText(controller.locationField.key)
        : '';
      const locationValue = controller.locationField
        ? valueAsText(controller.getValue(controller.locationField.key))
        : '';
      const parsedLocation = parseLocationValue(locationValue || locationText);
      const coords = parsedLocation.coords;
      return {
        laporan: controller.previewText,
        dynamicValues,
        alamat: parsedLocation.address || undefined,
        lat: coords?.lat,
        lng: coords?.lng,
      };
    }
    const format = formatProp;
    const laporan = reportText;
    let dynamicValues: Record<string, string> | undefined;
    if (format) {
      try {
        const dyn = parseDynamic(laporan, format);
        dynamicValues = dyn.values;
      } catch { /* parser fallback di server */ }
    }
    const match = /(-?\d{1,2}[.,]\d+)\s*[,;]\s*(-?\d{1,3}[.,]\d+)/.exec(laporan);
    const coords = match ? extractCoords(`${match[1]}, ${match[2]}`) : null;
    return {
      laporan,
      dynamicValues,
      alamat: undefined as string | undefined,
      lat: coords?.lat,
      lng: coords?.lng,
    };
  }, [controller, formatProp, reportText]);

  const submit = useCallback(async () => {
    if (busy || submittingRef.current) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      showAlert('warn', 'Koneksi Terputus', 'Periksa koneksi internet lalu coba kirim lagi.');
      return;
    }
    submittingRef.current = true;
    let problem: string | null = null;
    try {
      problem = await validateAsync();
    } catch (error) {
      submittingRef.current = false;
      showAlert('error', 'Gagal Memeriksa Laporan', esc((error as Error)?.message || 'Terjadi kesalahan saat memeriksa kelengkapan laporan.'));
      return;
    }
    if (problem) {
      submittingRef.current = false;
      showAlert('warn', 'Laporan Belum Lengkap', esc(problem));
      return;
    }

    setBusy(true);
    startLoading('submit', 'Mengirim Laporan…', 'Menyiapkan data…', STEPS);

    let displayedProgress = 0;
    let targetProgress = 0;
    let progressStep = 0;
    let progressSub = 'Menyiapkan data…';
    let timer: ReturnType<typeof setInterval> | null = null;

    const stopTicker = () => {
      if (timer) { clearInterval(timer); timer = null; }
    };
    const flushProgress = () => setProgress(progressStep, displayedProgress, progressSub);
    const startTicker = () => {
      if (timer) return;
      timer = setInterval(() => {
        if (displayedProgress >= targetProgress) {
          if (displayedProgress >= 100) stopTicker();
          return;
        }
        // Smooth but fast: move 1% at a time. Faster near completion.
        const gap = targetProgress - displayedProgress;
        const step = gap > 20 ? 2 : 1;
        displayedProgress = Math.min(targetProgress, displayedProgress + step);
        flushProgress();
        if (displayedProgress >= 100) stopTicker();
      }, 90);
    };
    const advanceProgress = (target: number, step: number, sub: string) => {
      targetProgress = Math.max(targetProgress, Math.min(100, target));
      progressStep = step;
      progressSub = sub;
      // Don't jump backward or skip; let ticker flow.
      if (displayedProgress === 0 && targetProgress > 0) {
        displayedProgress = Math.min(targetProgress, 1);
        flushProgress();
      } else {
        // ensure UI reflects latest sub/step even before next tick
        flushProgress();
      }
      startTicker();
    };
    const finishProgress = async () => {
      stopTicker();
      targetProgress = 100;
      progressStep = 3;
      progressSub = 'Laporan tersimpan — siap diteruskan ke WhatsApp';
      // Finish quickly but smoothly (no jump, no long wait).
      while (displayedProgress < 100) {
        displayedProgress = Math.min(100, displayedProgress + Math.max(1, Math.ceil((100 - displayedProgress) / 6)));
        flushProgress();
        await new Promise((r) => setTimeout(r, 35));
      }
      flushProgress();
    };

    await advanceProgress(5, 0, 'Memeriksa koneksi layanan…');

    try {
      const payload = buildPayload();
      if (!payload.laporan.trim()) throw new Error('Teks laporan kosong. Lengkapi formulir terlebih dahulu.');
      const idResponse = await apiFetch<{ reportId: string }>('/api/sadewa', {
        method: 'POST',
        timeout: adaptiveTimeout(30_000),
        body: { action: 'generateReportId', data: { kategori: scope } },
      });
      const reportId = idResponse.reportId;
      // Kesiapan layanan divalidasi oleh endpoint submit/upload yang aktif.
      // Endpoint /api/sign adalah pipeline lama dan tidak digunakan SADEWA.
      await advanceProgress(10, 0, 'Menyiapkan layanan penyimpanan…');

      await advanceProgress(15, 0, 'Mengecek teks laporan…');
      let done = 0;
      const results = await parallelLimit(
        photos,
        async (index, photo) => {
          const response = await withRetry(
            () =>
              apiFetch<{ linkFile: string; fileId: string; folderId: string; namaFile: string; folderUrl: string }>('/api/sadewa', {
                method: 'POST',
                timeout: adaptiveTimeout(80_000),
                body: {
                  action: 'uploadFoto',
                  data: {
                    foto: { data: photo.data, mime: photo.mime, source: photo.source },
                    meta: metaOf(photo),
                    laporan: payload.laporan,
                    dynamicValues: payload.dynamicValues,
                    kategori: scope,
                    reportId,
                    idempotencyKey: photoId(reportId, index, photo),
                    noFoto: index + 1,
                    jumlahTotal: photos.length,
                  },
                },
              }),
            3,
            1200,
          );
          done += 1;
          await advanceProgress(
            15 + Math.round((done / photos.length) * 65),
            1,
            `Mengunggah foto ${done} dari ${photos.length}…`,
          );
          return {
            link: response.linkFile,
            namaFile: response.namaFile,
            source: photo.source,
            meta: metaOf(photo),
            folderUrl: response.folderUrl,
            fileId: response.fileId,
            folderId: response.folderId,
          } satisfies DrivePhotoLink;
        },
        Math.min(adaptiveConcurrency(3), 3),
      );

      const failed = results.filter((item): item is Error => item instanceof Error);
      if (failed.length) throw failed[0];

      const uploaded = results.filter((item): item is DrivePhotoLink => !(item instanceof Error));
      const folderUrl = uploaded.find(item => item.folderUrl)?.folderUrl || '';

      await advanceProgress(82, 1, `${uploaded.length} foto terunggah ke Drive`);
      await advanceProgress(94, 2, 'Menulis ke Spreadsheet…');

      const response = await withRetry(
        () =>
          apiFetch<{ draftRemoved: boolean; whatsapp?: { message?: string; folderUrl?: string } }>('/api/sadewa', {
            method: 'POST',
            timeout: 40_000,
            body: {
              action: 'submitLaporan',
              data: {
                laporan: payload.laporan,
                dynamicValues: payload.dynamicValues,
                alamat: payload.alamat,
                lat: payload.lat,
                lng: payload.lng,
                kategori: scope,
                reportId,
                linkFoto: uploaded.map(({ link, namaFile, source, meta, fileId, folderId, folderUrl }) => ({
                  link,
                  namaFile,
                  source,
                  meta,
                  fileId,
                  folderId,
                  folderUrl,
                })),
                folderUrl,
                draftId: activeDraftId,
              },
            },
          }),
        2,
        800,
      );

      if (!response.success) throw new Error(response.message || 'Penulisan spreadsheet gagal.');

      const whatsappText = response.whatsapp?.message || buildWhatsAppMessage(payload.laporan, folderUrl, uploaded.length);
      const whatsappUrl = buildWhatsAppShareUrl(whatsappText);

      await finishProgress();
      stopLoading();

      setReportText('');
      setActiveDraftId(null);
      if (controller) controller.resetForm();
      await resetReport({ silent: true });

      showAlert(
        'success',
        'Laporan Terkirim',
        '',
        { waText: whatsappText, waUrl: whatsappUrl },
      );
    } catch (error) {
      stopTicker();
      stopLoading();
      const message = (error as Error).message || 'Terjadi kesalahan saat mengirim.';
      showAlert(
        'error',
        'Gagal Mengirim Laporan',
        `${esc(message)}<br><small style="color:var(--muted)">Data tetap tersimpan di perangkat. Simpan sebagai <b>Draft</b> untuk melanjutkan dari menu <b>Draft</b> tanpa mengulang pengisian.</small>`,
      );
    } finally {
      stopTicker();
      submittingRef.current = false;
      setBusy(false);
    }
  }, [
    busy, validateAsync, buildPayload, photos, scope, activeDraftId, setActiveDraftId, setReportText,
    showAlert, startLoading, setProgress, stopLoading, resetReport, controller,
  ]);

  return { submit, busy };
}

function metaOf(photo: PhotoData): DrivePhotoLink['meta'] {
  return {
    hasGps: Boolean(photo.exif?.gps),
    lat: photo.exif?.gps?.lat ?? null,
    lng: photo.exif?.gps?.lng ?? null,
    datetime: photo.exif ? formatExifTime(photo.exif) : null,
    address: photo.exifAddr?.full || null,
  };
}
