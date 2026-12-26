import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import Icon from './Icon';
import PickerShell from './PickerShell';

const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
] as const;

const WEEKDAYS_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as const;
const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function toIso(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function fromIso(value?: string): Date | null {
  if (!value || !ISO_RE.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) return null;
  return date;
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function formatIsoDateId(value?: string): string {
  const date = fromIso(value);
  if (!date) return '';
  return `${['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][date.getDay()]}, ${date.getDate()} ${MONTHS_ID[date.getMonth()]} ${date.getFullYear()}`;
}

interface DatePickerFieldProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  min?: string;
  max?: string;
  clearable?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
}

type PeriodMode = 'days' | 'months' | 'years';

interface CalendarCell {
  iso: string;
  day: number;
  outside: boolean;
  disabled: boolean;
}

function buildCalendarCells(view: { year: number; month: number }, min?: string, max?: string): CalendarCell[] {
  const firstDay = new Date(view.year, view.month, 1).getDay(); // 0 = Minggu
  const lead = (firstDay + 6) % 7; // Senin sebagai hari pertama
  const total = daysInMonth(view.year, view.month);
  const cells: CalendarCell[] = [];

  const makeCell = (date: Date, outside: boolean): CalendarCell => {
    const iso = toIso(date);
    return {
      iso,
      day: date.getDate(),
      outside,
      disabled: Boolean((min && iso < min) || (max && iso > max)),
    };
  };

  for (let i = lead; i > 0; i -= 1) {
    const date = new Date(view.year, view.month, 1 - i);
    cells.push(makeCell(date, true));
  }
  for (let day = 1; day <= total; day += 1) {
    cells.push(makeCell(new Date(view.year, view.month, day), false));
  }
  while (cells.length % 7 !== 0 || cells.length < 42) {
    const last = cells[cells.length - 1];
    const lastDate = fromIso(last.iso) || new Date(view.year, view.month, total);
    const next = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate() + 1);
    cells.push(makeCell(next, true));
    if (cells.length >= 42) break;
  }
  return cells;
}

