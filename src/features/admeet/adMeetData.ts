import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AdMeetCategoryId = 'dragon' | 'advision' | 'adstreet' | 'design';

export interface AdMeetCategoryChip {
  id: AdMeetCategoryId;
  label: string;
}

export interface AdMeetSpeaker {
  id: string;
  name: string;
  role: string;
  hasPhoto?: boolean;
  monogram: string;
  monogramColors: readonly [string, string];
}

export interface AdMeetAgendaItem {
  id: string;
  title: string;
  speaker: string;
  time: string;
}

export interface AdMeetTicketTier {
  id: string;
  name: string;
  pricePkr: number;
  priceLabel: string;
}

export interface AdMeetEvent {
  id: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  city: string;
  categoryId: AdMeetCategoryId;
  formatTag: string;
  basePricePkr: number;
  priceLabel: string;
  description: string;
  coverVariant: 'hero' | 'listing1' | 'listing2' | 'listing3' | 'listing4';
  customCoverUri?: string;
  isFeatured?: boolean;
  isLiveNow?: boolean;
  viewerCount: number;
  hostName: string;
  hostRole: string;
  organizerName: string;
  organizerQuote: string;
  audienceTitle: string;
  audienceAgePill: string;
  sponsors: string[];
  gurus: AdMeetSpeaker[];
  agenda: AdMeetAgendaItem[];
  tiers: AdMeetTicketTier[];
}

export interface AdMeetTicketPass {
  id: string;
  eventId: string;
  eventTitle: string;
  dateLabel: string;
  tierName: string;
  priceLabel: string;
  formatTag: string;
  city: string;
  coverVariant: AdMeetEvent['coverVariant'];
  status: 'upcoming' | 'past';
  paymentMethod: 'adcoins' | 'card' | 'bank';
  reminderEnabled?: boolean;
}

export const ADMEET_PALETTE = {
  lightTopWash: '#D6EAF8',
  lightCanvas: '#F9F2F2',
  darkTopWash: '#122230',
  accentRed: '#EC2029',
  skyText: '#0EA5E9',
  skyBg: 'rgba(14, 165, 233, 0.12)',
  amberText: '#EA580C',
  amberBg: 'rgba(249, 115, 22, 0.12)',
  emeraldGreen: '#10B981',
} as const;

export const ADMEET_CATEGORY_CHIPS: AdMeetCategoryChip[] = [
  { id: 'dragon', label: 'Dragon Event' },
  { id: 'advision', label: 'Advision Event' },
  { id: 'adstreet', label: 'AdStreet Event' },
  { id: 'design', label: 'Design Event' },
];

export const AVAILABLE_SPEAKERS: AdMeetSpeaker[] = [
  {
    id: 'sp-imran',
    name: 'Imran Sidat',
    role: 'Founder, Sidat',
    hasPhoto: true,
    monogram: 'IS',
    monogramColors: ['#0EA5E9', '#38BDF8'],
  },
  {
    id: 'sp-nadia',
    name: 'Nadia Hussain',
    role: 'Creative Consultant',
    hasPhoto: false,
    monogram: 'AR',
    monogramColors: ['#D44248', '#E57377'],
  },
  {
    id: 'sp-zain',
    name: 'Zain Ali',
    role: 'Growth Lead',
    hasPhoto: true,
    monogram: 'ZA',
    monogramColors: ['#0F766E', '#34D399'],
  },
  {
    id: 'sp-amin',
    name: 'Amin Rammal',
    role: 'CEO, Synergy',
    hasPhoto: false,
    monogram: 'AR',
    monogramColors: ['#F59E0B', '#FBBF24'],
  },
];

