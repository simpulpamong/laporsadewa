import { useState } from 'react';
import { Map, Crosshair, Copy, Check, ExternalLink, X } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { useApp } from '@/features/core/AppContext';

export default function MapModal() {
  const { mapModal, closeMapModal } = useApp();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!mapModal) return null;

  const { lat, lng } = mapModal;
  const embed      = `https://www.google.com/maps?q=${lat},${lng}&output=embed&z=17`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const coordText  = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  const copied = copiedKey === coordText;

  const copy = async () => {
    try { await navigator.clipboard.writeText(coordText); } catch { return; }
    setCopiedKey(coordText);
    setTimeout(() => setCopiedKey(current => (current === coordText ? null : current)), 1800);
  };

  return (
    <Modal
      open
      onClose={closeMapModal}
      title="Lokasi Foto"
      icon={<Map className="w-4 h-4 text-blue-400" />}
      size="lg"
      footer={
        <div className="flex items-center gap-2 w-full">
          <button
            type="button"
            onClick={closeMapModal}
            className="px-4 py-2 rounded-xl border border-slate-600 text-sm font-semibold text-slate-200 hover:bg-slate-700/60 transition-colors"
          >
            <X className="w-4 h-4 inline mr-1.5" />Tutup
          </button>
          <a
            href={directions} target="_blank" rel="noreferrer"
            className="ml-auto flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
          >
            <ExternalLink className="w-4 h-4" /> Buka Maps
          </a>
        </div>
      }
    >
      {/* Info foto */}
      <p
        className="text-sm text-slate-300 mb-3 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: mapModal.info }}
      />

      {/* Koordinat */}
      <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700/50">
        <Crosshair className="w-4 h-4 text-slate-400 shrink-0" />
        <span className="text-sm font-mono text-slate-300 flex-1 min-w-0 truncate">{coordText}</span>
        <button
          type="button"
          onClick={() => void copy()}
          className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Tersalin' : 'Salin'}
        </button>
      </div>

      {/* Map embed */}
      <div className="rounded-xl overflow-hidden border border-slate-700/50 h-72">
        <iframe
          src={embed}
          title="Peta lokasi foto"
          className="w-full h-full"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </Modal>
  );
}
