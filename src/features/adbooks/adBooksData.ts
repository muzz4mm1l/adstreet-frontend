import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AdBooksHubTab = 'companies' | 'gurus';

export type GuruDirectoryFilter =
  | 'All'
  | 'AdBazaar'
  | 'AdBooks'
  | 'AdLeaks'
  | 'AdMeet';

export interface AdBooksCompany {
  id: string;
  name: string;
  city: string;
  summary: string;
  aboutParagraphs: string[];
  email: string;
  phone: string;
  address: string;
  logoVariant: 'sidat' | 'monogram';
  monogram: string;
  monogramColors: readonly [string, string];
  customPhotoUri?: string;
}

export interface AdBooksAchievement {
  id: string;
  kind: 'Award' | 'Press';
  title: string;
  organization: string;
  year: string;
}

export interface AdBooksPortfolioItem {
  id: string;
  title: string;
  description: string;
  imageVariant: 'p1' | 'p2' | 'p3' | 'p4';
}

export interface AdBooksGuru {
  id: string;
  name: string;
  shortRole: string;
  fullRole: string;
  directoryTags: Exclude<GuruDirectoryFilter, 'All'>[];
  directoryBlurb: string;
  careerHistory: string;
  isFeatured?: boolean;
  isVerified?: boolean;
  hasPhoto?: boolean;
  monogram: string;
  monogramColors: readonly [string, string];
  bookingsOpen: boolean;
  sessionRateLabel: string;
  sessionRatePkr: number;
  requiredAdCoins: number;
  achievements: AdBooksAchievement[];
  portfolio: AdBooksPortfolioItem[];
}

export type AdBooksPaymentMethod = 'adcoins' | 'card' | 'bank';

export interface AdBooksBooking {
  id: string;
  guruId: string;
  occasionType: string;
  preferredDate: string;
  message: string;
  paymentMethod: AdBooksPaymentMethod;
  status: 'Requested' | 'Confirmed' | 'Cancelled';
  createdAt: string;
}

export const ADBOOKS_PALETTE = {
  lightTopWash: '#FDEBD0',
  lightCanvas: '#F9F2F2',
  darkTopWash: '#2A2012',
  accentRed: '#EC2029',
  emeraldText: '#0D9488',
  emeraldBg: 'rgba(16, 185, 129, 0.14)',
  amberText: '#EA580C',
  amberBg: 'rgba(249, 115, 22, 0.14)',
  disabledBg: '#D4D4D4',
  disabledText: '#9CA3AF',
} as const;

export type CompanyDirectoryFilter =
  | 'All'
  | 'Agencies'
  | 'Digital'
  | 'Production'
  | 'Karachi'
  | 'Lahore';

export const COMPANY_DIRECTORY_FILTERS: CompanyDirectoryFilter[] = [
  'All',
  'Agencies',
  'Digital',
  'Production',
  'Karachi',
  'Lahore',
];

export const GURU_DIRECTORY_FILTERS: GuruDirectoryFilter[] = [
  'All',
  'AdBazaar',
  'AdBooks',
  'AdLeaks',
  'AdMeet',
];

