import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../core/AppContext';
import { apiFetch } from '../core/apiClient';
import { setProgress, startLoading, stopLoading } from '@/engine/loadingStore';
import { answersFromText } from '@/engine/answers';
import type { FormatField } from '@/engine/fieldCodec';
import { fetchDraft, sendDraft } from '@/engine/transfer';
import { esc } from '@/lib/html';
import { MAX_PHOTOS } from '@/lib/constants';
import type { PhotoData } from '../core/types';
import { toTransferPhoto } from './useSadewaSubmit';

/**
 * Manajemen draft sadewa.
 *
 * Draft adalah salinan sementara di server (Firestore + Cloudinary) agar
 * laporan bisa dilanjutkan dari perangkat lain. Draft yang dimuat menjadi
 * draft aktif: disimpan ulang ke tempat yang sama, dan dihapus dari server
 * setelah laporannya terkirim.
 */

const SAVE_STEPS = [
  { icon: 'file', label: 'Menyiapkan data' },
  { icon: 'cloudUpload', label: 'Unggah foto' },
  { icon: 'circleCheck', label: 'Selesai' },
];
const LOAD_STEPS = [
  { icon: 'search', label: 'Mencari draft' },
  { icon: 'cloudDownload', label: 'Mengunduh foto' },
  { icon: 'circleCheck', label: 'Selesai' },
];

export interface DraftItem {
  draftId: string;
  createdAt: number;
  jumlahFoto: number;
  teksPreview: string;
}

let counter = 0;
function nextId() {
  counter += 1;
  return `p${Date.now().toString(36)}-${counter.toString(36)}`;
}

interface DraftFormBridge {
  fields: FormatField[];
  previewText: string;
  dynamicValues: () => Record<string, string>;
  loadValues: (saved: Record<string, string>) => void;
}

