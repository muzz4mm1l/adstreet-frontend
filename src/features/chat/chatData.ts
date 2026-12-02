import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ChatReplyRef {
  senderName: string;
  snippet: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'other';
  senderName: string;
  text: string;
  timestampLabel: string;
  replyTo?: ChatReplyRef;
}

export interface ChatConversation {
  id: string;
  title: string;
  isGroup: boolean;
  members: string[];
  lastMessagePreview: string;
  timeLabel: string;
  unread: boolean;
  activeNow: boolean;
  customAvatarUri?: string;
  messages: ChatMessage[];
}

export const CHAT_PALETTE = {
  lightCanvas: '#F9F2F2',
  incomingBubbleLight: '#EFE1E1',
  incomingQuoteLight: '#EBD0D0',
  incomingBubbleDark: '#262329',
  incomingQuoteDark: '#352F39',
  accentRed: '#EC2029',
  onlineGreen: '#22C55E',
} as const;

export const AVAILABLE_CHAT_CONTACTS = [
  'Imran Sidat',
  'Zain Ali',
  'Aisha Noor',
  'Ali Raza',
  'Sara Khan',
  'Bilal Ahmed',
  'Nadia Rahman',
] as const;

const INITIAL_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'ch-zain',
    title: 'Zain Malik',
    isGroup: false,
    members: ['Zain Malik'],
    lastMessagePreview:
      "That's awesome, Imran. Do you think we should highlight a specific deal first?",
    timeLabel: 'Now',
    unread: true,
    activeNow: true,
    messages: [
      {
        id: 'm-1',
        sender: 'me',
        senderName: 'Imran Sidat',
        text: 'Hi, Zain!',
        timestampLabel: '10:12 AM',
      },
      {
        id: 'm-2',
        sender: 'me',
        senderName: 'Imran Sidat',
        text: "Check out our latest offers, Zain! You won't want to miss these amazing deals!",
        timestampLabel: '10:13 AM',
      },
      {
        id: 'm-3',
        sender: 'other',
        senderName: 'Zain Malik',
        text: 'Hi, How are you?',
        timestampLabel: '10:14 AM',
        replyTo: {
          senderName: 'Imran Sidat',
          snippet: 'Hi, Zain!',
        },
      },
      {
        id: 'm-4',
        sender: 'other',
        senderName: 'Zain Malik',
        text: "Absolutely, Imran! Our new promotions are truly exciting and packed with value. Be sure to explore these fantastic deals before they're gone!",
        timestampLabel: '10:15 AM',
      },
      {
        id: 'm-5',
        sender: 'me',
        senderName: 'Imran Sidat',
        text: "Absolutely! We've curated some of our best packages yet, giving everyone a chance to upgrade without breaking the bank.",
        timestampLabel: '10:16 AM',
      },
      {
        id: 'm-6',
        sender: 'other',
        senderName: 'Zain Malik',
        text: "That's awesome, Imran. Do you think we should highlight a specific deal first to grab their attention right away? Perfect choice. I'll get the marketing copy updated and make sure it's front and center on the landing page today.",
        timestampLabel: '10:18 AM',
      },
    ],
  },
  {
    id: 'ch-aisha',
    title: 'Aisha Noor',
    isGroup: false,
    members: ['Aisha Noor'],
    lastMessagePreview: 'Discover tailored creative briefs for the Q4 launch.',
    timeLabel: '5min',
    unread: false,
    activeNow: true,
    messages: [
      {
        id: 'm-a1',
        sender: 'other',
        senderName: 'Aisha Noor',
        text: 'Shared the creative deck for your review. Let me know what you think of slide 4.',
        timestampLabel: '10:05 AM',
      },
    ],
  },
  {
    id: 'ch-ali',
    title: 'Ali Raza',
    isGroup: false,
    members: ['Ali Raza'],
    lastMessagePreview: 'Limited-slot booking open for the Friday media shoot.',
    timeLabel: '40min',
    unread: false,
    activeNow: false,
    messages: [
      {
        id: 'm-al1',
        sender: 'other',
        senderName: 'Ali Raza',
        text: 'Studio equipment call sheet is finalized for 2:00 PM Friday.',
        timestampLabel: '9:30 AM',
      },
    ],
  },
  {
    id: 'ch-sara',
    title: 'Sara Khan',
    isGroup: false,
    members: ['Sara Khan'],
    lastMessagePreview: 'Explore our new campaign visuals for the retail rollout.',
    timeLabel: '1hr',
    unread: true,
    activeNow: true,
    messages: [
      {
        id: 'm-s1',
        sender: 'other',
        senderName: 'Sara Khan',
        text: 'Uploaded the updated print and Reels aspect variations.',
        timestampLabel: '9:10 AM',
      },
    ],
  },
  {
    id: 'ch-bilal',
    title: 'Bilal Ahmed',
    isGroup: false,
    members: ['Bilal Ahmed'],
    lastMessagePreview: 'Sent over the keynote sponsorship tiers for AdSummit.',
    timeLabel: '6hr',
    unread: false,
    activeNow: false,
    messages: [
      {
        id: 'm-b1',
        sender: 'other',
        senderName: 'Bilal Ahmed',
        text: 'Looking forward to collaborating on the panel schedule this week.',
        timestampLabel: 'Yesterday',
      },
    ],
  },
  {
    id: 'ch-nadia',
    title: 'Nadia Rahman',
    isGroup: false,
    members: ['Nadia Rahman'],
    lastMessagePreview: 'Confirming our strategy sync ahead of tomorrow’s pitch.',
    timeLabel: 'Yesterday',
    unread: true,
    activeNow: true,
    messages: [
      {
        id: 'm-n1',
        sender: 'other',
        senderName: 'Nadia Rahman',
        text: 'Can we align on pricing tiers before tomorrow morning?',
        timestampLabel: 'Yesterday',
      },
    ],
  },
  {
    id: 'ch-aaliyah',
    title: 'Aaliyah Khan',
    isGroup: false,
    members: ['Aaliyah Khan'],
    lastMessagePreview: 'Appreciated the walkthrough on the brand guidelines.',
    timeLabel: '3d',
    unread: false,
    activeNow: false,
    messages: [
      {
        id: 'm-aa1',
        sender: 'other',
        senderName: 'Aaliyah Khan',
        text: 'Thanks for sharing the typography tokens with the product team.',
        timestampLabel: '3d ago',
      },
    ],
  },
  {
    id: 'ch-ahmed',
    title: 'Ahmed Raza',
    isGroup: false,
    members: ['Ahmed Raza'],
    lastMessagePreview: 'Final milestone approved and invoice settled cleanly.',
    timeLabel: '4d',
    unread: false,
    activeNow: false,
    messages: [
      {
        id: 'm-ah1',
        sender: 'other',
        senderName: 'Ahmed Raza',
        text: 'Everything looks crisp on mobile and desktop viewports.',
        timestampLabel: '4d ago',
      },
    ],
  },
];