const INITIAL_COMPANIES: AdBooksCompany[] = [
  {
    id: 'co-sidat',
    name: 'Sidat Technologies & Digital',
    city: 'Karachi',
    summary:
      'Sidat is a company of reinvention. As technology changes the world, we embrace it and evolve. We help our clients do the same.',
    aboutParagraphs: [
      'Sidat is a company of reinvention. As technology changes the world, we embrace it and evolve. We help our clients do the same across brand strategy, enterprise web platforms, mobile apps, and AI-enabled customer experiences.',
      'From Karachi to regional markets across the Middle East and Europe, Sidat partners with growth-minded leadership teams to launch enduring digital products and integrated campaigns.',
    ],
    email: 'info@sidat.net',
    phone: '+92 3214 567890',
    address: 'House # 214A, Near MA Khawaja Street, SMCHS, Karachi, Pakistan',
    logoVariant: 'sidat',
    monogram: 'ST',
    monogramColors: ['#0F766E', '#34D399'],
  },
  {
    id: 'co-oliver',
    name: 'Oliver PVT LTD',
    city: 'Lahore',
    summary:
      'Embedded in-house creative studios delivering rapid performance content and brand localization.',
    aboutParagraphs: [
      'Oliver builds dedicated creative teams that work inside client organizations to accelerate campaign turnaround across social, retail, and digital video.',
      'Combining media craft with modular design ops, the studio supports national telecom, banking, and FMCG brands.',
    ],
    email: 'hello@oliverstudio.pk',
    phone: '+92 300 4128890',
    address: 'Suite 4B, Gulberg Boulevard, Lahore, Pakistan',
    logoVariant: 'monogram',
    monogram: 'BD',
    monogramColors: ['#D44248', '#E57377'],
  },
  {
    id: 'co-island',
    name: 'Island Solutions',
    city: 'Karachi',
    summary:
      'Independent brand consultancy focused on consumer research, media mix modeling, and experiential launches.',
    aboutParagraphs: [
      'Island Solutions bridges qualitative market insight with crisp packaging and out-of-home storytelling for emerging consumer brands.',
    ],
    email: 'team@islandsolutions.pk',
    phone: '+92 321 8840123',
    address: 'Plot 19-C, Bukhari Commercial, DHA Phase 6, Karachi',
    logoVariant: 'monogram',
    monogram: 'BD',
    monogramColors: ['#0EA5E9', '#67C8F5'],
  },
  {
    id: 'co-yeti',
    name: 'Yeti Agency',
    city: 'Islamabad',
    summary:
      'Full-service production house and digital campaign shop crafting narrative films and visual identities.',
    aboutParagraphs: [
      'Yeti Agency pairs documentary-grade film direction with creator-first distribution strategies for hospitality and tech startups.',
    ],
    email: 'contact@yetiagency.co',
    phone: '+92 333 5510921',
    address: 'Street 7, F-7/2 Markaz, Islamabad, Pakistan',
    logoVariant: 'monogram',
    monogram: 'BD',
    monogramColors: ['#F59E0B', '#FBBF24'],
  },
];

const SHARED_PORTFOLIO_DESCRIPTION =
  'Created engaging and visually appealing campaign assets that strengthen brand identity, communicate key messages, and improve audience engagement across digital platforms.';

