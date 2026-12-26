/**
 * Modal universal — portal ke body, Esc/overlay tutup, scroll-lock.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

let lockCount = 0;
function lockScroll() { if (lockCount++ === 0) document.body.style.overflow = 'hidden'; }
function unlockScroll() { if (--lockCount <= 0) { lockCount = 0; document.body.style.overflow = ''; } }

const SIZES = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' } as const;

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  icon?: ReactNode;
  size?: keyof typeof SIZES;
  children: ReactNode;
  footer?: ReactNode;
  hideClose?: boolean;
  hideFooter?: boolean;
  className?: string;
}

export default function Modal({
  open, onClose, title, icon, size = 'md',
  children, footer, hideClose, hideFooter, className,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);

  useEffect(() => {
    if (!open) return;
    lockScroll();
    panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('keydown', onKey, true); unlockScroll(); };
  }, [open]);

  if (!open) return null;

  const node = (
    <div
      className="animate-overlay-in fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : 'Dialog'}
        className={cn(
          'animate-modal-in w-full flex flex-col outline-none',
          'max-h-[calc(100dvh-2rem)] rounded-2xl overflow-hidden',
          'bg-slate-900 border border-slate-700/60 shadow-2xl',
          SIZES[size],
          className,
        )}
      >
        {title && (
          <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-700/50">
            <h2 className="flex items-center gap-2 text-[15px] font-semibold text-slate-100 min-w-0">
              {icon}
              <span className="truncate">{title}</span>
            </h2>
            {!hideClose && (
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/60 transition-colors"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
          {children}
        </div>

        {!hideFooter && (
          <div className="shrink-0 flex items-center justify-end gap-2.5 px-5 py-3 border-t border-slate-700/50 bg-slate-900/80">
            {footer ?? (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-600 text-sm font-semibold text-slate-200 hover:bg-slate-700/60 transition-colors"
              >
                Tutup
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return typeof document === 'undefined' ? node : createPortal(node, document.body);
}
