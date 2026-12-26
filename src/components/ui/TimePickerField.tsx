import { useCallback, useMemo, useRef, useState } from 'react';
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

type Mode = 'hour' | 'minute';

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

function pointToValue(clientX: number, clientY: number, rect: DOMRect, mode: Mode): number {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI; // -180..180, 0 at right
  // convert so 0 is at top
  let deg = angle + 90;
  if (deg < 0) deg += 360;
  if (mode === 'minute') {
    const minute = Math.round(deg / 6) % 60;
    return minute;
  }
  // hour: determine inner/outer ring by distance
  const dist = Math.sqrt(dx * dx + dy * dy);
  const radius = rect.width / 2;
  const inner = dist < radius * 0.72;
  let hour = Math.round(deg / 30) % 12; // 0..11 where 0 means 12
  if (inner) {
    // inner ring: 00,13..23 (0 -> 0, 1->13 etc)
    hour = hour === 0 ? 0 : hour + 12;
  } else {
    // outer ring: 12,1..11
    hour = hour === 0 ? 12 : hour;
    if (hour === 12) hour = 12;
  }
  // normalize: we want 0-23
  if (hour === 24) hour = 0;
  return hour;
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
  const [mode, setMode] = useState<Mode>('hour');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const parsed = parseTimeValue(value);
  const hasValue = Boolean(parsed);
  const hour = parsed?.hour ?? 7;
  const minute = parsed?.minute ?? 0;

  const display = hasValue ? formatTimeId(value) : '';
  const relative = hasValue ? relativeTimeLabel(value) : '';

  const close = useCallback(() => {
    setOpen(false);
    setMode('hour');
    window.setTimeout(() => buttonRef.current?.focus({ preventScroll: true }), 0);
  }, []);

  const setHM = useCallback((h: number, m: number) => {
    onChange(`${pad2(((h % 24) + 24) % 24)}:${pad2(((m % 60) + 60) % 60)}`);
  }, [onChange]);

  const commitFromPointer = useCallback((clientX: number, clientY: number, commitMinute: boolean) => {
    const face = faceRef.current;
    if (!face) return;
    const rect = face.getBoundingClientRect();
    const next = pointToValue(clientX, clientY, rect, mode);
    if (mode === 'hour') {
      setHM(next, minute);
    } else {
      const step = Math.max(1, Math.min(30, minuteStep | 0 || 5));
      const snapped = step > 1 ? Math.round(next / step) * step % 60 : next;
      setHM(hour, snapped);
      if (commitMinute) close();
    }
  }, [mode, minute, hour, minuteStep, setHM, close]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    draggingRef.current = true;
    commitFromPointer(e.clientX, e.clientY, false);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    commitFromPointer(e.clientX, e.clientY, false);
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    commitFromPointer(e.clientX, e.clientY, true);
    if (mode === 'hour') setMode('minute');
  };

  const hourNumbers = useMemo(() => {
    const items: Array<{ value: number; label: string; x: number; y: number; inner: boolean }> = [];
    const size = 240;
    const cx = size / 2;
    const cy = size / 2;
    const outerR = 92;
    const innerR = 62;
    for (let i = 0; i < 12; i++) {
      const angle = ((i * 30) - 90) * Math.PI / 180;
      const outerVal = i === 0 ? 12 : i;
      const innerVal = i === 0 ? 0 : i + 12;
      items.push({ value: outerVal, label: String(outerVal), x: cx + outerR * Math.cos(angle), y: cy + outerR * Math.sin(angle), inner: false });
      items.push({ value: innerVal, label: pad2(innerVal), x: cx + innerR * Math.cos(angle), y: cy + innerR * Math.sin(angle), inner: true });
    }
    return items;
  }, []);

  const minuteNumbers = useMemo(() => {
    const items: Array<{ value: number; label: string; x: number; y: number }> = [];
    const size = 240;
    const cx = size / 2;
    const cy = size / 2;
    const r = 92;
    for (let i = 0; i < 12; i++) {
      const val = (i * 5) % 60;
      const angle = ((i * 30) - 90) * Math.PI / 180;
      items.push({ value: val, label: pad2(val), x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    }
    return items;
  }, []);

  const selectedHour = ((hour % 24) + 24) % 24;
  const selectedMinute = ((minute % 60) + 60) % 60;
  const handAngle = mode === 'hour'
    ? ((selectedHour % 12) * 30)
    : (selectedMinute * 6);
  const handLength = mode === 'hour'
    ? (selectedHour === 0 || selectedHour > 12 ? 62 : 92)
    : 92;
  const handColor = 'var(--blue-bright, #2b6ef2)';

  return (
    <div className="picker-anchor">
      <button
        ref={buttonRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => { setOpen(previous => !previous); setMode('hour'); }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={[
          'w-full min-h-[50px] h-[50px] rounded-[10px] border px-[14px] pr-2.5 py-2.5 flex items-center justify-between gap-3 text-left text-[15px] outline-none transition-[border-color,box-shadow,background-color] duration-150',
          'bg-white dark:bg-slate-900/45 border-slate-300 dark:border-slate-700/70 hover:border-slate-400 dark:hover:border-slate-500/80',
          open ? 'border-blue-500 ring-4 ring-blue-500/10 dark:bg-slate-900/70' : '',
          disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer',
        ].join(' ')}
      >
        <span className={display ? 'flex-1 min-w-0 truncate text-slate-900 dark:text-slate-100 inline-flex items-center gap-2' : 'flex-1 min-w-0 truncate text-slate-400 dark:text-slate-500'}>
          {display ? (
            <>
              <span className="truncate">{display}</span>
              {relative ? <em className="not-italic shrink-0 text-[11px] font-semibold text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-500/10 px-1.5 py-0.5 rounded-full">{relative}</em> : null}
            </>
          ) : placeholder}
        </span>
        <span className={['grid h-8 w-8 shrink-0 place-items-center rounded-[10px] transition-colors', open ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'].join(' ')} aria-hidden="true">
          <Icon name="clock" />
        </span>
      </button>

      <PickerShell
        open={open}
        onClose={close}
        anchorRef={buttonRef}
        title="Pilih jam"
        width={252}
        hideHeader
        panelClassName="time-shell"
        footer={(
          <div className="flex items-center justify-between gap-2 flex-wrap mt-1">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-1 py-2 text-[12px] font-semibold text-rose-600 hover:text-rose-500 disabled:opacity-40 disabled:cursor-not-allowed dark:text-rose-400"
              disabled={!clearable || !hasValue}
              onClick={() => {
                onChange('');
                close();
              }}
            >
              <Icon name="x" /> Hapus
            </button>
            <button
              type="button"
              className="inline-flex items-center rounded-full border border-slate-300 bg-white px-3 py-1.5 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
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
        <div className="flex flex-col items-center gap-3">
          <div className="inline-flex items-end gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-800/70">
            <button type="button" className={`min-w-[2.6ch] rounded-lg px-1 py-1 text-[30px] font-bold leading-none tabular-nums transition-colors ${mode === 'hour' ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300' : 'text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200'}`} onClick={() => setMode('hour')}>
              {pad2(selectedHour)}
            </button>
            <span className="pb-1 text-[30px] font-bold leading-none text-slate-400 dark:text-slate-500">:</span>
            <button type="button" className={`min-w-[2.6ch] rounded-lg px-1 py-1 text-[30px] font-bold leading-none tabular-nums transition-colors ${mode === 'minute' ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300' : 'text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200'}`} onClick={() => setMode('minute')}>
              {pad2(selectedMinute)}
            </button>
            <span className="ml-1 pb-1.5 text-[10px] font-extrabold tracking-[0.06em] text-slate-500">WIB</span>
          </div>

          <div
            ref={faceRef}
            className="h-[210px] w-[210px] max-w-full rounded-full touch-none select-none"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => { draggingRef.current = false; }}
            role="application"
            aria-label={mode === 'hour' ? 'Pilih jam' : 'Pilih menit'}
          >
            <svg viewBox="0 0 240 240" width="240" height="240" className="block h-full w-full">
              <circle cx="120" cy="120" r="116" className="fill-slate-100 stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-700" strokeWidth="1" />
              <circle cx="120" cy="120" r="2.5" fill={handColor} />
              <line
                x1="120" y1="120"
                x2={120 + handLength * Math.sin((handAngle * Math.PI) / 180)}
                y2={120 - handLength * Math.cos((handAngle * Math.PI) / 180)}
                stroke={handColor} strokeWidth="2.5" strokeLinecap="round"
              />
              <circle
                cx={120 + handLength * Math.sin((handAngle * Math.PI) / 180)}
                cy={120 - handLength * Math.cos((handAngle * Math.PI) / 180)}
                r="16" fill={handColor}
              />
              {(mode === 'hour' ? hourNumbers : minuteNumbers).map((item) => {
                const selected = mode === 'hour' ? item.value === selectedHour : item.value === selectedMinute;
                return (
                  <g key={`${mode}-${item.value}-${(item as any).inner ? 'i' : 'o'}`}>
                    <text
                      x={item.x}
                      y={item.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className={(item as any).inner ? 'fill-slate-500 dark:fill-slate-400' : 'fill-slate-700 dark:fill-slate-200'}
                      style={{ fontSize: (item as any).inner ? 10 : 13, fontWeight: 600, fontVariantNumeric: 'tabular-nums', opacity: selected ? 0 : 1 }}
                    >
                      {item.label}
                    </text>
                  </g>
                );
              })}
              {/* selected number shown in hand circle */}
              <text
                x={120 + handLength * Math.sin((handAngle * Math.PI) / 180)}
                y={120 - handLength * Math.cos((handAngle * Math.PI) / 180)}
                textAnchor="middle" dominantBaseline="central"
                className="fill-white"
                style={{ fontSize: 14, fontWeight: 700, fontVariantNumeric: 'tabular-nums', pointerEvents: 'none' }}
              >
                {mode === 'hour' ? pad2(selectedHour) : pad2(selectedMinute)}
              </text>
            </svg>
          </div>

          {/* indikator mode dihapus agar lebih simpel */}
        </div>
      </PickerShell>
    </div>
  );
}
