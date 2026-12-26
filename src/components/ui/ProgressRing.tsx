import { cn } from '@/lib/cn';

const TONE = {
  blue:  'text-[var(--wa-accent)]',
  green: 'text-[var(--wa-success-text)]',
  amber: 'text-[var(--wa-warn-text)]',
  red:   'text-[var(--wa-danger-text)]',
} as const;

interface ProgressRingProps {
  value: number; // 0-100
  size?: number;
  stroke?: number;
  tone?: keyof typeof TONE;
  label?: string;
  showText?: boolean;
}

export default function ProgressRing({
  value, size = 48, stroke = 4, tone = 'blue', label, showText = true,
}: ProgressRingProps) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  const dash = (pct / 100) * circ;

  return (
    <svg
      width={size} height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label ?? `${pct}%`}
    >
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke="currentColor"
        className="text-[var(--wa-border)]"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke="currentColor"
        className={cn('transition-all duration-500', TONE[tone])}
        strokeWidth={stroke}
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      {showText && (
        <text
          x="50%" y="50%"
          textAnchor="middle" dominantBaseline="central"
          className={cn('text-[10px] font-bold fill-current', TONE[tone])}
          fontSize={size * 0.22}
        >
          {pct}%
        </text>
      )}
    </svg>
  );
}