interface ChatStoreState {
  conversations: ChatConversation[];
  hydrated: boolean;
}

const STORAGE_KEY = 'adstreet.chat.store.v1';

let state: ChatStoreState = {
  conversations: INITIAL_CONVERSATIONS,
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
      JSON.stringify({ conversations: state.conversations }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

async function hydrateOnce() {
  if (state.hydrated) return;
  state = { ...state, hydrated: true };
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<ChatStoreState>;
    if (Array.isArray(parsed.conversations) && parsed.conversations.length > 0) {
      state = { ...state, conversations: parsed.conversations };
      notify();
    }
  } catch {
    // Ignore read errors
  }
}

export function markConversationRead(conversationId: string) {
  let changed = false;
  state = {
    ...state,
    conversations: state.conversations.map((c) => {
      if (c.id === conversationId && c.unread) {
        changed = true;
        return { ...c, unread: false };
      }
      return c;
    }),
  };
  if (changed) {
    notify();
    persist();
  }
}

export function sendChatMessage(
  conversationId: string,
  senderName: string,
  text: string,
  replyTo?: ChatReplyRef,
) {
  const clean = text.trim();
  if (!clean) return;
  const msg: ChatMessage = {
    id: `m-${Date.now()}`,
    sender: 'me',
    senderName: senderName.trim() || 'Imran Sidat',
    text: clean,
    timestampLabel: 'Just now',
    replyTo,
  };
  state = {
    ...state,
    conversations: state.conversations.map((c) =>
      c.id === conversationId
        ? {
            ...c,
            unread: false,
            lastMessagePreview: clean,
            timeLabel: 'Now',
            messages: [...c.messages, msg],
          }
        : c,
    ),
  };
  notify();
  persist();
}

export function appendIncomingChatReply(conversationId: string, text: string) {
  const target = state.conversations.find((c) => c.id === conversationId);
  if (!target) return;
  const senderName = target.isGroup
    ? (target.members[0] ?? 'Team Member')
    : target.title;
  const msg: ChatMessage = {
    id: `m-in-${Date.now()}`,
    sender: 'other',
    senderName,
    text,
    timestampLabel: 'Now',
  };
  state = {
    ...state,
    conversations: state.conversations.map((c) =>
      c.id === conversationId
        ? {
            ...c,
            lastMessagePreview: text,
            timeLabel: 'Now',
            messages: [...c.messages, msg],
          }
        : c,
    ),
  };
  notify();
  persist();
}

export function createGroupConversation(input: {
  groupName: string;
  members: string[];
  customAvatarUri?: string;
}): ChatConversation {
  const title = input.groupName.trim();
  const created: ChatConversation = {
    id: `grp-${Date.now()}`,
    title,
    isGroup: true,
    members: input.members,
    lastMessagePreview: `Group created with ${input.members.join(', ')}`,
    timeLabel: 'Now',
    unread: false,
    activeNow: true,
    customAvatarUri: input.customAvatarUri,
    messages: [
      {
        id: `m-grp-${Date.now()}`,
        sender: 'me',
        senderName: 'Imran Sidat',
        text: `Welcome to ${title}! Let's coordinate campaign deliverables here.`,
        timestampLabel: 'Now',
      },
    ],
  };
  state = {
    ...state,
    conversations: [created, ...state.conversations],
  };
  notify();
  persist();
  return created;
}

export function useChatStore(): ChatStoreState {
  const [snapshot, setSnapshot] = useState<ChatStoreState>(state);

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
