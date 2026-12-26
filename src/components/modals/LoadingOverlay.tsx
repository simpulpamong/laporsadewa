import { createPortal } from 'react-dom';
import { Check, Info, LoaderCircle } from 'lucide-react';
import Icon from '@/components/ui/Icon';
import type { IconName } from '@/components/ui/Icon';
import type { LoadingOverlayState } from '@/features/core/types';

interface Props {
  state: LoadingOverlayState;
}

export default function LoadingOverlay({ state }: Props) {
  if (!state.show) return null;

  const progress = Math.max(0, Math.min(100, Math.round(state.progress)));
  const stepCount = state.steps.length;
  const activeStep = state.step >= 0 ? state.step : 0;

  const node = (
    <div
      className="animate-overlay-in fixed inset-0 z-[11000] flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-md"
      aria-modal="true"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={state.title}
    >
      <div className="animate-modal-in w-full max-w-[390px] overflow-hidden rounded-[24px] border border-slate-700/70 bg-slate-900 shadow-[0_24px_80px_rgba(0,0,0,.45)]">
        <div className="relative overflow-hidden border-b border-slate-800 bg-gradient-to-br from-blue-600/20 via-slate-900 to-slate-900 px-6 pb-5 pt-6">
          <div className="absolute -right-10 -top-12 h-32 w-32 rounded-full bg-blue-500/10 blur-2xl" />
          <div className="relative flex items-center gap-4">
            <div className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-blue-400/25 bg-blue-500/15 text-blue-300">
              <LoaderCircle className="h-7 w-7 animate-spin-custom" />
              <span className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/5" />
            </div>
            <div className="min-w-0">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[.16em] text-blue-300/80">Sedang diproses</p>
              <h3 className="truncate text-lg font-bold text-slate-50">{state.title}</h3>
              {state.sub ? <p className="mt-1 text-xs leading-relaxed text-slate-400">{state.sub}</p> : null}
            </div>
          </div>
          <div className="relative mt-6 flex items-end justify-between">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
            <span className="ml-3 min-w-[38px] text-right text-sm font-bold tabular-nums text-blue-300">{progress}%</span>
          </div>
        </div>

        <div className="px-6 py-5">
          {stepCount > 0 ? (
            <div className="mb-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">Tahapan pengiriman</span>
                <span className="text-[11px] tabular-nums text-slate-500">{Math.min(stepCount, activeStep + 1)} dari {stepCount}</span>
              </div>
              <ol className="space-y-1">
                {state.steps.map((step, i) => {
                  const done = i < state.step;
                  const active = i === state.step;
                  return (
                    <li key={`${step.label}-${i}`} className="flex items-center gap-3 rounded-xl px-2 py-2">
                      <span className={`relative grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs ${done ? 'bg-emerald-500/15 text-emerald-400' : active ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25' : 'bg-slate-800 text-slate-500'}`}>
                        {done ? <Check className="h-3.5 w-3.5" /> : active ? <LoaderCircle className="h-3.5 w-3.5 animate-spin-custom" /> : <Icon name={step.icon as IconName} size={14} />}
                      </span>
                      <span className={`min-w-0 flex-1 text-sm ${done ? 'text-slate-300' : active ? 'font-semibold text-slate-100' : 'text-slate-500'}`}>{step.label}</span>
                      {done && <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-400">Selesai</span>}
                      {active && <span className="text-[10px] font-bold uppercase tracking-wide text-blue-400">Berjalan</span>}
                    </li>
                  );
                })}
              </ol>
            </div>
          ) : null}
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2.5 text-[11px] leading-relaxed text-slate-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span>Mohon tunggu sebentar. Jangan menutup halaman selama proses berlangsung.</span>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document === 'undefined' ? node : createPortal(node, document.body);
}