const INITIAL_GURUS: AdBooksGuru[] = [
  {
    id: 'guru-imran',
    name: 'Imran Sidat',
    shortRole: 'Founder, Sidat',
    fullRole: 'Founder, Sidat Technologies & Digital',
    directoryTags: ['AdBooks', 'AdBazaar', 'AdMeet'],
    directoryBlurb: "25+ years shaping Pakistan's biggest brands.",
    careerHistory:
      'Imran Sidat is a digital transformation and technology professional with over two decades of experience in web development, digital marketing, advertising, design, and technology. He is the Founder of Sidat Technologies & Digital, where he leads the development of comprehensive digital solutions, including web and mobile applications, UX/UI design, digital marketing, AI integration, and automation.',
    isFeatured: true,
    isVerified: true,
    hasPhoto: true,
    monogram: 'IS',
    monogramColors: ['#E31E24', '#F87171'],
    bookingsOpen: true,
    sessionRateLabel: '35,000 PKR',
    sessionRatePkr: 35000,
    requiredAdCoins: 52,
    achievements: [
      {
        id: 'ach-1',
        kind: 'Award',
        title: 'Digital Excellence Award',
        organization: 'Telenor Pakistan',
        year: '2023',
      },
      {
        id: 'ach-2',
        kind: 'Press',
        title: 'Featured In Dawn',
        organization: 'Telenor Pakistan',
        year: '2022',
      },
    ],
    portfolio: [
      {
        id: 'pf-1',
        title: 'Social Media Posts',
        description: SHARED_PORTFOLIO_DESCRIPTION,
        imageVariant: 'p1',
      },
      {
        id: 'pf-2',
        title: 'Website Redesign',
        description:
          'Redesigned the responsive marketing and conversion storefront with fast visual storytelling and modular product blocks.',
        imageVariant: 'p2',
      },
      {
        id: 'pf-3',
        title: 'Mobile App Screens',
        description:
          'End-to-end iOS and Android experience featuring calm typography, guided onboarding, and tactile daily habit tracking.',
        imageVariant: 'p3',
      },
      {
        id: 'pf-4',
        title: 'Dashboard Design',
        description:
          'Analytics command center for campaign managers with real-time velocity charts, cohort filtering, and export pipelines.',
        imageVariant: 'p4',
      },
    ],
  },
  {
    id: 'guru-nadia',
    name: 'Nadia Hussain',
    shortRole: 'Creative Consultant',
    fullRole: 'Principal Brand & Creative Consultant',
    directoryTags: ['AdBooks', 'AdLeaks'],
    directoryBlurb:
      'Pioneering creative director behind multiple award-winning regional campaigns.',
    careerHistory:
      'Nadia Hussain has directed regional rebrands and omnichannel storytelling across fashion, beverage, and fintech verticals for 16+ years, mentoring agency creative pods.',
    isVerified: true,
    hasPhoto: false,
    monogram: 'AR',
    monogramColors: ['#D44248', '#E57377'],
    bookingsOpen: true,
    sessionRateLabel: '28,000 PKR',
    sessionRatePkr: 28000,
    requiredAdCoins: 42,
    achievements: [
      {
        id: 'ach-n1',
        kind: 'Award',
        title: 'PAS Effie Gold Jury',
        organization: 'Pakistan Advertisers Society',
        year: '2024',
      },
    ],
    portfolio: [
      {
        id: 'pf-n1',
        title: 'Social Media Posts',
        description: SHARED_PORTFOLIO_DESCRIPTION,
        imageVariant: 'p1',
      },
      {
        id: 'pf-n2',
        title: 'Mobile App Screens',
        description:
          'Consumer banking redesign centered on clear visual hierarchy and effortless bill workflows.',
        imageVariant: 'p3',
      },
    ],
  },
  {
    id: 'guru-amin',
    name: 'Amin Rammal',
    shortRole: 'CEO, Synergy',
    fullRole: 'Chief Executive Officer, Synergy Group',
    directoryTags: ['AdBooks', 'AdBazaar', 'AdLeaks', 'AdMeet'],
    directoryBlurb: "25+ years shaping Pakistan's biggest brands.",
    careerHistory:
      'Amin Rammal oversees integrated media, PR, and creative strategy initiatives across national telecommunications, banking, and consumer goods accounts.',
    isVerified: true,
    hasPhoto: false,
    monogram: 'AR',
    monogramColors: ['#F59E0B', '#FBBF24'],
    bookingsOpen: true,
    sessionRateLabel: '40,000 PKR',
    sessionRatePkr: 40000,
    requiredAdCoins: 60,
    achievements: [
      {
        id: 'ach-a1',
        kind: 'Press',
        title: 'Aurora Agency Leader',
        organization: 'Dawn Media Group',
        year: '2023',
      },
    ],
    portfolio: [
      {
        id: 'pf-a1',
        title: 'Website Redesign',
        description:
          'Enterprise digital flagship crafted for fast multi-market case study discovery.',
        imageVariant: 'p2',
      },
      {
        id: 'pf-a2',
        title: 'Dashboard Design',
        description:
          'Executive media-spend governance portal uniting TV, outdoor, and paid social attribution.',
        imageVariant: 'p4',
      },
    ],
  },
  {
    id: 'guru-hira',
    name: 'Hira Mansoor',
    shortRole: 'Media Strategist',
    fullRole: 'VP Media Buying & Growth Analytics',
    directoryTags: ['AdBazaar', 'AdLeaks'],
    directoryBlurb: 'Performance media architect for high-growth e-commerce startups.',
    careerHistory:
      'Hira Mansoor helps consumer brands optimize full-funnel Meta, TikTok, and YouTube budgets with disciplined creative testing frameworks.',
    isVerified: false,
    hasPhoto: false,
    monogram: 'HM',
    monogramColors: ['#0EA5E9', '#67C8F5'],
    bookingsOpen: true,
    sessionRateLabel: '22,000 PKR',
    sessionRatePkr: 22000,
    requiredAdCoins: 34,
    achievements: [
      {
        id: 'ach-h1',
        kind: 'Award',
        title: 'Digital Growth Leader',
        organization: 'Karachi AdClub',
        year: '2024',
      },
    ],
    portfolio: [
      {
        id: 'pf-h1',
        title: 'Dashboard Design',
        description: 'Attribution and ROAS tracking workspace built for agile media teams.',
        imageVariant: 'p4',
      },
    ],
  },
];

interface AdBooksStoreState {
  companies: AdBooksCompany[];
  gurus: AdBooksGuru[];
  adCoinBalance: number;
  bookings: AdBooksBooking[];
  hydrated: boolean;
}

const STORAGE_KEY = 'adstreet.adbooks.store.v1';

let state: AdBooksStoreState = {
  companies: INITIAL_COMPANIES,
  gurus: INITIAL_GURUS,
  adCoinBalance: 16,
  bookings: [],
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
        companies: state.companies,
        gurus: state.gurus,
        adCoinBalance: state.adCoinBalance,
        bookings: state.bookings,
      }),
    );
  } catch {
    // Ignore storage errors
  }
}

