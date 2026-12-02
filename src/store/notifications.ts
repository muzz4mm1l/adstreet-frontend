import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type NotificationCategory = 'messages' | 'ads' | 'events' | 'wallet' | 'creative';
export type NotificationFilter = 'all' | 'messages' | 'ads' | 'events' | 'wallet';

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  tagLabel: string;
  leadBold?: string;
  body: string;
  highlightMid?: string;
  tail?: string;
  timeLabel: string;
  read: boolean;
  target?: 'chat' | 'adbazaar' | 'adleaks' | 'payments';
}

export interface NotificationPreferences {
  messages: boolean;
  adUpdates: boolean;
  eventReminders: boolean;
  walletActivity: boolean;
  marketing: boolean;
}

const NOTIF_KEY = 'adstreet.notifications.v1';
const PREFS_KEY = 'adstreet.notificationPrefs.v1';

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    category: 'ads',
    tagLabel: 'Ads',
    leadBold: 'New ad alert:',
    body: ' Check out the latest campaign posted by Tech Innovations!',
    timeLabel: 'Now',
    read: false,
    target: 'adbazaar',
  },
  {
    id: 'notif-2',
    category: 'messages',
    tagLabel: 'Message',
    body: "You've received a new ",
    highlightMid: 'message',
    tail: ' from Sara Malik.',
    timeLabel: 'Now',
    read: false,
    target: 'chat',
  },
  {
    id: 'notif-3',
    category: 'events',
    tagLabel: 'Events',
    leadBold: 'Upcoming event:',
    body: ' Join us for the Networking Gala this Friday!',
    timeLabel: '18m ago',
    read: false,
    target: 'adleaks',
  },
  {
    id: 'notif-4',
    category: 'wallet',
    tagLabel: 'Wallet',
    body: 'Heads up! Your wallet ',
    highlightMid: 'balance',
    tail: ' is low. Consider adding more AdCoin.',
    timeLabel: '1h ago',
    read: false,
    target: 'payments',
  },
  {
    id: 'notif-5',
    category: 'ads',
    tagLabel: 'Ads',
    leadBold: 'New ad opportunity:',
    body: ' Marketing Strategist brief available in Karachi.',
    timeLabel: '3h ago',
    read: false,
    target: 'adbazaar',
  },
  {
    id: 'notif-6',
    category: 'messages',
    tagLabel: 'Message',
    body: "You've got a ",
    highlightMid: 'message',
    tail: ' from Bilal Ahmed.',
    timeLabel: '5h ago',
    read: false,
    target: 'chat',
  },
  {
    id: 'notif-7',
    category: 'events',
    tagLabel: 'Events',
    body: "Don't miss out! ",
    highlightMid: 'The Annual Creative Conference',
    tail: ' is just around the corner.',
    timeLabel: 'Yesterday',
    read: true,
    target: 'adleaks',
  },
  {
    id: 'notif-8',
    category: 'creative',
    tagLabel: 'Creative',
    body: 'Alert: Your AdCoin balance is running low. Top it up soon to boost your ad.',
    timeLabel: 'Yesterday',
    read: true,
    target: 'payments',
  },
];

const DEFAULT_PREFS: NotificationPreferences = {
  messages: true,
  adUpdates: true,
  eventReminders: true,
  walletActivity: true,
  marketing: false,
};

let notifications: NotificationItem[] = INITIAL_NOTIFICATIONS;
let unreadCount = INITIAL_NOTIFICATIONS.filter((n) => !n.read).length;
let prefs: NotificationPreferences = DEFAULT_PREFS;

const listeners = new Set<() => void>();
const emit = () => {
  unreadCount = notifications.filter((n) => !n.read).length;
  listeners.forEach((l) => l());
};
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

// Hydrate from AsyncStorage
Promise.all([AsyncStorage.getItem(NOTIF_KEY), AsyncStorage.getItem(PREFS_KEY)])
  .then(([savedNotifs, savedPrefs]) => {
    let changed = false;
    if (savedNotifs) {
      const parsed = JSON.parse(savedNotifs) as NotificationItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        notifications = parsed;
        changed = true;
      }
    }
    if (savedPrefs) {
      prefs = { ...DEFAULT_PREFS, ...JSON.parse(savedPrefs) };
      changed = true;
    }
    if (changed) emit();
  })
  .catch(() => {});

function persistNotifications() {
  AsyncStorage.setItem(NOTIF_KEY, JSON.stringify(notifications)).catch(() => {});
}

export function markNotificationRead(id: string) {
  let changed = false;
  notifications = notifications.map((n) => {
    if (n.id === id && !n.read) {
      changed = true;
      return { ...n, read: true };
    }
    return n;
  });
  if (changed) {
    emit();
    persistNotifications();
  }
}

export function markAllNotificationsRead() {
  if (unreadCount === 0) return;
  notifications = notifications.map((n) => ({ ...n, read: true }));
  emit();
  persistNotifications();
}

export function toggleNotificationPreference(key: keyof NotificationPreferences) {
  prefs = { ...prefs, [key]: !prefs[key] };
  emit();
  AsyncStorage.setItem(PREFS_KEY, JSON.stringify(prefs)).catch(() => {});
}

export function refreshNotificationsFeed() {
  // Subtle refresh hook: keeps existing state intact while letting UI trigger RefreshControl feedback.
  emit();
}

export const useNotifications = (): NotificationItem[] =>
  useSyncExternalStore(subscribe, () => notifications, () => notifications);

export const useUnreadNotificationsCount = (): number =>
  useSyncExternalStore(subscribe, () => unreadCount, () => unreadCount);

export const useNotificationPreferences = (): NotificationPreferences =>
  useSyncExternalStore(subscribe, () => prefs, () => prefs);
