/**
 * Sheet — bottom-sheet universal, menggantikan BottomSheet lama.
 * Portal ke document.body (atau scope container), scroll-lock, tutup Esc/overlay.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { usePortalScope } from './PortalScope';

let lockCount = 0;
function lockScroll() {
  if (lockCount++ === 0) document.body.style.overflow = 'hidden';
}
function unlockScroll() {
  if (--lockCount <= 0) { lockCount = 0; document.body.style.overflow = ''; }
}

const SIZE = {
  sm: 'max-h-[55dvh]',
  md: 'max-h-[75dvh]',
  lg: 'max-h-[90dvh]',
  full: 'max-h-[96dvh]',
} as const;

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  kicker?: string;
  icon?: ReactNode;
  size?: keyof typeof SIZE;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function Sheet({
  open, onClose, title, kicker, icon, size = 'md',
  footer, children, className,
}: SheetProps) {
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
      className={cn('animate-overlay-in z-[9000] flex items-end justify-center bg-black/60 backdrop-blur-sm', scoped ? 'absolute left-0 right-0 bottom-0 top-[68px]' : 'fixed inset-0')}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      aria-modal="true"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-label={typeof title === 'string' ? title : 'Panel'}
        className={cn(
          'animate-sheet-in w-full max-w-2xl flex flex-col outline-none',
          'rounded-t-2xl bg-[var(--wa-panel)] border border-[var(--wa-border)]',
          'shadow-2xl overflow-hidden',
          SIZE[size],
          className,
        )}
      >
        {/* Handle */}
        <div className="shrink-0 flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-[rgba(134,150,160,0.45)]" />
        </div>

        {/* Header */}
        {(title || kicker) && (
          <div className="shrink-0 flex items-start justify-between gap-3 px-5 py-3 border-b border-[var(--wa-border)]">
            <div className="flex items-center gap-2.5 min-w-0">
              {icon && (
                <span className="shrink-0 w-8 h-8 rounded-lg bg-[rgba(var(--wa-accent-rgb),0.15)] text-[var(--wa-accent)] flex items-center justify-center text-sm">
                  {icon}
                </span>
              )}
              <div className="min-w-0">
                {kicker && <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--wa-text-muted)] mb-0.5">{kicker}</p>}
                {title && <h2 className="text-[15px] font-semibold text-[var(--wa-text)] leading-tight truncate">{title}</h2>}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 p-1.5 rounded-lg text-[var(--wa-text-muted)] hover:text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)]/60 transition-colors"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="shrink-0 px-5 py-3 border-t border-[var(--wa-border)] bg-[var(--wa-panel)]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  const target = (scoped && container) ? container : (typeof document !== 'undefined' ? document.body : null);
  return target ? createPortal(node, target) : node;
}