async function hydrateOnce() {
  if (state.hydrated) return;
  state = { ...state, hydrated: true };
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<AdBooksStoreState>;
    if (Array.isArray(parsed.companies) && parsed.companies.length > 0) {
      state = { ...state, companies: parsed.companies };
    }
    if (Array.isArray(parsed.gurus) && parsed.gurus.length > 0) {
      state = { ...state, gurus: parsed.gurus };
    }
    if (typeof parsed.adCoinBalance === 'number') {
      state = { ...state, adCoinBalance: parsed.adCoinBalance };
    }
    if (Array.isArray(parsed.bookings)) {
      state = { ...state, bookings: parsed.bookings };
    }
    notify();
  } catch {
    // Ignore storage read failure
  }
}

export function addCompanyListing(input: {
  title: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  customPhotoUri?: string;
}): AdBooksCompany {
  const words = input.title.trim().split(/\s+/);
  const initials = words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || 'CO';
  const created: AdBooksCompany = {
    id: `co-${Date.now()}`,
    name: input.title.trim(),
    city: input.address.split(',').slice(-1)[0]?.trim() || 'Karachi',
    summary: `Listed by ${input.contactName.trim()}. Creative & digital partner ready for brand collaborations.`,
    aboutParagraphs: [
      `${input.title.trim()} joined the AdBooks directory through ${input.contactName.trim()} to connect with regional advertisers, founders, and production teams.`,
    ],
    email: input.email.trim(),
    phone: input.phone.trim(),
    address: input.address.trim(),
    logoVariant: 'monogram',
    monogram: initials,
    monogramColors: ['#EC2029', '#F87171'],
    customPhotoUri: input.customPhotoUri,
  };
  state = {
    ...state,
    companies: [created, ...state.companies],
  };
  notify();
  persist();
  return created;
}

export function updateGuruCareerHistory(guruId: string, careerHistory: string) {
  state = {
    ...state,
    gurus: state.gurus.map((g) =>
      g.id === guruId ? { ...g, careerHistory: careerHistory.trim() } : g,
    ),
  };
  notify();
  persist();
}

export function addGuruAchievement(
  guruId: string,
  achievement: Omit<AdBooksAchievement, 'id'>,
) {
  const item: AdBooksAchievement = {
    ...achievement,
    id: `ach-${Date.now()}`,
  };
  state = {
    ...state,
    gurus: state.gurus.map((g) =>
      g.id === guruId ? { ...g, achievements: [item, ...g.achievements] } : g,
    ),
  };
  notify();
  persist();
}

export function addGuruPortfolioItem(
  guruId: string,
  title: string,
  description: string,
) {
  const variants: AdBooksPortfolioItem['imageVariant'][] = ['p1', 'p2', 'p3', 'p4'];
  const current = state.gurus.find((g) => g.id === guruId);
  const variant = variants[(current?.portfolio.length ?? 0) % variants.length];
  const item: AdBooksPortfolioItem = {
    id: `pf-${Date.now()}`,
    title: title.trim(),
    description: description.trim(),
    imageVariant: variant,
  };
  state = {
    ...state,
    gurus: state.gurus.map((g) =>
      g.id === guruId ? { ...g, portfolio: [item, ...g.portfolio] } : g,
    ),
  };
  notify();
  persist();
}

export function topUpAdCoins(amount: number) {
  state = {
    ...state,
    adCoinBalance: state.adCoinBalance + amount,
  };
  notify();
  persist();
}

export function createGuruBooking(input: {
  guruId: string;
  occasionType: string;
  preferredDate: string;
  message: string;
  paymentMethod: AdBooksPaymentMethod;
  adCoinCost?: number;
}): AdBooksBooking {
  // AdCoins are charged from the shared wallet by the caller (spendAdCoins), not here.
  const created: AdBooksBooking = {
    id: `bk-${Date.now()}`,
    guruId: input.guruId,
    occasionType: input.occasionType,
    preferredDate: input.preferredDate,
    message: input.message,
    paymentMethod: input.paymentMethod,
    status: 'Requested',
    createdAt: new Date().toISOString(),
  };

  state = {
    ...state,
    bookings: [created, ...state.bookings],
  };
  notify();
  persist();
  return created;
}

export function cancelGuruBooking(bookingId: string) {
  state = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === bookingId ? { ...b, status: 'Cancelled' } : b,
    ),
  };
  notify();
  persist();
}

export function useAdBooksStore(): AdBooksStoreState {
  const [snapshot, setSnapshot] = useState<AdBooksStoreState>(state);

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
