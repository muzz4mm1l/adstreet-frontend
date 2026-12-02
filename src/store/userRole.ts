import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * AdStreet's two sides (see the workflow diagram):
 * - `seeker`   = Job Seeker, the person who creates Ads / posts: Post an Ad, review proposals, hire.
 * - `provider` = Job Provider, the Freelancer: registers a profile, sends proposals, delivers work.
 */
export type UserRole = 'seeker' | 'provider';

const STORAGE_KEY = 'adstreet.userRole';
let current: UserRole = 'seeker';
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

export function setUserRole(role: UserRole) {
  if (role === current) return;
  current = role;
  emit();
  AsyncStorage.setItem(STORAGE_KEY, role).catch(() => {});
}

export async function loadUserRole(): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if (saved === 'seeker' || saved === 'provider') {
      current = saved;
      emit();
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

export const getUserRole = () => current;

export function useUserRole(): UserRole {
  return useSyncExternalStore(subscribe, getUserRole, getUserRole);
}
