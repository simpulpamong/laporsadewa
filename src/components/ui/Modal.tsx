/**
 * Modal universal — portal ke body (atau scope container), Esc/overlay tutup, scroll-lock.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { usePortalScope } from './PortalScope';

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
  overlayClassName?: string;
}

export default function Modal({
  open, onClose, title, icon, size = 'md',
  children, footer, hideClose, hideFooter, className, overlayClassName,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const { container, scoped } = usePortalScope();
  useEffect(() => { closeRef.current = onClose; }, [onClose]);

  useEffect(() => {
    if (!open) return;
    if (!scoped) lockScroll();
    panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('keydown', onKey, true); if (!scoped) unlockScroll(); };
  }, [open, scoped]);

  if (!open) return null;

  const node = (
    <div
      className={cn('animate-overlay-in z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm', scoped ? 'absolute left-0 right-0 bottom-0 top-[68px]' : 'fixed inset-0', overlayClassName)}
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
          'bg-[var(--wa-panel)] border border-[var(--wa-border)] shadow-2xl',
          SIZES[size],
          className,
        )}
      >
        {title && (
          <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--wa-border)]">
            <h2 className="flex items-center gap-2 text-[15px] font-semibold text-[var(--wa-text)] min-w-0">
              {icon}
              <span className="truncate">{title}</span>
            </h2>
            {!hideClose && (
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 p-1.5 rounded-lg text-[var(--wa-text-muted)] hover:text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)]/60 transition-colors"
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
          <div className="shrink-0 flex items-center justify-end gap-2.5 px-5 py-3 border-t border-[var(--wa-border)] bg-[var(--wa-panel)]">
            {footer ?? (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-[var(--wa-border)] text-sm font-semibold text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)]/60 transition-colors"
              >
                Tutup
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const target = (scoped && container) ? container : (typeof document !== 'undefined' ? document.body : null);
  return target ? createPortal(node, target) : node;
}
