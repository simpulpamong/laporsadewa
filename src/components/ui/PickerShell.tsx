import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { usePortalScope } from './PortalScope';

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, [query]);

  return matches;
}

interface PopoverPosition {
  left: number;
  top: number | null;
  bottom: number | null;
  width: number;
  maxHeight: number;
}

interface PickerShellProps {
  open: boolean;
  onClose: () => void;
  anchorRef: RefObject<HTMLElement | null>;
  title: string;
  kicker?: string;
  icon?: ReactNode;
  width?: number;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  panelClassName?: string;
  mobileSheet?: boolean;
  closeLabel?: string;
  hideHeader?: boolean;
}

export default function PickerShell({
  open,
  onClose,
  anchorRef,
  title,
  kicker,
  icon,
  width = 320,
  children,
  footer,
  className = '',
  panelClassName = '',
  mobileSheet = true,
  closeLabel = 'Tutup pemilih',
  hideHeader = false,
}: PickerShellProps) {
  const isMobile = useMediaQuery('(max-width: 639px)');
  const sheetMode = mobileSheet && isMobile;
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<PopoverPosition | null>(null);
  const { container, scoped } = usePortalScope();

  const updatePosition = useCallback(() => {
    if (sheetMode) return;
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const gutter = 10;
    const desiredWidth = Math.min(width, Math.max(260, window.innerWidth - gutter * 2));
    const left = Math.min(
      Math.max(gutter, rect.left),
      Math.max(gutter, window.innerWidth - desiredWidth - gutter),
    );
    const spaceBelow = window.innerHeight - rect.bottom - gutter;
    const spaceAbove = rect.top - gutter;
    // Keep every picker below the fixed chat topbar. A picker may open upward only
    // when there is enough room above the 68px header; otherwise it stays below
    // the field and becomes scrollable inside its viewport-safe max height.
    const headerInset = scoped ? 76 : 8;
    const preferUp = spaceBelow < Math.min(380, window.innerHeight * 0.56)
      && spaceAbove > spaceBelow
      && rect.top - Math.min(380, window.innerHeight * 0.56) > headerInset;
    const available = preferUp ? spaceAbove : Math.max(180, window.innerHeight - Math.max(rect.bottom + 8, headerInset) - gutter);
    const maxHeight = Math.max(240, Math.min(available, window.innerHeight - gutter * 2));
    setPosition(
      preferUp
        ? { left, top: null, bottom: window.innerHeight - rect.top + 8, width: desiredWidth, maxHeight }
        : { left, top: rect.bottom + 8, bottom: null, width: desiredWidth, maxHeight },
    );
  }, [anchorRef, scoped, sheetMode, width]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const timer = window.setTimeout(updatePosition, 40);
    return () => window.clearTimeout(timer);
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const onOtherPicker = (event: Event) => {
      if ((event as CustomEvent<{ owner?: HTMLElement }>).detail?.owner !== panelRef.current) onClose();
    };
    document.addEventListener('sadewa:picker-open', onOtherPicker);
    document.dispatchEvent(new CustomEvent('sadewa:picker-open', { detail: { owner: panelRef.current } }));
    return () => document.removeEventListener('sadewa:picker-open', onOtherPicker);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.stopPropagation(); onClose(); }
    };
    const onViewportChange = () => updatePosition();
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
    };
  }, [open, onClose, anchorRef, updatePosition]);

  useEffect(() => {
    if (!open || !sheetMode) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open, sheetMode]);

  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const timer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelector<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      focusable?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (!open || typeof document === 'undefined') return null;
  const target = (scoped && container) ? container : document.body;

  const header = hideHeader ? null : (
    <div className="flex items-start justify-between gap-3 px-1 pb-3 mb-1 border-b border-[var(--wa-border)]/70">
      <div className="flex items-start gap-2.5 min-w-0">
        {icon ? <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)] dark:bg-[var(--wa-accent)]/10 dark:text-[var(--wa-accent)]" aria-hidden="true">{icon}</span> : null}
        <div className="min-w-0">
          {kicker ? <span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--wa-text-muted)] mb-0.5">{kicker}</span> : null}
          <h3 id={titleId} className="m-0 text-[15px] font-bold text-[var(--wa-text)] leading-tight">{title}</h3>
        </div>
      </div>
      <button type="button" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[var(--wa-border)] bg-white text-[var(--wa-text-muted)] hover:bg-[var(--wa-list-hover)] dark:border-[var(--wa-border)] dark:bg-[var(--wa-panel)] dark:text-[var(--wa-text-muted)]" onClick={onClose} aria-label={closeLabel}>
        <X className="w-4 h-4" />
      </button>
    </div>
  );

  const panelPadding = panelClassName.includes('time-shell') ? 'p-3' : panelClassName.includes('date-shell') ? 'p-2.5 sm:p-3' : 'p-3';

  const panelBody = (
    <>
      {header}
      <div className="min-w-0">{children}</div>
      {footer ? <div className="mt-3 pt-3 border-t border-[var(--wa-border)]/70">{footer}</div> : null}
    </>
  );

  if (sheetMode) {
    return createPortal(
      <div
        className={`${scoped ? 'absolute left-0 right-0 bottom-0 top-[68px]' : 'fixed inset-0'} z-[1200] flex items-end justify-center bg-[var(--wa-app-bg)]/45 backdrop-blur-[2px] ${className}`.trim()}
        role="presentation"
        onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}
      >
        <div
          ref={panelRef}
          className={`w-full max-w-[560px] ${scoped ? 'max-h-[92%]' : 'max-h-[min(86dvh,720px)]'} overflow-auto bg-[var(--wa-panel)] border border-[var(--wa-border)] border-b-0 rounded-t-[20px] shadow-2xl ${panelPadding} pb-[calc(12px+env(safe-area-inset-bottom))] ${panelClassName}`.trim()}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <div className="mx-auto mb-3 mt-1 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-600" aria-hidden="true" />
          {panelBody}
        </div>
      </div>,
      target,
    );
  }

  return createPortal(
    <div
      ref={panelRef}
      className={`fixed z-[1200] overflow-auto rounded-2xl border border-[var(--wa-border)] bg-[var(--wa-panel)] shadow-[0_20px_50px_rgba(15,23,42,.18)] dark:shadow-[0_20px_50px_rgba(0,0,0,.45)] ${panelPadding} ${panelClassName}`.trim()}
      role="dialog"
      aria-labelledby={titleId}
      style={
        position
          ? { left: position.left, width: position.width, ...(position.top !== null ? { top: position.top } : {}), ...(position.bottom !== null ? { bottom: position.bottom } : {}), maxHeight: position.maxHeight }
          : { visibility: 'hidden' }
      }
    >
      {panelBody}
    </div>,
    document.body,
  );
}
