import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { updateAccountProfile } from '@/store/account';

export interface WalletTransaction {
  id: string;
  kind: 'credit' | 'debit';
  title: string;
  timestampLabel: string;
  amountLabel: string;
}

export interface AdCoinPack {
  id: string;
  coins: number;
  bonusPoints: number;
  priceLabel: string;
  badge?: string;
}

export const WALLET_PALETTE = {
  lightTopWash: '#FADADD',
  lightCanvas: '#F9F2F2',
  darkTopWash: '#2A181B',
  accentRed: '#EC2029',
  progressTrack: '#F5E8E9',
} as const;

export const ADCOIN_PACKS: AdCoinPack[] = [
  {
    id: 'pk-25',
    coins: 25,
    bonusPoints: 15,
    priceLabel: 'PKR 1,500',
  },
  {
    id: 'pk-50',
    coins: 50,
    bonusPoints: 30,
    priceLabel: 'PKR 2,800',
    badge: 'Popular',
  },
  {
    id: 'pk-120',
    coins: 120,
    bonusPoints: 75,
    priceLabel: 'PKR 6,000',
    badge: 'Best Value',
  },
];

const INITIAL_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'tx-1',
    kind: 'credit',
    title: 'Purchased AdCoins',
    timestampLabel: 'Sep 17, 2026, 10:15 AM',
    amountLabel: '+50',
  },
  {
    id: 'tx-2',
    kind: 'debit',
    title: 'AdPoints Spend',
    timestampLabel: 'Sep 15, 2026, 10:15 AM',
    amountLabel: '-50',
  },
  {
    id: 'tx-3',
    kind: 'credit',
    title: 'Purchased AdCoins',
    timestampLabel: 'Sep 12, 2026, 04:20 PM',
    amountLabel: '+50',
  },
  {
    id: 'tx-4',
    kind: 'debit',
    title: 'AdPoints Spend',
    timestampLabel: 'Sep 09, 2026, 02:45 PM',
    amountLabel: '-50',
  },
  {
    id: 'tx-5',
    kind: 'credit',
    title: 'Purchased AdCoins',
    timestampLabel: 'Sep 04, 2026, 11:00 AM',
    amountLabel: '+50',
  },
];

export interface WalletStoreState {
  adCoins: number;
  adPoints: number;
  level: number;
  levelXp: number;
  levelTarget: number;
  transactions: WalletTransaction[];
  hydrated: boolean;
}

const STORAGE_KEY = 'adstreet.wallet.store.v1';

let state: WalletStoreState = {
  adCoins: 16,
  adPoints: 224,
  level: 1,
  levelXp: 35,
  levelTarget: 100,
  transactions: INITIAL_TRANSACTIONS,
  hydrated: false,
};

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

async function persist() {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        adCoins: state.adCoins,
        adPoints: state.adPoints,
        level: state.level,
        levelXp: state.levelXp,
        transactions: state.transactions,
      }),
    );
  } catch {
    // Ignore quota errors
  }
}

async function hydrateOnce() {
  if (state.hydrated) return;
  state = { ...state, hydrated: true };
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      updateAccountProfile({ adCoins: state.adCoins });
      return;
    }
    const parsed = JSON.parse(raw) as Partial<WalletStoreState>;
    state = {
      ...state,
      adCoins: typeof parsed.adCoins === 'number' ? parsed.adCoins : state.adCoins,
      adPoints: typeof parsed.adPoints === 'number' ? parsed.adPoints : state.adPoints,
      level: typeof parsed.level === 'number' ? parsed.level : state.level,
      levelXp: typeof parsed.levelXp === 'number' ? parsed.levelXp : state.levelXp,
      transactions:
        Array.isArray(parsed.transactions) && parsed.transactions.length > 0
          ? parsed.transactions
          : state.transactions,
    };
    updateAccountProfile({ adCoins: state.adCoins });
    notify();
  } catch {
    // Ignore read error
  }
}

export function purchaseAdCoinPack(pack: AdCoinPack) {
  let nextLevel = state.level;
  let nextXp = state.levelXp + pack.bonusPoints;
  while (nextXp >= state.levelTarget) {
    nextXp -= state.levelTarget;
    nextLevel += 1;
  }

  const nextCoins = state.adCoins + pack.coins;
  const tx: WalletTransaction = {
    id: `tx-${Date.now()}`,
    kind: 'credit',
    title: 'Purchased AdCoins',
    timestampLabel: 'Just now',
    amountLabel: `+${pack.coins}`,
  };

  state = {
    ...state,
    adCoins: nextCoins,
    adPoints: state.adPoints + pack.bonusPoints,
    level: nextLevel,
    levelXp: nextXp,
    transactions: [tx, ...state.transactions],
  };

  updateAccountProfile({ adCoins: nextCoins });
  notify();
  persist();
}

export function redeemAdPointsForCoins(pointsCost: number, coinsEarned: number): boolean {
  if (state.adPoints < pointsCost) return false;
  const nextCoins = state.adCoins + coinsEarned;
  const tx: WalletTransaction = {
    id: `tx-${Date.now()}`,
    kind: 'debit',
    title: 'AdPoints Spend',
    timestampLabel: 'Just now',
    amountLabel: `-${pointsCost}`,
  };
  state = {
    ...state,
    adCoins: nextCoins,
    adPoints: state.adPoints - pointsCost,
    transactions: [tx, ...state.transactions],
  };
  updateAccountProfile({ adCoins: nextCoins });
  notify();
  persist();
  return true;
}

export function useWalletStore(): WalletStoreState {
  const [snapshot, setSnapshot] = useState<WalletStoreState>(state);

  useEffect(() => {
    const listener = () => setSnapshot({ ...state });
    listeners.add(listener);
    hydrateOnce();
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return snapshot;
}
