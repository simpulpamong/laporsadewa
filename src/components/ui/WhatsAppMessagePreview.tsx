import { useMemo } from 'react';
import { formatWhatsAppHtml } from '@/lib/whatsappFormat';
import { WhatsAppIcon } from './Icon';

interface Props {
  /** Teks mentah pesan WhatsApp. */
  text: string;
  /** Label waktu kecil di bubble (default: jam sekarang). */
  timeLabel?: string;
  /** Mode tampilan. */
  variant?: 'bubble' | 'wa' | 'raw';
  /** Tinggi minimum area bubble. */
  minHeightClassName?: string;
  className?: string;
}

function defaultTimeLabel() {
  return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export default function WhatsAppMessagePreview({
  text,
  timeLabel,
  variant = 'bubble',
  minHeightClassName = '',
  className = '',
}: Props) {
  const waHtml = useMemo(() => formatWhatsAppHtml(text), [text]);
  const time = timeLabel ?? defaultTimeLabel();
  const trimmed = text.trim();

  if (!trimmed) {
    return (
      <div className={`flex flex-col items-center justify-center gap-3 py-14 text-center ${className}`}>
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--wa-chip-bg)] text-[var(--wa-text-muted)] dark:bg-[var(--wa-panel-header)] dark:text-[var(--wa-text-muted)]">
          <WhatsAppIcon width={28} height={28} />
        </div>
        <strong className="text-sm text-[var(--wa-text)] dark:text-[var(--wa-text)]">Teks laporan belum terbentuk</strong>
        <p className="text-xs text-[var(--wa-text-muted)] max-w-[260px] leading-relaxed">Isi minimal satu kolom agar pratinjau pesan muncul di sini.</p>
      </div>
    );
  }

  if (variant === 'raw') {
    return (
      <textarea
        className={`w-full min-h-[280px] rounded-xl border border-[var(--wa-border)] bg-white text-[13px] text-[var(--wa-text)] p-3.5 resize-y outline-none font-mono leading-relaxed dark:border-[var(--wa-border)] dark:bg-[var(--wa-panel)] dark:text-[var(--wa-text)] ${className}`}
        value={text}
        readOnly
        rows={14}
        aria-label="Teks laporan mentah"
      />
    );
  }

  return (
    <div
      className={`rounded-2xl border border-[#d7d1c8] dark:border-[var(--wa-border)] overflow-hidden ${minHeightClassName} ${className}`}
      aria-label="Pratinjau pesan WhatsApp"
      style={{
        backgroundColor: '#efeae2',
        backgroundImage: "radial-gradient(circle at 1px 1px, rgba(0,0,0,0.025) 1px, transparent 0)",
        backgroundSize: '18px 18px',
      }}
    >
      <div className="px-4 py-4 sm:px-5 sm:py-5">
        <div className="flex justify-center mb-3">
          <span className="inline-block px-3 py-1 rounded-full bg-[#dfe8e0]/90 text-[11px] text-[var(--wa-text-muted)] font-medium shadow-[0_1px_1px_rgba(0,0,0,.08)]">
            Hari ini
          </span>
        </div>

        <div className="flex justify-end">
          <div className="relative max-w-[92%] sm:max-w-[88%]">
            <div className="relative rounded-[10px] rounded-tr-none bg-[#dcf8c6] px-3 pt-2 pb-2 shadow-[0_1px_0.5px_rgba(11,20,26,.13)] text-[#111b21]">
              <span
                aria-hidden="true"
                className="absolute -right-[8px] top-0 h-0 w-0 border-t-[10px] border-t-[#dcf8c6] border-r-[10px] border-r-transparent"
              />
              <div
                className="wa-text whitespace-pre-wrap break-words text-[14px] leading-[1.45]"
                dangerouslySetInnerHTML={{ __html: waHtml }}
              />
              <div className="mt-1 flex items-center justify-end gap-1 pl-4 -mb-0.5">
                <span className="text-[11px] text-[#667781] leading-none">{time}</span>
                <svg viewBox="0 0 16 11" width="16" height="11" aria-label="Terkirim" fill="none" className="text-[#53bdeb]">
                  <path d="M11.071.653a.75.75 0 0 1 .072 1.058l-5.16 5.915a.75.75 0 0 1-1.085.047L2.23 5.005a.75.75 0 0 1 1.06-1.06l2.094 2.093L10.013.725a.75.75 0 0 1 1.058-.072Z" fill="currentColor"/>
                  <path d="M15.071 1.653a.75.75 0 0 0-1.13-.986L8.83 6.64 8.106 5.9a.75.75 0 0 0-1.075 1.047l1.26 1.29a.75.75 0 0 0 1.102-.03l5.678-6.554Z" fill="currentColor"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
