import { useSyncExternalStore } from 'react';

/**
 * Where the notification bell sits horizontally on screen. HomeTopBar reports it, so toasts can
 * grow out of the bell and shrink back into it. Kept after unmount: the header row is in the same
 * place on every page, so the last known x is still right.
 */
let bellCenterX: number | null = null;
const listeners = new Set<() => void>();

export function setBellCenterX(x: number): void {
  if (bellCenterX !== null && Math.abs(bellCenterX - x) < 0.5) return;
  bellCenterX = x;
  listeners.forEach((l) => l());
}

export function useBellCenterX(): number | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => bellCenterX,
    () => bellCenterX,
  );
}
