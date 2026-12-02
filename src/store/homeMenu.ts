import { useSyncExternalStore } from 'react';

/**
 * Open/closed state of the side menu. Kept outside React state so toggling it re-renders only the
 * menu host, not the whole app shell (opening the drawer used to re-render every page).
 */
let open = false;
const listeners = new Set<() => void>();

export function setHomeMenuOpen(next: boolean) {
  if (open === next) return;
  open = next;
  listeners.forEach((l) => l());
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

export const useHomeMenuOpen = () =>
  useSyncExternalStore(
    subscribe,
    () => open,
    () => false,
  );