export default function DatePickerField({
  id,
  value,
  onChange,
  placeholder = 'Pilih tanggal',
  min,
  max,
  clearable = true,
  disabled = false,
  ariaLabel,
}: DatePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const [periodMode, setPeriodMode] = useState<PeriodMode>('days');
  const [view, setView] = useState(() => {
    const base = fromIso(value) || new Date();
    return { year: base.getFullYear(), month: base.getMonth() };
  });
  const [yearPage, setYearPage] = useState(() => Math.floor((fromIso(value)?.getFullYear() || new Date().getFullYear()) / 12));
  const buttonRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const today = useMemo(() => new Date(), []);
  const todayIso = toIso(today);
  const selected = fromIso(value);
  const valueLabel = selected ? formatIsoDateId(value) : '';

  const close = useCallback(() => {
    setOpen(false);
    setPeriodMode('days');
    window.setTimeout(() => buttonRef.current?.focus({ preventScroll: true }), 0);
  }, []);

  const toggleOpen = useCallback(() => {
    setOpen(previous => {
      const next = !previous;
      if (next) {
        const base = fromIso(value) || new Date();
        setView({ year: base.getFullYear(), month: base.getMonth() });
        setYearPage(Math.floor(base.getFullYear() / 12));
        setPeriodMode('days');
      }
      return next;
    });
  }, [value]);

  const shiftMonth = useCallback((delta: number) => {
    setView(previous => {
      const date = new Date(previous.year, previous.month + delta, 1);
      return { year: date.getFullYear(), month: date.getMonth() };
    });
  }, []);

  const pick = useCallback((iso: string) => {
    onChange(iso);
    close();
  }, [onChange, close]);

  const cells = useMemo(() => buildCalendarCells(view, min, max), [view, min, max]);

  const chooseDate = (cell: CalendarCell) => {
    if (cell.disabled) return;
    if (cell.outside) {
      const date = fromIso(cell.iso);
      if (date) setView({ year: date.getFullYear(), month: date.getMonth() });
    }
    pick(cell.iso);
  };

  const onGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (periodMode !== 'days') return;
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const base = fromIso(value) || new Date(view.year, view.month, 1);
    const next = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    switch (event.key) {
      case 'ArrowLeft': next.setDate(next.getDate() - 1); break;
      case 'ArrowRight': next.setDate(next.getDate() + 1); break;
      case 'ArrowUp': next.setDate(next.getDate() - 7); break;
      case 'ArrowDown': next.setDate(next.getDate() + 7); break;
      case 'Home': next.setDate(next.getDate() - ((next.getDay() + 6) % 7)); break;
      case 'End': next.setDate(next.getDate() + (6 - ((next.getDay() + 6) % 7))); break;
      case 'PageUp': next.setMonth(next.getMonth() - 1); break;
      case 'PageDown': next.setMonth(next.getMonth() + 1); break;
      default: break;
    }
    const iso = toIso(next);
    if ((min && iso < min) || (max && iso > max)) return;
    if (next.getMonth() !== view.month || next.getFullYear() !== view.year) {
      setView({ year: next.getFullYear(), month: next.getMonth() });
    }
    window.setTimeout(() => {
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`)?.focus();
    }, 0);
  };

  const canClear = clearable && Boolean(value);

  return (
    <div className="picker-anchor">
      <button
        ref={buttonRef}
        id={id}
        type="button"
        onClick={toggleOpen}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={[
          'w-full min-h-[50px] h-[50px] rounded-xl border px-[14px] pr-2.5 py-2.5 flex items-center justify-between gap-3 text-left text-[15px] outline-none transition-[border-color,box-shadow,background-color] duration-150',
          'bg-[var(--wa-sent-surface)] border-[var(--wa-sent-surface-border)] hover:bg-[var(--wa-sent-surface-hover)] hover:border-[var(--wa-sent-surface-border)] text-[var(--wa-bubble-out-text)]',
          open ? 'border-[var(--wa-accent)] ring-4 ring-[var(--wa-accent)]/10' : '',
          disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer',
        ].join(' ')}
      >
        <span className={valueLabel ? 'flex-1 min-w-0 truncate text-[var(--wa-text)]' : 'flex-1 min-w-0 truncate text-[var(--wa-text-muted)]'}>
          {valueLabel || placeholder}
        </span>
        <span className={['grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors', open ? 'bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)]' : 'bg-[var(--wa-chip-bg)] text-[var(--wa-icon)]'].join(' ')} aria-hidden="true">
          <Icon name="calendarDays" />
        </span>
      </button>

      <PickerShell
        open={open}
        onClose={close}
        anchorRef={buttonRef}
        title={valueLabel || 'Pilih tanggal'}
        kicker="Kalender"
        icon={<Icon name="calendarDays" />}
        width={292}
        hideHeader
        panelClassName="date-shell"
        footer={
          <div className="flex items-center justify-between gap-2 flex-wrap mt-1">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-1 py-2 text-[12px] font-semibold text-rose-400 hover:text-rose-300 disabled:opacity-40 disabled:cursor-not-allowed"
              disabled={!canClear}
              onClick={() => {
                onChange('');
                close();
              }}
            >
              <Icon name="x" /> Hapus
            </button>
            <div className="inline-flex items-center gap-2 ml-auto">
              <button
                type="button"
                className="inline-flex items-center rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)] px-3 py-1.5 text-[12px] font-semibold text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)] disabled:opacity-40"
                disabled={Boolean((min && todayIso < min) || (max && todayIso > max))}
                onClick={() => pick(todayIso)}
              >
                Hari ini
              </button>
              <button
                type="button"
                className="inline-flex items-center rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)] px-3 py-1.5 text-[12px] font-semibold text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)] disabled:opacity-40"
                disabled={Boolean(max && toIso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)) > max) || Boolean(min && toIso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)) < min)}
                onClick={() => pick(toIso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)))}
              >
                Besok
              </button>
            </div>
          </div>
        }
      >
        <div className="w-full">
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <button
              type="button"
              className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)] text-[var(--wa-icon)] hover:bg-[var(--wa-list-hover)] transition-colors"
              aria-label="Bulan sebelumnya"
              onClick={() => {
                if (periodMode === 'years') setYearPage(page => page - 1);
                else if (periodMode === 'months') setView(previous => ({ ...previous, year: previous.year - 1 }));
                else shiftMonth(-1);
              }}
            >
              <Icon name="chevronLeft" />
            </button>

            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[13px] font-bold transition-colors ${periodMode === 'months' ? 'border-[rgba(var(--wa-accent-rgb),0.35)] bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)]' : 'border-transparent text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)]'}`}
                aria-expanded={periodMode === 'months'}
                onClick={() => setPeriodMode(previous => (previous === 'months' ? 'days' : 'months'))}
              >
                {MONTHS_ID[view.month]}
                <Icon name="chevronDown" />
              </button>
              <button
                type="button"
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[13px] font-bold transition-colors ${periodMode === 'years' ? 'border-[rgba(var(--wa-accent-rgb),0.35)] bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)]' : 'border-transparent text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)]'}`}
                aria-expanded={periodMode === 'years'}
                onClick={() => {
                  setYearPage(Math.floor(view.year / 12));
                  setPeriodMode(previous => (previous === 'years' ? 'days' : 'years'));
                }}
              >
                {view.year}
                <Icon name="chevronDown" />
              </button>
            </div>

            <button
              type="button"
              className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full border border-[var(--wa-border)] bg-[var(--wa-panel)] text-[var(--wa-icon)] hover:bg-[var(--wa-list-hover)] transition-colors"
              aria-label="Bulan berikutnya"
              onClick={() => {
                if (periodMode === 'years') setYearPage(page => page + 1);
                else if (periodMode === 'months') setView(previous => ({ ...previous, year: previous.year + 1 }));
                else shiftMonth(1);
              }}
            >
              <Icon name="chevronRight" />
            </button>
          </div>

          {periodMode === 'months' ? (
            <div className="grid grid-cols-3 gap-2 py-1" role="listbox" aria-label="Pilih bulan">
              {MONTHS_ID.map((month, index) => {
                const selectedMonth = index === view.month;
                return (
                  <button
                    key={month}
                    type="button"
                    role="option"
                    aria-selected={selectedMonth}
                    className={`min-h-[38px] rounded-xl border text-[13px] font-semibold transition-colors ${selectedMonth ? 'border-[rgba(var(--wa-accent-rgb),0.35)] bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)]' : 'border-[var(--wa-border)] bg-[var(--wa-panel)] text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)]'}`}
                    onClick={() => {
                      setView(previous => ({ ...previous, month: index }));
                      setPeriodMode('days');
                    }}
                  >
                    {month.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          ) : periodMode === 'years' ? (
            <div className="calendar-year-wrap">
              <div className="grid grid-cols-3 gap-2 py-1" role="listbox" aria-label="Pilih tahun">
                {Array.from({ length: 12 }, (_, index) => yearPage * 12 + index).map(year => (
                  <button
                    key={year}
                    type="button"
                    role="option"
                    aria-selected={year === view.year}
                    className={`min-h-[38px] rounded-xl border text-[13px] font-semibold transition-colors ${year === view.year ? 'border-[rgba(var(--wa-accent-rgb),0.35)] bg-[rgba(var(--wa-accent-rgb),0.12)] text-[var(--wa-accent)]' : 'border-[var(--wa-border)] bg-[var(--wa-panel)] text-[var(--wa-text)] hover:bg-[var(--wa-list-hover)]'}`}
                    onClick={() => {
                      setView(previous => ({ ...previous, year }));
                      setPeriodMode('days');
                    }}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-7 gap-0.5 mb-1" aria-hidden="true">
                {WEEKDAYS_ID.map(day => <span key={day} className="text-center text-[10px] font-bold text-[var(--wa-text-muted)] py-1">{day}</span>)}
              </div>
              <div className="grid grid-cols-7 gap-0.5" ref={gridRef} role="grid" aria-label="Tanggal" onKeyDown={onGridKeyDown}>
                {cells.map((cell, index) => {
                  const selectedCell = cell.iso === value;
                  const isToday = cell.iso === todayIso;
                  return (
                    <button
                      key={`${cell.iso}-${index}`}
                      type="button"
                      role="gridcell"
                      data-date={cell.iso}
                      disabled={cell.disabled}
                      tabIndex={selectedCell || (!value && isToday && !cell.outside) ? 0 : -1}
                      aria-selected={selectedCell}
                      aria-current={isToday ? 'date' : undefined}
                      aria-label={formatIsoDateId(cell.iso)}
                      className={[
                        'aspect-square min-h-[32px] inline-flex items-center justify-center rounded-[9px] border border-transparent text-[13px] font-medium transition-colors p-0 leading-none',
                        cell.outside ? 'text-[var(--wa-text-muted)] opacity-60' : 'text-[var(--wa-text)]',
                        !selectedCell && !cell.outside ? 'hover:bg-[var(--wa-list-hover)]' : '',
                        isToday && !selectedCell ? 'text-[var(--wa-accent)] dark:text-[var(--wa-accent)] font-bold ring-1 ring-inset ring-[var(--wa-accent)]/50' : '',
                        selectedCell ? 'bg-[var(--wa-accent)] text-white font-bold shadow-none hover:bg-[var(--wa-accent)]' : '',
                        cell.disabled ? 'opacity-35 cursor-not-allowed' : 'cursor-pointer',
                      ].filter(Boolean).join(' ')}
                      onClick={() => chooseDate(cell)}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </PickerShell>
    </div>
  );
}
