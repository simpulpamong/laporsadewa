import { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, CheckCheck, FileText } from 'lucide-react';
import { cn } from '@/lib/cn';
import Sheet from '@/components/ui/Sheet';
import { WhatsAppIcon } from '@/components/ui/Icon';
import WhatsAppMessagePreview from '@/components/ui/WhatsAppMessagePreview';
import { buildWhatsAppShareUrl } from '../whatsapp';
import type { SadewaFormController } from './useSadewaForm';

async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  try {
    const el = document.createElement('textarea');
    el.value = text; el.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(el); el.select();
    const ok = document.execCommand('copy'); el.remove(); return ok;
  } catch { return false; }
}

interface Props {
  open: boolean;
  onClose: () => void;
  controller: SadewaFormController;
}

/**
 * Pratinjau teks laporan sebagai gelembung WhatsApp.
 */
export default function FormPreviewSheet({ open, onClose, controller }: Props) {
  const [view, setView] = useState<'wa' | 'raw'>('wa');
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  const timer = useRef<number | null>(null);
  const text = controller.previewText;
  const timeLbl = useMemo(() => new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }), []);

  useEffect(() => {
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, []);

  const handleClose = () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    setCopied('idle');
    setView('wa');
    onClose();
  };

  const copy = async () => {
    const ok = await copyText(text);
    setCopied(ok ? 'ok' : 'fail');
    if (timer.current) clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied('idle'), 2200);
  };

  const waUrl = text.trim() ? buildWhatsAppShareUrl(text) : '';

  return (
    <Sheet
      open={open} onClose={handleClose}
      title="Pratinjau WhatsApp" kicker="Pesan laporan"
      icon={<WhatsAppIcon width={14} height={14} />}
      size="md"
      footer={
        <div className="flex items-center justify-between gap-2 w-full">
          <button
            type="button"
            onClick={() => setView(view === 'wa' ? 'raw' : 'wa')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--wa-border)] bg-white px-3 py-2 text-[12px] font-semibold text-[var(--wa-text)] transition-colors hover:bg-[var(--wa-list-hover)] dark:border-[var(--wa-border)] dark:bg-[var(--wa-panel-header)] dark:text-[var(--wa-text)] dark:hover:bg-[var(--wa-panel-header)]"
            aria-label={view === 'wa' ? 'Lihat teks mentah' : 'Lihat tampilan WhatsApp'}
            title={view === 'wa' ? 'Teks mentah' : 'Tampilan WA'}
          >
            {view === 'wa' ? <FileText className="w-4 h-4" /> : <WhatsAppIcon width={14} height={14} />}
            <span>{view === 'wa' ? 'Teks mentah' : 'Tampilan WA'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void copy()}
              disabled={!text.trim()}
              className={cn(
                'inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl border transition-colors',
                copied === 'ok'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-400'
                  : 'border-[var(--wa-border)] bg-white text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)] dark:border-[var(--wa-border)] dark:bg-[var(--wa-panel-header)] dark:text-[var(--wa-text)] dark:hover:bg-[var(--wa-panel-header)]',
                !text.trim() && 'opacity-45 cursor-not-allowed'
              )}
              aria-label={copied === 'ok' ? 'Tersalin' : 'Salin teks'}
              title={copied === 'ok' ? 'Tersalin' : 'Salin teks'}
            >
              {copied === 'ok' ? <CheckCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>

            <a
              href={waUrl || undefined}
              target="_blank" rel="noopener noreferrer"
              aria-disabled={!waUrl}
              onClick={(e) => { if (!waUrl) e.preventDefault(); }}
              className={cn(
                'inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-bold transition-colors',
                waUrl
                  ? 'bg-[#25A352] hover:bg-[#1f9148] text-white shadow-sm'
                  : 'bg-slate-200 text-[var(--wa-text-muted)] cursor-not-allowed dark:bg-[var(--wa-panel-header)] dark:text-[var(--wa-text-muted)]',
              )}
            >
              <WhatsAppIcon width={15} height={15} />
              <span>Kirim ke WhatsApp</span>
            </a>
          </div>
        </div>
      }
    >
      <WhatsAppMessagePreview text={text} timeLabel={timeLbl} variant={view} />
    </Sheet>
  );
}