const INITIAL_EVENTS: AdMeetEvent[] = [
  {
    id: 'ev-adsummit-2025',
    title: 'AdSummit Pakistan 2025',
    dateLabel: 'Aug 30',
    timeLabel: '17:00',
    city: 'Karachi',
    categoryId: 'dragon',
    formatTag: 'Conference',
    basePricePkr: 3000,
    priceLabel: 'PKR 3,000',
    description:
      'Flagship marketing and creative leadership summit bringing agencies, brand directors, and AI builders together in Karachi.',
    coverVariant: 'hero',
    isFeatured: true,
    isLiveNow: true,
    viewerCount: 121,
    hostName: 'Imran Sidat',
    hostRole: 'Founder, Sidat Technologies & Digital',
    organizerName: 'Ajmad Ahmed',
    organizerQuote:
      'Discover live case studies, practical media frameworks, and meet peers shaping campaigns across Pakistan.',
    audienceTitle: 'Brand Leaders & Agencies',
    audienceAgePill: '13+',
    sponsors: ['Sidat Digital', 'BrandWave', 'Apex Media'],
    gurus: [AVAILABLE_SPEAKERS[0], AVAILABLE_SPEAKERS[1]],
    agenda: [
      { id: 'ag-1', title: 'Red Carpet', speaker: 'Imran Sidat', time: '17:00' },
      { id: 'ag-2', title: 'About Session', speaker: 'Nadia Hussain', time: '17:20' },
      { id: 'ag-3', title: 'Key Features', speaker: 'Imran Sidat', time: '17:45' },
    ],
    tiers: [
      { id: 't-eb', name: 'Early Bird', pricePkr: 1200, priceLabel: 'PKR 1,200' },
      { id: 't-std', name: 'Standard', pricePkr: 1800, priceLabel: 'PKR 1,800' },
      { id: 't-grp', name: 'Group', pricePkr: 2500, priceLabel: 'PKR 2,500' },
      { id: 't-stu', name: 'Student', pricePkr: 1000, priceLabel: 'PKR 1,000' },
    ],
  },
  {
    id: 'ev-creative-leaders',
    title: 'Creative Leaders Summit',
    dateLabel: 'Sep 20',
    timeLabel: '18:30',
    city: 'Islamabad',
    categoryId: 'design',
    formatTag: 'Conference',
    basePricePkr: 3000,
    priceLabel: 'PKR 3,000',
    description:
      'Interactive portfolio critiques, motion direction workshops, and design systems roundtables with studio directors.',
    coverVariant: 'hero',
    isFeatured: false,
    isLiveNow: true,
    viewerCount: 84,
    hostName: 'Nadia Hussain',
    hostRole: 'Principal Creative Consultant',
    organizerName: 'Sara Mansoor',
    organizerQuote:
      'Built for art directors and founders scaling cohesive brand worlds across digital and print.',
    audienceTitle: 'Designers & Art Directors',
    audienceAgePill: '16+',
    sponsors: ['Studio Craft', 'TypeFoundry', 'AdStreet'],
    gurus: [AVAILABLE_SPEAKERS[1], AVAILABLE_SPEAKERS[3]],
    agenda: [
      { id: 'ag-c1', title: 'Design Systems Keynote', speaker: 'Nadia Hussain', time: '18:30' },
      { id: 'ag-c2', title: 'Brand Recall Panel', speaker: 'Amin Rammal', time: '19:15' },
    ],
    tiers: [
      { id: 't-c1', name: 'Early Bird', pricePkr: 1500, priceLabel: 'PKR 1,500' },
      { id: 't-c2', name: 'Standard', pricePkr: 3000, priceLabel: 'PKR 3,000' },
    ],
  },
  {
    id: 'ev-advision-ai',
    title: 'AdVision AI Media Forum',
    dateLabel: 'Oct 04',
    timeLabel: '16:00',
    city: 'Lahore',
    categoryId: 'advision',
    formatTag: 'Workshop',
    basePricePkr: 2200,
    priceLabel: 'PKR 2,200',
    description:
      'Hands-on session covering creative testing workflows, generative storyboarding, and attribution benchmarks.',
    coverVariant: 'listing2',
    isFeatured: false,
    isLiveNow: false,
    viewerCount: 64,
    hostName: 'Amin Rammal',
    hostRole: 'CEO, Synergy Group',
    organizerName: 'Zain Ali',
    organizerQuote:
      'Leave with ready-to-deploy production templates and media spend guardrails.',
    audienceTitle: 'Performance Marketers',
    audienceAgePill: '18+',
    sponsors: ['Synergy', 'DataPulse'],
    gurus: [AVAILABLE_SPEAKERS[3], AVAILABLE_SPEAKERS[2]],
    agenda: [
      { id: 'ag-v1', title: 'AI Creative Pipelines', speaker: 'Zain Ali', time: '16:00' },
    ],
    tiers: [
      { id: 't-v1', name: 'Early Bird', pricePkr: 1800, priceLabel: 'PKR 1,800' },
      { id: 't-v2', name: 'Standard', pricePkr: 2200, priceLabel: 'PKR 2,200' },
    ],
  },
  {
    id: 'ev-adstreet-mixer',
    title: 'AdStreet Creators Mixer',
    dateLabel: 'Oct 12',
    timeLabel: '19:00',
    city: 'Karachi',
    categoryId: 'adstreet',
    formatTag: 'Meetup',
    basePricePkr: 1500,
    priceLabel: 'PKR 1,500',
    description:
      'Evening networking salon connecting independent filmmakers, strategists, copywriters, and brand leads.',
    coverVariant: 'listing3',
    isFeatured: false,
    isLiveNow: true,
    viewerCount: 95,
    hostName: 'Imran Sidat',
    hostRole: 'Founder, Sidat Technologies & Digital',
    organizerName: 'Imran Sidat',
    organizerQuote:
      'Open-mic pitches, reel reviews, and informal introductions over coffee.',
    audienceTitle: 'Freelancers & Producers',
    audienceAgePill: '18+',
    sponsors: ['AdStreet', 'Karachi Film Lab'],
    gurus: [AVAILABLE_SPEAKERS[0], AVAILABLE_SPEAKERS[2]],
    agenda: [
      { id: 'ag-m1', title: 'Community Lightning Talks', speaker: 'Imran Sidat', time: '19:00' },
    ],
    tiers: [
      { id: 't-m1', name: 'General Pass', pricePkr: 1500, priceLabel: 'PKR 1,500' },
    ],
  },
];