export function useDraftManager(form: DraftFormBridge) {
  const formRef = useRef(form);
  useEffect(() => { formRef.current = form; });
  const {
    scope,
    photos,
    activeDraftId,
    setActiveDraftId,
    addPhotos,
    showAlert,
    category,
    coords,
    location,
    updateCoords,
    updateLocation,
  } = useApp();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [listing, setListing] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<DraftItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const savingRef = useRef(false);
  const removingRef = useRef(false);

  const saveDraft = useCallback(async () => {
    if (photos.some(photo => photo.processing)) {
      showAlert('warn', 'Foto Masih Diproses', 'Tunggu hingga semua foto selesai diproses.');
      return;
    }
    const ready = photos.filter(photo => photo.data);
    if (!ready.length) {
      showAlert('warn', 'Belum Ada Foto', 'Draft minimal harus memuat satu foto.');
      return;
    }

    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    startLoading('Menyimpan Draft…', 'Mempersiapkan data…', SAVE_STEPS);

    try {
      const draftId = await sendDraft('/api/drafts', {
        draftId: activeDraftId,
        teks: formRef.current.previewText,
        label: category.name || scope,
        kategori: category.name || scope,
        lat: Number(coords.lat) || null,
        lng: Number(coords.lng) || null,
        alamat: [location.jalan, location.nodukuh, location.desa, location.kec, location.kab, location.prov].map((v) => String(v || '').trim()).filter(Boolean).join(', ') || null,
        dynamicValues: formRef.current.dynamicValues(),
      }, ready.map(photo => ({ ...toTransferPhoto(photo), sizeKB: photo.sizeKB })), ({ step, percent, sub }) => setProgress(step, percent, sub));
      setActiveDraftId(draftId);
      stopLoading();

      showAlert(
        'success',
        'Draft Tersimpan',
        `<b>${ready.length}</b> foto dan teks laporan tersimpan di server.<br><small style="color:var(--muted)">ID: ${esc(draftId)} — gunakan tombol <b>Draft</b> untuk memuatnya kembali.</small>`,
      );
    } catch (error) {
      stopLoading();
      showAlert(
        'error',
        'Gagal Menyimpan Draft',
        `${esc((error as Error).message)}<br><small style="color:var(--muted)">Draft yang sudah berhasil tersimpan tetap tersedia. Buka menu <b>Draft</b> untuk melanjutkan tanpa mengulang dari awal.</small>`,
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [photos, scope, activeDraftId, setActiveDraftId, showAlert, category.name, coords.lat, coords.lng, location.jalan, location.nodukuh, location.desa, location.kec, location.kab, location.prov]);

  const openSheet = useCallback(async () => {
    setSheetOpen(true);
    setListing(true);
    setListError(null);
    try {
      const result = await apiFetch<{ drafts: DraftItem[] }>(
        '/api/drafts?scope=sadewa',
        { timeout: 20_000 },
      );
      setDrafts(Array.isArray(result.drafts) ? result.drafts : []);
    } catch (error) {
      setListError((error as Error).message);
    } finally {
      setListing(false);
    }
  }, []);

  const loadDraft = useCallback(
    async (draftId: string) => {
      setSheetOpen(false);
      startLoading('Memuat Draft…', 'Menghubungi server…', LOAD_STEPS);

      try {
        const result = await fetchDraft('/api/drafts', draftId, ({ step, percent, sub }) => setProgress(step, percent, sub));
        const incoming = result.photos;
        if (photos.length + incoming.length > MAX_PHOTOS) {
          throw new Error(`Draft berisi ${incoming.length} foto, sedangkan batasnya ${MAX_PHOTOS} per laporan. Hapus sebagian foto di form lebih dulu.`);
        }

        const loaded: PhotoData[] = incoming.map((photo, index) => {
          const { meta } = photo;
          return {
            id: nextId(),
            data: photo.data,
            mime: photo.mime,
            sizeKB: photo.sizeKB,
            compressed: photo.source !== 'camera',
            processing: false,
            procLabel: '',
            source: photo.source,
            exif:
              meta?.hasGps && meta.lat !== null && meta.lng !== null
                ? { gps: { lat: meta.lat, lng: meta.lng } }
                : null,
            exifAddr: meta?.address ? { full: meta.address, road: '', parts: [] } : null,
            ts: meta?.datetime || '',
            order: photos.length + index,
            fromDraft: true,
            watermarked: false,
          };
        });

        addPhotos(loaded);
        const saved = result.dynamicValues && Object.values(result.dynamicValues).some(Boolean)
          ? result.dynamicValues : answersFromText(formRef.current.fields, result.teks);
        if (Object.keys(saved).length) formRef.current.loadValues(saved);
        if (typeof result.lat === 'number' && Number.isFinite(result.lat) && typeof result.lng === 'number' && Number.isFinite(result.lng) && !(Math.abs(result.lat) < 0.000001 && Math.abs(result.lng) < 0.000001)) {
          updateCoords({ lat: String(result.lat), lng: String(result.lng) });
        }
        if (result.alamat && !location.jalan) {
          // best-effort: keep full address in jalan when structured parts are unavailable
          updateLocation({ jalan: String(result.alamat || '') });
        }
        setActiveDraftId(draftId);

        stopLoading();

        showAlert(
          'success',
          'Draft Dimuat',
          `<b>${loaded.length}</b> foto dan teks laporan berhasil dipulihkan.<br><small style="color:var(--muted)">Draft dihapus otomatis dari server setelah laporan terkirim.</small>`,
        );
      } catch (error) {
        stopLoading();
        showAlert('error', 'Gagal Memuat Draft', (error as Error).message);
      }
    },
    [photos.length, addPhotos, setActiveDraftId, showAlert, updateCoords, updateLocation, location.jalan],
  );

  const removeDraft = useCallback(
    async (draftId: string) => {
      if (removingRef.current) return;
      removingRef.current = true;
      setRemoving(draftId);
      try {
        await apiFetch('/api/drafts', {
          method: 'POST',
          timeout: 30_000,
          body: { action: 'delete', draftId },
        });
        setDrafts(current => current.filter(item => item.draftId !== draftId));
        if (activeDraftId === draftId) setActiveDraftId(null);
      } catch (error) {
        showAlert('error', 'Gagal Menghapus Draft', (error as Error).message);
      } finally {
        removingRef.current = false;
        setRemoving(null);
      }
    },
    [activeDraftId, setActiveDraftId, showAlert],
  );

  return {
    sheetOpen,
    openSheet,
    closeSheet: () => setSheetOpen(false),
    listing,
    listError,
    drafts,
    saving,
    removing,
    saveDraft,
    loadDraft,
    removeDraft,
  };
}
