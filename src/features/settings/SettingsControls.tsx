import type { ReactNode } from 'react';
import { ChevronDown, Info, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

export type SettingsSection = 'tampilan' | 'foto' | 'lokasi' | 'panduan' | 'aplikasi' | 'sistem';

/* ── Toggle ─────────────────────────────────────────────── */
interface ToggleProps {
  icon: ReactNode;
  tone?: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

export function Toggle({ icon, label, description, checked, onChange }: ToggleProps) {
  return (
    <div
      role="switch"
      aria-checked={checked}
      aria-label={label}
      tabIndex={0}
      onClick={() => onChange(!checked)}
      onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onChange(!checked); } }}
      className="flex items-start gap-3 p-3 rounded-xl cursor-pointer select-none hover:bg-slate-800/70 transition-colors"
    >
      <span className="shrink-0 w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/60 flex items-center justify-center text-slate-400">
        {icon}
      </span>
      <div className="flex-1 min-w-0">
        <strong className="block text-sm font-semibold text-slate-100 leading-snug">{label}</strong>
        <small className="block text-xs text-slate-400 mt-1 leading-relaxed">{description}</small>
      </div>
      {/* Switch */}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={cn(
          'shrink-0 relative mt-0.5 inline-flex h-5 w-9 items-center rounded-full border-2 border-transparent transition-colors duration-200',
          checked ? 'bg-blue-500' : 'bg-slate-600',
        )}
      >
        <span className={cn(
          'inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200',
          checked ? 'translate-x-[18px]' : 'translate-x-[2px]',
        )} />
      </button>
    </div>
  );
}

/* ── Group ───────────────────────────────────────────────── */
interface GroupProps {
  title: string;
  id: SettingsSection;
  open: SettingsSection | null;
  onToggle: (id: SettingsSection) => void;
  icon: ReactNode;
  badge?: string;
  children: ReactNode;
}

export function Group({ title, id, open, onToggle, icon, badge, children }: GroupProps) {
  const isOpen = open === id;
  return (
    <div className="border-b border-slate-800 last:border-0">
      <button
        type="button"
        onClick={() => onToggle(id)}
        aria-expanded={isOpen}
        className={cn(
          'w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors',
          isOpen ? 'bg-slate-800/40' : 'hover:bg-slate-800/50',
        )}
      >
        <span className={cn(
          'shrink-0 w-8 h-8 rounded-lg border flex items-center justify-center text-sm transition-colors',
          isOpen ? 'bg-blue-500/12 border-blue-500/20 text-blue-300' : 'bg-slate-800 border-slate-700/60 text-slate-400',
        )}>
          {icon}
        </span>
        <span className="flex-1 text-sm font-semibold text-slate-100">{title}</span>
        {badge && (
          <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700/60 text-slate-400 text-[11px] font-semibold">{badge}</span>
        )}
        <ChevronDown className={cn('w-4 h-4 text-slate-500 transition-transform duration-200', isOpen && 'rotate-180')} />
      </button>
      {isOpen && (
        <div className="px-4 pb-4 pt-1 space-y-2.5">
          {children}
        </div>
      )}
    </div>
  );
}

/* ── MiniField ───────────────────────────────────────────── */
interface MiniFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  inputMode?: 'decimal' | 'text' | 'numeric' | 'tel';
  disabled?: boolean;
  onChange: (v: string) => void;
}

export function MiniField({ label, value, placeholder, inputMode, disabled, onChange }: MiniFieldProps) {
  return (
    <label className="flex flex-col gap-1.5 min-w-0">
      <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">{label}</span>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        inputMode={inputMode}
        disabled={disabled}
        onChange={e => onChange(e.target.value)}
        className={cn(
          'w-full min-h-[44px] rounded-xl border border-slate-700/70 bg-slate-800/70 text-sm text-slate-100',
          'px-3.5 py-2.5 outline-none transition-all',
          'placeholder:text-slate-600',
          'hover:border-slate-600 hover:bg-slate-800',
          'focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/15',
          disabled && 'opacity-50 cursor-not-allowed',
        )}
      />
    </label>
  );
}

/* ── SettingsNotice ──────────────────────────────────────── */
export function SettingsNotice({ tone = 'info', children }: { tone?: 'info' | 'warn'; children: ReactNode }) {
  return (
    <div className={cn(
      'flex items-start gap-2.5 px-3.5 py-3 rounded-xl border text-xs leading-relaxed',
      tone === 'warn'
        ? 'border-amber-700/40 bg-amber-900/20 text-amber-200'
        : 'border-blue-700/35 bg-blue-900/20 text-blue-200',
    )}>
      {tone === 'warn' ? <TriangleAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" /> : <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />}
      <div>{children}</div>
    </div>
  );
}
