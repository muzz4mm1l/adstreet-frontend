import { useEffect, useRef, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { toast } from '@/lib/toast';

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

const MAX_NOTIFICATIONS = 35;

interface LiveNotifTemplate {
  prefKey: keyof NotificationPreferences;
  category: NotificationCategory;
  tagLabel: string;
  toastTitle: string;
  leadBold?: string;
  body: string;
  highlightMid?: string;
  tail?: string;
  target: NotificationItem['target'];
  toastVariant: 'info' | 'success' | 'warning' | 'action';
}

const LIVE_NOTIFICATION_POOL: LiveNotifTemplate[] = [
  {
    prefKey: 'adUpdates',
    category: 'ads',
    tagLabel: 'Ads',
    toastTitle: 'New campaign brief posted',
    leadBold: 'New ad brief:',
    body: ' Lahore Beverage Co. is hiring for a 15-second Ramadan film.',
    target: 'adbazaar',
    toastVariant: 'action',
  },
  {
    prefKey: 'messages',
    category: 'messages',
    tagLabel: 'Message',
    toastTitle: 'New message from Hira Khan',
    body: "You've received a ",
    highlightMid: 'message',
    tail: ' from Hira Khan about the storyboard draft.',
    target: 'chat',
    toastVariant: 'info',
  },
  {
    prefKey: 'adUpdates',
    category: 'ads',
    tagLabel: 'Ads',
    toastTitle: 'Proposal viewed by client',
    leadBold: 'Proposal update:',
    body: ' Apex Digital reviewed your portfolio for the Product Launch Ad.',
    target: 'adbazaar',
    toastVariant: 'success',
  },
  {
    prefKey: 'eventReminders',
    category: 'events',
    tagLabel: 'Events',
    toastTitle: 'AdMeet starts in 2 hours',
    leadBold: 'Event reminder:',
    body: ' Karachi Creative Mixer kicks off at 6:00 PM at Frere Hall.',
    target: 'adleaks',
    toastVariant: 'info',
  },
  {
    prefKey: 'walletActivity',
    category: 'wallet',
    tagLabel: 'Wallet',
    toastTitle: 'AdCoin reward credited',
    body: 'You earned ',
    highlightMid: '+5 AdCoin',
    tail: ' for completing your verified profile streak.',
    target: 'payments',
    toastVariant: 'success',
  },
  {
    prefKey: 'messages',
    category: 'messages',
    tagLabel: 'Message',
    toastTitle: 'New reply from Usman Tariq',
    body: 'Usman Tariq sent a ',
    highlightMid: 'voice note',
    tail: ' regarding the influencer media buy.',
    target: 'chat',
    toastVariant: 'info',
  },
  {
    prefKey: 'adUpdates',
    category: 'ads',
    tagLabel: 'Ads',
    toastTitle: 'Matching ad in Designing',
    leadBold: 'New ad match:',
    body: ' Social Carousel Pack needed by Crescent Foods in Karachi.',
    target: 'adbazaar',
    toastVariant: 'action',
  },
  {
    prefKey: 'eventReminders',
    category: 'events',
    tagLabel: 'Events',
    toastTitle: 'Fresh AdLeaks breakdown',
    body: 'Read the latest report on ',
    highlightMid: 'PKR Digital CPM benchmarks',
    tail: ' before pitching Q4 retainers.',
    target: 'adleaks',
    toastVariant: 'info',
  },
  {
    prefKey: 'walletActivity',
    category: 'wallet',
    tagLabel: 'Wallet',
    toastTitle: 'AdCoin balance reminder',
    body: 'Keep at least ',
    highlightMid: '10 AdCoin',
    tail: ' ready to boost your upcoming AdBazaar listing.',
    target: 'payments',
    toastVariant: 'warning',
  },
  {
    prefKey: 'messages',
    category: 'messages',
    tagLabel: 'Message',
    toastTitle: 'New message from Zainab Raza',
    body: 'Zainab Raza shared ',
    highlightMid: 'contract milestones',
    tail: ' for your review.',
    target: 'chat',
    toastVariant: 'info',
  },
  {
    prefKey: 'adUpdates',
    category: 'ads',
    tagLabel: 'Ads',
    toastTitle: 'Shortlisted for brand campaign',
    leadBold: 'Shortlisted:',
    body: ' K-Electric Sustainability Reel team saved your proposal.',
    target: 'adbazaar',
    toastVariant: 'success',
  },
  {
    prefKey: 'marketing',
    category: 'creative',
    tagLabel: 'Creative',
    toastTitle: 'AdLeaks trending discussion',
    body: 'Creatives are debating ',
    highlightMid: 'vertical video hooks',
    tail: ' in this week’s AdLeaks thread.',
    target: 'adleaks',
    toastVariant: 'info',
  },
];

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

let liveCursor = 0;

export function pushNextLiveNotification(
  onPressToast?: (item: NotificationItem) => void,
): NotificationItem | null {
  const allowed = LIVE_NOTIFICATION_POOL.filter((tpl) => {
    if (tpl.category === 'creative') return prefs.marketing || prefs.eventReminders;
    return prefs[tpl.prefKey];
  });
  if (allowed.length === 0) return null;

  const template = allowed[liveCursor % allowed.length];
  liveCursor += 1;

  const created: NotificationItem = {
    id: `notif-live-${Date.now().toString(36)}-${liveCursor}`,
    category: template.category,
    tagLabel: template.tagLabel,
    leadBold: template.leadBold,
    body: template.body,
    highlightMid: template.highlightMid,
    tail: template.tail,
    timeLabel: 'Just now',
    read: false,
    target: template.target,
  };

  notifications = [created, ...notifications].slice(0, MAX_NOTIFICATIONS);
  emit();
  persistNotifications();

  const description = `${created.leadBold ?? ''}${created.body}${created.highlightMid ?? ''}${created.tail ?? ''}`.trim();
  const payload = {
    title: template.toastTitle,
    description,
    button: onPressToast
      ? {
          title: 'View',
          onPress: () => {
            markNotificationRead(created.id);
            onPressToast(created);
          },
        }
      : undefined,
  };

  switch (template.toastVariant) {
    case 'success':
      toast.success(payload);
      break;
    case 'warning':
      toast.warning(payload);
      break;
    case 'action':
      toast.action(payload);
      break;
    default:
      toast.info(payload);
      break;
  }

  return created;
}

/**
 * Pushes a distinct AdStreet notification every `intervalMs` (default 15s; Home passes 3 min) while `enabled`
 * and app state is foregrounded, updating both the Notifications feed/badge and Sileo toast stack.
 */
export function useLiveNotifications({
  enabled,
  intervalMs = 15000,
  onPressToast,
}: {
  enabled: boolean;
  intervalMs?: number;
  onPressToast?: (item: NotificationItem) => void;
}) {
  const onPressRef = useRef(onPressToast);
  onPressRef.current = onPressToast;

  useEffect(() => {
    if (!enabled) return;

    const timer = setInterval(() => {
      if (AppState.currentState && AppState.currentState !== 'active') return;
      pushNextLiveNotification((item) => onPressRef.current?.(item));
    }, intervalMs);

    return () => clearInterval(timer);
  }, [enabled, intervalMs]);
}

export const useNotifications = (): NotificationItem[] =>
  useSyncExternalStore(subscribe, () => notifications, () => notifications);

export const useUnreadNotificationsCount = (): number =>
  useSyncExternalStore(subscribe, () => unreadCount, () => unreadCount);

export const useNotificationPreferences = (): NotificationPreferences =>
  useSyncExternalStore(subscribe, () => prefs, () => prefs);