const INITIAL_TICKETS: AdMeetTicketPass[] = [
  {
    id: 'tk-1',
    eventId: 'ev-adsummit-2025',
    eventTitle: 'AdSummit Pakistan 2025',
    dateLabel: 'Aug 30',
    tierName: 'Early Bird',
    priceLabel: 'PKR 1,200',
    formatTag: 'Conference',
    city: 'Karachi',
    coverVariant: 'hero',
    status: 'upcoming',
    paymentMethod: 'card',
    reminderEnabled: true,
  },
  {
    id: 'tk-2',
    eventId: 'ev-creative-leaders',
    eventTitle: 'Creative Leaders Summit',
    dateLabel: 'Sep 20',
    tierName: 'Standard',
    priceLabel: 'PKR 3,000',
    formatTag: 'Conference',
    city: 'Islamabad',
    coverVariant: 'listing1',
    status: 'upcoming',
    paymentMethod: 'adcoins',
    reminderEnabled: false,
  },
  {
    id: 'tk-3',
    eventId: 'ev-adstreet-mixer',
    eventTitle: 'AdStreet Spring Salon',
    dateLabel: 'Jun 14',
    tierName: 'General Pass',
    priceLabel: 'PKR 1,500',
    formatTag: 'Meetup',
    city: 'Karachi',
    coverVariant: 'listing3',
    status: 'past',
    paymentMethod: 'card',
    reminderEnabled: false,
  },
];

interface AdMeetStoreState {
  events: AdMeetEvent[];
  tickets: AdMeetTicketPass[];
  remindersByEventId: Record<string, boolean>;
  hydrated: boolean;
}

const STORAGE_KEY = 'adstreet.admeet.store.v1';

let state: AdMeetStoreState = {
  events: INITIAL_EVENTS,
  tickets: INITIAL_TICKETS,
  remindersByEventId: { 'ev-adsummit-2025': true },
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
        events: state.events,
        tickets: state.tickets,
        remindersByEventId: state.remindersByEventId,
      }),
    );
  } catch {
    // Ignore storage write errors
  }
}

async function hydrateOnce() {
  if (state.hydrated) return;
  state = { ...state, hydrated: true };
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<AdMeetStoreState>;
    if (Array.isArray(parsed.events) && parsed.events.length > 0) {
      state = { ...state, events: parsed.events };
    }
    if (Array.isArray(parsed.tickets) && parsed.tickets.length > 0) {
      state = { ...state, tickets: parsed.tickets };
    }
    if (parsed.remindersByEventId) {
      state = { ...state, remindersByEventId: parsed.remindersByEventId };
    }
    notify();
  } catch {
    // Ignore read error
  }
}

export function purchaseEventTicket(input: {
  event: AdMeetEvent;
  tier: AdMeetTicketTier;
  paymentMethod: 'adcoins' | 'card' | 'bank';
}): AdMeetTicketPass {
  const pass: AdMeetTicketPass = {
    id: `tk-${Date.now()}`,
    eventId: input.event.id,
    eventTitle: input.event.title,
    dateLabel: input.event.dateLabel,
    tierName: input.tier.name,
    priceLabel: input.tier.priceLabel,
    formatTag: input.event.formatTag,
    city: input.event.city,
    coverVariant: input.event.coverVariant,
    status: 'upcoming',
    paymentMethod: input.paymentMethod,
    reminderEnabled: true,
  };
  state = {
    ...state,
    tickets: [pass, ...state.tickets],
  };
  notify();
  persist();
  return pass;
}

