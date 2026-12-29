import { createPortal } from 'react-dom';
import { Check, Info, LoaderCircle } from 'lucide-react';
import Icon from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/Icon';
import { useLoadingState } from '@/engine/loadingStore';
import { usePortalScope } from '@/components/ui/PortalScope';
import { cn } from '@/lib/cn';

export default function LoadingOverlay() {
  const state = useLoadingState();
  const { container, scoped } = usePortalScope();
  if (!state.show) return null;

  // Gerak halus sudah dihitung meter progres; transisi CSS tambahan justru membuatnya tertinggal.
  const value = Math.max(0, Math.min(100, state.progress));
  const progress = Math.floor(value);
  const stepCount = state.steps.length;
  const activeStep = state.step >= 0 ? state.step : 0;
  const currentStep = Math.min(stepCount, activeStep + 1);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - value / 100);

  const node = (
    <div
      className={cn(
        'animate-overlay-in z-[11000] flex items-center justify-center px-4 bg-[rgba(11,20,26,0.72)] backdrop-blur-md',
        scoped ? 'absolute left-0 right-0 bottom-0 top-[68px]' : 'fixed inset-0'
      )}
      role="alertdialog"
      aria-modal="true"
      aria-busy="true"
      aria-label={state.title}
    >
      <div className="wa-progress-card animate-modal-in w-full max-w-[420px] overflow-hidden rounded-[26px] border border-[var(--wa-border)] bg-[var(--wa-panel)] shadow-[0_30px_90px_rgba(0,0,0,.55)]">
        <div className="relative overflow-hidden px-6 pb-5 pt-7">
          <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-[rgba(var(--wa-accent-rgb),0.16)] blur-3xl" />
          <div className="pointer-events-none absolute -left-14 bottom-0 h-36 w-36 rounded-full bg-[rgba(var(--wa-accent-rgb),0.08)] blur-3xl" />

          <div className="relative flex flex-col items-center text-center">
            {/* Mobile: animated SADEWA logo */}
            <div className="mb-4 flex w-[150px] max-w-[60vw] justify-center md:hidden">
              <img
                src="/assets/sadewa-full.svg"
                alt="SADEWA"
                className="h-auto w-full wa-sending-logo"
                draggable={false}
              />
            </div>

            {/* Desktop: circular progress ring with percentage */}
            <div className="relative mb-4 hidden h-[96px] w-[96px] shrink-0 items-center justify-center md:flex">
              <div className="absolute inset-0 rounded-full bg-[rgba(var(--wa-accent-rgb),0.10)] blur-xl" />
              <svg viewBox="0 0 96 96" className="relative h-[96px] w-[96px] -rotate-90" aria-hidden="true">
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="var(--wa-chip-bg)"
                  strokeWidth="7"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="var(--wa-accent)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[19px] font-semibold tabular-nums text-[var(--wa-accent-strong)]">
                {progress}%
              </span>
            </div>

            <h3 className="text-[20px] font-semibold leading-snug text-[var(--wa-text)]">{state.title}</h3>
            {state.sub ? (
              <p className="mt-1.5 max-w-[310px] text-[13px] leading-relaxed tabular-nums text-[var(--wa-text-muted)]">{state.sub}</p>
            ) : null}
          </div>

          <div className="relative mt-6">
            <div
              className="h-[6px] overflow-hidden rounded-full bg-[rgba(148,163,184,0.18)]"
              role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label={state.title}
            >
              <div
                className="wa-progress-fill"
                style={{ width: `${value}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11.5px] text-[var(--wa-text-muted)]">
              <span>
                {stepCount > 0 ? `Langkah ${currentStep} dari ${stepCount}` : 'Progres pengiriman'}
              </span>
              <span className="font-semibold tabular-nums text-[var(--wa-text)]">{progress}%</span>
            </div>
          </div>
        </div>

        {stepCount > 0 ? (
          <div className="px-5 pb-4">
            <ol className="space-y-1.5">
              {state.steps.map((step, i) => {
                const done = i < state.step;
                const active = i === state.step;
                return (
                  <li
                    key={`${step.label}-${i}`}
                    className={cn(
                      'flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors',
                      active
                        ? 'border-[rgba(var(--wa-accent-rgb),0.42)] bg-[rgba(var(--wa-accent-rgb),0.10)]'
                        : 'border-transparent',
                    )}
                  >
                    <span
                      className={cn(
                        'grid h-5 w-5 shrink-0 place-items-center',
                        done ? 'text-[var(--wa-accent)]' : active ? 'text-[var(--wa-accent-strong)]' : 'text-[var(--wa-text-muted)] opacity-70',
                      )}
                    >
                      {done ? (
                        <Check className="h-4 w-4" strokeWidth={2.5} />
                      ) : active ? (
                        <LoaderCircle className="h-4 w-4 animate-spin-custom" />
                      ) : (
                        <Icon name={step.icon as IconName} size={15} />
                      )}
                    </span>
                    <span
                      className={cn(
                        'min-w-0 flex-1 truncate text-[13px] leading-snug',
                        active
                          ? 'font-semibold text-[var(--wa-text)]'
                          : done
                            ? 'text-[var(--wa-text-muted)]'
                            : 'text-[var(--wa-text-muted)] opacity-75',
                      )}
                    >
                      {step.label}
                    </span>
                    {active && (
                      <span className="shrink-0 rounded-md border border-[rgba(var(--wa-accent-rgb),0.32)] bg-[rgba(var(--wa-accent-rgb),0.10)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--wa-accent-strong)]">
                        Proses
                      </span>
                    )}
                    {done && (
                      <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-[var(--wa-accent)]">
                        Selesai
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        ) : null}

        <div className="flex items-center justify-center gap-2 border-t border-[var(--wa-border)] px-5 py-3.5 text-[11.5px] leading-relaxed text-[var(--wa-text-muted)]">
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>Jangan menutup halaman sampai proses selesai.</span>
        </div>
      </div>
    </div>
  );

  const target = (scoped && container) ? container : (typeof document !== 'undefined' ? document.body : null);
  return target ? createPortal(node, target) : node;
}
