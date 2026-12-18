import { useSyncExternalStore } from 'react';

/** AdTalent jobs the user has saved (bookmarked) or applied to; shared by the AdTalent flow and My Profile. */
interface State {
  saved: ReadonlySet<string>;
  applied: ReadonlySet<string>;
}

let state: State = { saved: new Set(), applied: new Set() };
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
const emit = () => listeners.forEach((l) => l());

export function toggleSavedJob(id: string) {
  const next = new Set(state.saved);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  state = { ...state, saved: next };
  emit();
}

export function markJobApplied(id: string) {
  if (state.applied.has(id)) return;
  state = { ...state, applied: new Set(state.applied).add(id) };
  emit();
}

export function useAdTalentJobState(): State {
  return useSyncExternalStore(subscribe, () => state, () => state);
}
