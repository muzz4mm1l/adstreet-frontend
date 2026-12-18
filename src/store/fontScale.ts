import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Text size chosen on the "Text size" screen. The picker shows 100%-120%, but the app's real
 * default is 5% larger than the designed size: the multiplier actually applied is the picked
 * value plus FONT_SCALE_OFFSET (100% shown = 1.05 applied, 120% shown = 1.25 applied).
 */
export const FONT_SCALE_MIN = 1;
export const FONT_SCALE_MAX = 1.2;
export const FONT_SCALE_OFFSET = 0.05;
export const FONT_SCALE_STEP = 0.05;

const STORAGE_KEY = 'adstreet.fontScale';
let current = 1;
const listeners = new Set<() => void>();

const clamp = (v: number) => Math.min(FONT_SCALE_MAX, Math.max(FONT_SCALE_MIN, v));
const snap = (v: number) => Math.round(clamp(v) / FONT_SCALE_STEP) * FONT_SCALE_STEP;

export function setFontScale(value: number) {
  const next = Number(snap(value).toFixed(2));
  if (next === current) return;
  current = next;
  listeners.forEach((l) => l());
  AsyncStorage.setItem(STORAGE_KEY, String(next)).catch(() => {});
}

export async function loadFontScale(): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    const n = saved == null ? NaN : Number(saved);
    if (Number.isFinite(n)) {
      current = Number(snap(n).toFixed(2));
      listeners.forEach((l) => l());
    }
  } catch {
    // keep the default
  }
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

export const getFontScale = () => current;

export function useFontScale(): number {
  return useSyncExternalStore(subscribe, getFontScale, getFontScale);
}

/** The multiplier text is really drawn at (picked value + offset). */
export function useEffectiveFontScale(): number {
  return Number((useFontScale() + FONT_SCALE_OFFSET).toFixed(2));
}
