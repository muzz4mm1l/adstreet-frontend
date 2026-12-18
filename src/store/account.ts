import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SocialLinkItem {
  id: 'facebook' | 'instagram' | 'linkedin' | 'youtube';
  label: string;
  url: string;
}

export interface AccountPortfolioItem {
  id: string;
  title: string;
  imageUri?: string;
  bundledAsset?: 'thumb' | 'sample1' | 'sample2';
}

/** An extra service the user offers (shown under Services on the profile). */
export interface AccountServiceItem {
  id: string;
  title: string;
  description: string;
}

export interface PaymentMethodItem {
  id: string;
  brand: string;
  last4: string;
  expiry: string;
  isDefault: boolean;
}

export type ProfileVisibility = 'public' | 'connections';

export interface AccountState {
  name: string;
  bio: string;
  city: string;
  country: string;
  category: string;
  skills: string[];
  portfolio: AccountPortfolioItem[];
  services: AccountServiceItem[];
  socials: SocialLinkItem[];
  avatarUri: string | null;
  verified: boolean;
  adCoins: number;
  language: string;
  availableLanguages: string[];
  profileVisibility: ProfileVisibility;
  showEmail: boolean;
  showPhone: boolean;
  twoFactorEnabled: boolean;
  paymentMethods: PaymentMethodItem[];
}

const ACCOUNT_KEY = 'adstreet.accountState.v1';

const DEFAULT_ACCOUNT: AccountState = {
  name: 'Abdullah Amir',
  bio: 'Creative director and brand strategist crafting performance campaigns, digital storytelling, and interactive design systems across South Asia and MENA.',
  city: 'Karachi',
  country: 'Pakistan',
  category: 'Designing',
  skills: ['Design', 'Prototype'],
  portfolio: [
    {
      id: 'port-1',
      title: 'Campaign Identity Showcase',
      bundledAsset: 'thumb',
    },
  ],
  services: [],
  socials: [
    { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/' },
    { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/' },
    { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/' },
    { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/' },
  ],
  avatarUri: null,
  verified: true,
  adCoins: 16,
  language: 'English',
  availableLanguages: ['English', 'اردو', 'العربية'],
  profileVisibility: 'public',
  showEmail: true,
  showPhone: true,
  twoFactorEnabled: true,
  paymentMethods: [
    { id: 'pm-1', brand: 'Visa', last4: '4829', expiry: '09/28', isDefault: true },
    { id: 'pm-2', brand: 'Mastercard', last4: '1104', expiry: '03/27', isDefault: false },
  ],
};

let state: AccountState = DEFAULT_ACCOUNT;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

AsyncStorage.getItem(ACCOUNT_KEY)
  .then((raw) => {
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<AccountState>;
    state = { ...DEFAULT_ACCOUNT, ...parsed };
    emit();
  })
  .catch(() => {});

function persist() {
  AsyncStorage.setItem(ACCOUNT_KEY, JSON.stringify(state)).catch(() => {});
}

export function updateAccountProfile(patch: Partial<AccountState>) {
  state = { ...state, ...patch };
  emit();
  persist();
}

export function setAccountLanguage(language: string) {
  if (state.language === language) return;
  const availableLanguages = state.availableLanguages.includes(language)
    ? state.availableLanguages
    : [...state.availableLanguages, language];
  state = { ...state, language, availableLanguages };
  emit();
  persist();
}

export function addAccountLanguage(language: string) {
  const trimmed = language.trim();
  if (!trimmed) return;
  if (!state.availableLanguages.includes(trimmed)) {
    state = {
      ...state,
      availableLanguages: [...state.availableLanguages, trimmed],
      language: trimmed,
    };
  } else {
    state = { ...state, language: trimmed };
  }
  emit();
  persist();
}

export function setProfileVisibility(profileVisibility: ProfileVisibility) {
  if (state.profileVisibility === profileVisibility) return;
  state = { ...state, profileVisibility };
  emit();
  persist();
}

export function toggleContactVisibility(field: 'showEmail' | 'showPhone') {
  state = { ...state, [field]: !state[field] };
  emit();
  persist();
}

export function toggleTwoFactorAuth() {
  state = { ...state, twoFactorEnabled: !state.twoFactorEnabled };
  emit();
  persist();
}

export function setDefaultPaymentMethod(id: string) {
  state = {
    ...state,
    paymentMethods: state.paymentMethods.map((pm) => ({
      ...pm,
      isDefault: pm.id === id,
    })),
  };
  emit();
  persist();
}

export function addPaymentMethod(brand: string, last4: string, expiry: string) {
  const id = `pm-${Date.now()}`;
  state = {
    ...state,
    paymentMethods: [
      ...state.paymentMethods.map((pm) => ({ ...pm, isDefault: false })),
      { id, brand, last4: last4.slice(-4), expiry, isDefault: true },
    ],
  };
  emit();
  persist();
}

export function removePaymentMethod(id: string) {
  const remaining = state.paymentMethods.filter((pm) => pm.id !== id);
  if (remaining.length > 0 && !remaining.some((pm) => pm.isDefault)) {
    remaining[0] = { ...remaining[0], isDefault: true };
  }
  state = { ...state, paymentMethods: remaining };
  emit();
  persist();
}

export function resetAccountState() {
  state = DEFAULT_ACCOUNT;
  emit();
  AsyncStorage.removeItem(ACCOUNT_KEY).catch(() => {});
}

export const useAccountState = (): AccountState =>
  useSyncExternalStore(subscribe, () => state, () => state);
