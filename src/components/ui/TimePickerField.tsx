import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon';
import PickerShell from './PickerShell';

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function parseTimeValue(value?: string): { hour: number; minute: number } | null {
  const match = /^(\d{1,2})[:.](\d{2})$/.exec(String(value || '').trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return { hour, minute };
}

function formatTimeId(value: string): string {
  const parsed = parseTimeValue(value);
  return parsed ? `${pad2(parsed.hour)}:${pad2(parsed.minute)} WIB` : '';
}

function relativeTimeLabel(value: string): string {
  const parsed = parseTimeValue(value);
  if (!parsed) return '';
  const now = new Date();
  const diff = parsed.hour * 60 + parsed.minute - (now.getHours() * 60 + now.getMinutes());
  if (Math.abs(diff) <= 2) return 'Sekarang';
  if (diff > 0 && diff <= 60) return `${diff} menit lagi`;
  if (diff < 0 && diff >= -60) return `${Math.abs(diff)} menit lalu`;
  return '';
}

interface TimePickerFieldProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minuteStep?: number;
  clearable?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
}

const ITEM_H = 40;
const VISIBLE = 5;
const PAD = Math.floor(VISIBLE / 2) * ITEM_H;

function WheelColumn({
  label,
  values,
  selected,
  onSelect,
}: {
  label: string;
  values: number[];
  selected: number;
  onSelect: (v: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);
  const internal = useRef(false);

  const indexFor = useCallback((v: number) => {
    const idx = values.indexOf(v);
    return idx >= 0 ? idx : 0;
  }, [values]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const idx = indexFor(selected);
    internal.current = true;
    el.scrollTop = idx * ITEM_H;
    const t = window.setTimeout(() => { internal.current = false; }, 60);
    return () => window.clearTimeout(t);
  }, [selected, indexFor]);

  const settle = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const idx = Math.max(0, Math.min(values.length - 1, Math.round(el.scrollTop / ITEM_H)));
    const next = values[idx];
    el.scrollTo({ top: idx * ITEM_H, behavior: 'smooth' });
    if (next !== selected) onSelect(next);
  }, [values, selected, onSelect]);

  const onScroll = () => {
    if (internal.current) return;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(settle, 80);
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center">
      <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--wa-text-muted)]">{label}</div>
      <div className="relative w-full" style={{ height: ITEM_H * VISIBLE }}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-xl border border-[rgba(var(--wa-accent-rgb),0.22)] bg-[rgba(var(--wa-accent-rgb),0.10)]"
          style={{ height: ITEM_H }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10"
          style={{ height: PAD, background: 'linear-gradient(to bottom, var(--wa-panel, #fff) 10%, transparent)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10"
          style={{ height: PAD, background: 'linear-gradient(to top, var(--wa-panel, #fff) 10%, transparent)' }}
        />
        <div
          ref={ref}
          onScroll={onScroll}
          className="h-full overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ scrollSnapType: 'y mandatory', paddingTop: PAD, paddingBottom: PAD }}
        >
          {values.map((v) => {
            const active = v === selected;
            return (
              <button
                key={v}
                type="button"
                onClick={() => {
                  const el = ref.current;
                  const idx = values.indexOf(v);
                  if (el) el.scrollTo({ top: idx * ITEM_H, behavior: 'smooth' });
                  onSelect(v);
                }}
                className={[
                  'flex w-full items-center justify-center tabular-nums transition-[color,transform,opacity] duration-150',
                  active
                    ? 'text-[22px] font-bold text-[var(--wa-accent)]'
                    : 'text-[15px] font-medium text-[var(--wa-text-muted)] opacity-70 hover:opacity-100',
                ].join(' ')}
                style={{ height: ITEM_H, scrollSnapAlign: 'center' }}
              >
                {pad2(v)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function TimePickerField({
  id,
  value,
  onChange,
  placeholder = 'Pilih jam',
  minuteStep = 5,
  clearable = true,
  disabled = false,
  ariaLabel,
}: TimePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const parsed = parseTimeValue(value);
  const hasValue = Boolean(parsed);
  const hour = parsed?.hour ?? 7;
  const minute = parsed?.minute ?? 0;

  const display = hasValue ? formatTimeId(value) : '';
  const relative = hasValue ? relativeTimeLabel(value) : '';

  const close = useCallback(() => {
    setOpen(false);
    window.setTimeout(() => buttonRef.current?.focus({ preventScroll: true }), 0);
  }, []);

  const setHM = useCallback((h: number, m: number) => {
    onChange(`${pad2(((h % 24) + 24) % 24)}:${pad2(((m % 60) + 60) % 60)}`);
  }, [onChange]);

  const hours = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);
  const minutes = useMemo(() => {
    const step = Math.max(1, Math.min(30, minuteStep | 0 || 5));
    const arr: number[] = [];
    for (let i = 0; i < 60; i += step) arr.push(i);
    if (!arr.includes(minute)) arr.push(minute);
    return arr.sort((a, b) => a - b);
  }, [minuteStep, minute]);

  const selectedHour = ((hour % 24) + 24) % 24;
  const selectedMinute = ((minute % 60) + 60) % 60;

  return (
    <div className="picker-anchor">
      <button
        ref={buttonRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => setOpen(previous => !previous)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={[
          'w-full min-h-[50px] h-[50px] rounded-[10px] border px-[14px] pr-2.5 py-2.5 flex items-center justify-between gap-3 text-left text-[15px] outline-none transition-[border-color,box-shadow,background-color] duration-150',
          'bg-[var(--wa-sent-surface)] border-[var(--wa-sent-surface-border)] hover:bg-[var(--wa-sent-surface-hover)] hover:border-[var(--wa-sent-surface-border)]',
          open ? 'border-[var(--wa-accent)] ring-4 ring-[var(--wa-accent)]/10 dark:bg-[var(--wa-panel)]' : '',
          disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer',
        ].join(' ')}
      >
        <span className={display ? 'flex-1 min-w-0 truncate text-[var(--wa-text)] inline-flex items-center gap-2' : 'flex-1 min-w-0 truncate text-[var(--wa-text-muted)]'}>
          {display ? (
            <>
              <span className="truncate">{display}</span>
              {relative ? <em className="not-italic shrink-0 text-[11px] font-semibold text-[var(--wa-accent)] bg-[rgba(var(--wa-accent-rgb),0.12)] px-1.5 py-0.5 rounded-full">{relative}</em> : null}
            </>
          ) : placeholder}
        </span>
        <span className={['grid h-8 w-8 shrink-0 place-items-center rounded-[10px] transition-colors', open ? 'bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)]' : 'bg-[var(--wa-chip-bg)] text-[var(--wa-icon)]'].join(' ')} aria-hidden="true">
          <Icon name="clock" />
        </span>
      </button>

      <PickerShell
        open={open}
        onClose={close}
        anchorRef={buttonRef}
        title="Pilih jam"
        width={300}
        hideHeader
        panelClassName="time-shell"
        footer={(
          <div className="flex items-center justify-between gap-2 flex-wrap mt-1">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-1 py-2 text-[12px] font-semibold text-rose-600 hover:text-rose-500 disabled:opacity-40 disabled:cursor-not-allowed "
              disabled={!clearable || !hasValue}
              onClick={() => {
                onChange('');
                close();
              }}
            >
              <Icon name="x" /> Hapus
            </button>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)] px-3 py-1.5 text-[13px] font-bold tabular-nums text-[var(--wa-text)]">
              <span className="text-[var(--wa-accent)]">{pad2(selectedHour)}</span>
              <span className="text-[var(--wa-text-muted)]">:</span>
              <span className="text-[var(--wa-accent)]">{pad2(selectedMinute)}</span>
              <span className="ml-1 text-[10px] font-extrabold tracking-[0.06em] text-[var(--wa-text-muted)]">WIB</span>
            </div>
            <button
              type="button"
              className="inline-flex items-center rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)] px-3 py-1.5 text-[12px] font-semibold text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)]"
              onClick={() => {
                const now = new Date();
                setHM(now.getHours(), now.getMinutes());
              }}
            >
              Sekarang
            </button>
          </div>
        )}
      >
        <div className="px-1 pt-1 pb-1">
          <div className="mb-3 flex items-center justify-center gap-2">
            <div className="inline-flex items-end gap-1 rounded-xl border border-[var(--wa-border)] bg-[var(--wa-panel-header)]/50 px-3 py-1.5">
              <span className="min-w-[2.6ch] text-center text-[30px] font-bold leading-none tabular-nums text-[var(--wa-accent)]">{pad2(selectedHour)}</span>
              <span className="pb-1 text-[30px] font-bold leading-none text-[var(--wa-text-muted)]">:</span>
              <span className="min-w-[2.6ch] text-center text-[30px] font-bold leading-none tabular-nums text-[var(--wa-accent)]">{pad2(selectedMinute)}</span>
              <span className="ml-1 pb-1.5 text-[10px] font-extrabold tracking-[0.06em] text-[var(--wa-text-muted)]">WIB</span>
            </div>
          </div>

          <div className="flex items-stretch gap-3">
            <WheelColumn label="Jam" values={hours} selected={selectedHour} onSelect={(h) => setHM(h, selectedMinute)} />
            <div className="flex items-center pb-2 pt-7 text-2xl font-bold text-[var(--wa-text-muted)]">:</div>
            <WheelColumn label="Menit" values={minutes} selected={selectedMinute} onSelect={(m) => setHM(selectedHour, m)} />
          </div>

          <p className="mt-3 text-center text-[11px] text-[var(--wa-text-muted)]">Geser untuk memilih jam & menit (24 jam).</p>
        </div>
      </PickerShell>
    </div>
  );
}