export function publishNewEvent(input: {
  title: string;
  dateLabel: string;
  venue: string;
  description: string;
  slabName: string;
  pricePkr: number;
  sponsorTier: string;
  speakers: AdMeetSpeaker[];
  customCoverUri?: string;
}): AdMeetEvent {
  const cleanPrice = Math.max(0, input.pricePkr || 3000);
  const created: AdMeetEvent = {
    id: `ev-${Date.now()}`,
    title: input.title.trim(),
    dateLabel: input.dateLabel.trim() || 'Oct 28',
    timeLabel: '18:00',
    city: input.venue.trim() || 'Karachi',
    categoryId: 'adstreet',
    formatTag: 'Conference',
    basePricePkr: cleanPrice,
    priceLabel: cleanPrice === 0 ? 'Free' : `PKR ${cleanPrice.toLocaleString()}`,
    description: input.description.trim(),
    coverVariant: 'hero',
    customCoverUri: input.customCoverUri,
    isFeatured: true,
    isLiveNow: true,
    viewerCount: 1,
    hostName: input.speakers[0]?.name ?? 'Imran Sidat',
    hostRole: input.speakers[0]?.role ?? 'Founder, Sidat',
    organizerName: input.speakers[0]?.name ?? 'Imran Sidat',
    organizerQuote: input.description.trim(),
    audienceTitle: 'Marketers, Creators & Founders',
    audienceAgePill: '13+',
    sponsors: input.sponsorTier.trim() ? [input.sponsorTier.trim(), 'AdStreet'] : ['AdStreet'],
    gurus: input.speakers.length > 0 ? input.speakers : [AVAILABLE_SPEAKERS[0]],
    agenda: [
      {
        id: `ag-${Date.now()}`,
        title: 'Opening Keynote',
        speaker: input.speakers[0]?.name ?? 'Imran Sidat',
        time: '18:00',
      },
    ],
    tiers: [
      {
        id: `t-${Date.now()}`,
        name: input.slabName.trim() || 'Standard',
        pricePkr: cleanPrice,
        priceLabel: cleanPrice === 0 ? 'Free' : `PKR ${cleanPrice.toLocaleString()}`,
      },
    ],
  };
  state = {
    ...state,
    events: [created, ...state.events],
  };
  notify();
  persist();
  return created;
}

export function createLiveRoomEvent(input: {
  title: string;
  dateLabel: string;
  tier: string;
  hosts: string[];
  customCoverUri?: string;
}): AdMeetEvent {
  const isFree = input.tier.toLowerCase().includes('free');
  const created: AdMeetEvent = {
    id: `room-${Date.now()}`,
    title: input.title.trim(),
    dateLabel: input.dateLabel.trim() || 'Live Today',
    timeLabel: 'Live',
    city: 'Live Stream',
    categoryId: 'advision',
    formatTag: input.tier || 'Live Room',
    basePricePkr: isFree ? 0 : 1200,
    priceLabel: isFree ? 'Free' : 'PKR 1,200',
    description: `Interactive audio & video session hosted by ${input.hosts.join(', ') || 'Community Hosts'}.`,
    coverVariant: 'hero',
    customCoverUri: input.customCoverUri,
    isLiveNow: true,
    viewerCount: 42,
    hostName: input.hosts[0] ?? 'Imran Sidat',
    hostRole: 'Live Session Host',
    organizerName: input.hosts[0] ?? 'Imran Sidat',
    organizerQuote: 'Join the live Q&A and creative breakdown.',
    audienceTitle: 'All AdStreet Members',
    audienceAgePill: '13+',
    sponsors: ['AdStreet Live'],
    gurus: AVAILABLE_SPEAKERS.slice(0, 2),
    agenda: [
      {
        id: `ag-r-${Date.now()}`,
        title: 'Live Discussion',
        speaker: input.hosts[0] ?? 'Imran Sidat',
        time: 'Now',
      },
    ],
    tiers: [
      {
        id: `t-r-${Date.now()}`,
        name: input.tier || 'Open Room',
        pricePkr: isFree ? 0 : 1200,
        priceLabel: isFree ? 'Free' : 'PKR 1,200',
      },
    ],
  };
  state = {
    ...state,
    events: [created, ...state.events],
  };
  notify();
  persist();
  return created;
}

export function toggleSessionReminder(eventId: string) {
  const current = !!state.remindersByEventId[eventId];
  state = {
    ...state,
    remindersByEventId: {
      ...state.remindersByEventId,
      [eventId]: !current,
    },
  };
  notify();
  persist();
  return !current;
}

export function useAdMeetStore(): AdMeetStoreState {
  const [snapshot, setSnapshot] = useState<AdMeetStoreState>(state);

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
