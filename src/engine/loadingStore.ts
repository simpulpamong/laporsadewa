import { useSyncExternalStore } from 'react';

interface LoadingStep { icon: string; label: string }
interface LoadingState { show: boolean; title: string; sub: string; progress: number; step: number; steps: LoadingStep[] }

/**
 * Status overlay proses disimpan di luar AppContext: progres diperbarui 20 kali
 * per detik dan tidak boleh me-render ulang seluruh form dan daftar foto.
 */
let state: LoadingState = { show: false, title: '', sub: '', progress: 0, step: -1, steps: [] };
const listeners = new Set<() => void>();

function update(patch: Partial<LoadingState>) {
  state = { ...state, ...patch };
  listeners.forEach(notify => notify());
}

export function startLoading(title: string, sub: string, steps: LoadingStep[]) {
  update({ show: true, title, sub, progress: 0, step: steps.length ? 0 : -1, steps });
}
export function setProgress(step: number, progress: number, sub?: string) {
  update({ step, progress: Math.max(0, Math.min(100, progress)), sub: sub ?? state.sub });
}
export function stopLoading() {
  update({ show: false });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export const useLoadingState = () => useSyncExternalStore(subscribe, () => state);
