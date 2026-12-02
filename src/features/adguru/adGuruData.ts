import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AdGuruTab = 'trainings' | 'courses' | 'activities';

export interface AdGuruLesson {
  id: string;
  title: string;
  duration: string;
  summary: string;
  completed: boolean;
}

export interface AdGuruItem {
  id: string;
  kind: AdGuruTab;
  title: string;
  category: string;
  categoryChipId: string;
  durationLabel: string;
  priceLabel: string;
  badgeTag: string;
  city: string;
  guruName: string;
  guruVerified?: boolean;
  coverVariant: 'course' | 'listing1' | 'listing2' | 'listing3' | 'listing4';
  overview: string;
  highlights: string[];
  seatsRemaining?: number;
  enrolled: boolean;
  booked: boolean;
  lessons: AdGuruLesson[];
  completedPercent: number;
}

export interface AdGuruThreadComment {
  id: string;
  itemId: string;
  author: string;
  verified?: boolean;
  text: string;
  likes: number;
  replies: number;
  likedByMe?: boolean;
  timeLabel: string;
}

export interface AdGuruCategoryChip {
  id: string;
  label: string;
  assetKey: 'strategy' | 'design' | 'media' | 'production';
}

export const ADGURU_PALETTE = {
  lightTopWash: '#D7D6DA',
  lightCanvas: '#F9F2F2',
  darkTopWash: '#232429',
  durationTintBg: 'rgba(249, 115, 22, 0.12)',
  durationText: '#EA580C',
  topicTintBg: 'rgba(14, 165, 233, 0.12)',
  topicText: '#0EA5E9',
} as const;

export const ADGURU_CATEGORY_CHIPS: AdGuruCategoryChip[] = [
  { id: 'strategy', label: 'Brand Strategy', assetKey: 'strategy' },
  { id: 'design', label: 'UI & Design', assetKey: 'design' },
  { id: 'media', label: 'Digital Media', assetKey: 'media' },
  { id: 'production', label: 'Film & Copy', assetKey: 'production' },
];

const STORAGE_KEY = 'adstreet.adguru.v1';

const INITIAL_ITEMS: AdGuruItem[] = [
  {
    id: 'course-design',
    kind: 'courses',
    title: 'Design Course',
    category: 'Designing',
    categoryChipId: 'design',
    durationLabel: '1 month',
    priceLabel: 'PKR 3,000',
    badgeTag: 'Designing',
    city: 'Karachi',
    guruName: 'Imran Sidat',
    guruVerified: true,
    coverVariant: 'course',
    overview:
      'Master editorial campaign layout, typography systems, and high-converting visual hierarchy built for agencies and brand studios.',
    highlights: [
      'Construct grid systems for print, OOH billboards, and mobile feeds.',
      'Pair editorial serifs with geometric UI sans without losing scannability.',
      'Critique real campaign briefs and ship a portfolio-ready case study.',
    ],
    enrolled: true,
    booked: false,
    completedPercent: 75,
    lessons: [
      {
        id: 'l-1',
        title: 'Lesson 1 · Visual Hierarchy & Grids',
        duration: '14 min',
        summary: 'Setting focal anchors, optical margins, and campaign proportion rules.',
        completed: true,
      },
      {
        id: 'l-2',
        title: 'Lesson 2 · Type Pairing & Voice',
        duration: '18 min',
        summary: 'Balancing expressive display serifs with clean product UI copy.',
        completed: true,
      },
      {
        id: 'l-3',
        title: 'Lesson 3 · Color & Contrast Systems',
        duration: '16 min',
        summary: 'Managing brand saturation, print gamuts, and accessible overlays.',
        completed: true,
      },
      {
        id: 'l-4',
        title: 'Lesson 4 · Final Critique & Pitch Deck',
        duration: '22 min',
        summary: 'Packaging campaign rationales for senior creative directors.',
        completed: false,
      },
    ],
  },
  {
    id: 'course-brand-systems',
    kind: 'courses',
    title: 'Brand Architecture Lab',
    category: 'Brand Strategy',
    categoryChipId: 'strategy',
    durationLabel: '3 weeks',
    priceLabel: 'PKR 4,500',
    badgeTag: 'Strategy',
    city: 'Lahore',
    guruName: 'Sana Tariq',
    guruVerified: true,
    coverVariant: 'listing2',
    overview:
      'Build resilient brand positioning, verbal identity systems, and multi-channel launch playbooks for emerging consumer brands.',
    highlights: [
      'Audit category conventions and spot differentiated white-space.',
      'Translate positioning statements into sharp creative briefs.',
      'Align launch calendars across social, retail, and OOH.',
    ],
    enrolled: true,
    booked: false,
    completedPercent: 100,
    lessons: [
      {
        id: 'b-1',
        title: 'Lesson 1 · Category Audits',
        duration: '15 min',
        summary: 'Mapping competitor codes and customer tension points.',
        completed: true,
      },
      {
        id: 'b-2',
        title: 'Lesson 2 · Positioning Territory',
        duration: '20 min',
        summary: 'Writing concise propositions teams can execute without guesswork.',
        completed: true,
      },
      {
        id: 'b-3',
        title: 'Lesson 3 · Brief Architecture',
        duration: '17 min',
        summary: 'Connecting business KPIs directly to creative deliverables.',
        completed: true,
      },
      {
        id: 'b-4',
        title: 'Lesson 4 · Launch Playbook',
        duration: '21 min',
        summary: 'Phasing awareness, conversion, and retention touchpoints.',
        completed: true,
      },
    ],
  },
  {
    id: 'course-motion-ads',
    kind: 'courses',
    title: 'Performance Motion Craft',
    category: 'Digital Media',
    categoryChipId: 'media',
    durationLabel: '2 weeks',
    priceLabel: 'PKR 2,500',
    badgeTag: 'Media',
    city: 'Islamabad',
    guruName: 'Bilal Qureshi',
    guruVerified: true,
    coverVariant: 'listing4',
    overview:
      'Design thumb-stopping 6-second hooks, Kinetic captions, and vertical ad edits calibrated for Meta and TikTok retention curves.',
    highlights: [
      'Hook viewers within the first 1.5 seconds using motion contrast.',
      'Structure sound-off captions for mobile commute feeds.',
      'Iterate winning variants from creative analytics.',
    ],
    enrolled: false,
    booked: false,
    completedPercent: 0,
    lessons: [
      {
        id: 'm-1',
        title: 'Lesson 1 · Three-Second Hooks',
        duration: '12 min',
        summary: 'Visual pattern interrupts that lift thumbstop rates.',
        completed: false,
      },
      {
        id: 'm-2',
        title: 'Lesson 2 · Pacing & Rhythm',
        duration: '16 min',
        summary: 'Cut timing, focal continuity, and audio-visual sync.',
        completed: false,
      },
      {
        id: 'm-3',
        title: 'Lesson 3 · Creative Testing',
        duration: '19 min',
        summary: 'Isolating hook, body, and CTA variables cleanly.',
        completed: false,
      },
      {
        id: 'm-4',
        title: 'Lesson 4 · Export Specs & QA',
        duration: '11 min',
        summary: 'Safe zones, bitrate targets, and compression checks.',
        completed: false,
      },
    ],
  },
  {
    id: 'training-karachi-bootcamp',
    kind: 'trainings',
    title: 'Design Course Workshop',
    category: 'Designing',
    categoryChipId: 'design',
    durationLabel: '1 month',
    priceLabel: 'PKR 3,000',
    badgeTag: 'Conference',
    city: 'Karachi',
    guruName: 'Imran Sidat',
    guruVerified: true,
    coverVariant: 'course',
    overview:
      'Hands-on weekend studio cohort in Karachi covering live campaign direction, portfolio reviews, and client pitching with Imran Sidat.',
    highlights: [
      'In-person studio critiques every Saturday morning.',
      'Live brief sprint with agency creative directors.',
      'Direct mentorship on pricing and client retainers.',
    ],
    seatsRemaining: 17,
    enrolled: false,
    booked: false,
    completedPercent: 0,
    lessons: [],
  },
  {
    id: 'training-film-sprint',
    kind: 'trainings',
    title: 'Commercial Film & Copy Sprint',
    category: 'Film & Copy',
    categoryChipId: 'production',
    durationLabel: '2 days',
    priceLabel: 'PKR 5,500',
    badgeTag: 'Workshop',
    city: 'Lahore',
    guruName: 'Nadia Hussain',
    guruVerified: true,
    coverVariant: 'listing3',
    overview:
      'Two-day production workshop breaking down scriptwriting, casting, pre-viz storyboards, and on-set agency supervision.',
    highlights: [
      'Write crisp 30-second TVC and digital hero scripts.',
      'Estimate shoot budgets and crew call sheets accurately.',
      'Give actionable director feedback during offline edits.',
    ],
    seatsRemaining: 9,
    enrolled: false,
    booked: false,
    completedPercent: 0,
    lessons: [],
  },
  {
    id: 'activity-design-clinic',
    kind: 'activities',
    title: 'Design Course Q&A Clinic',
    category: 'Designing',
    categoryChipId: 'design',
    durationLabel: '1 month',
    priceLabel: 'PKR 3,000',
    badgeTag: 'Conference',
    city: 'Karachi',
    guruName: 'Imran Sidat',
    guruVerified: true,
    coverVariant: 'course',
    overview:
      'Explore fundamentals of campaign design in Karachi, share work-in-progress layouts, and ask Gurus directly for actionable critiques.',
    highlights: [
      'Ask open questions on typography, grids, and portfolio structure.',
      'Get feedback from fellow Karachi and Lahore designers.',
    ],
    enrolled: false,
    booked: false,
    completedPercent: 0,
    lessons: [],
  },
];

const INITIAL_COMMENTS: AdGuruThreadComment[] = [
  {
    id: 'c-1',
    itemId: 'activity-design-clinic',
    author: 'Imran Sidat',
    verified: true,
    text: 'Explore the fundamentals of design in this one-month course based in Karachi. Drop your portfolio questions or campaign drafts below for live feedback.',
    likes: 176,
    replies: 18,
    likedByMe: false,
    timeLabel: '1h ago',
  },
  {
    id: 'c-2',
    itemId: 'activity-design-clinic',
    author: 'Zain Ali',
    verified: false,
    text: 'Do we need prior agency experience before joining the Karachi design cohort, or are beginner UI/brand designers welcome too?',
    likes: 24,
    replies: 3,
    likedByMe: false,
    timeLabel: '42m ago',
  },
];

interface AdGuruPersisted {
  items: AdGuruItem[];
  comments: AdGuruThreadComment[];
}

let store: AdGuruPersisted = {
  items: INITIAL_ITEMS,
  comments: INITIAL_COMMENTS,
};

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

AsyncStorage.getItem(STORAGE_KEY)
  .then((raw) => {
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<AdGuruPersisted>;
    if (Array.isArray(parsed.items) && parsed.items.length > 0) {
      store = {
        items: parsed.items,
        comments: Array.isArray(parsed.comments) ? parsed.comments : INITIAL_COMMENTS,
      };
      emit();
    }
  })
  .catch(() => {});

function persist() {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(store)).catch(() => {});
}

export function enrollInCourse(itemId: string) {
  store = {
    ...store,
    items: store.items.map((item) =>
      item.id === itemId ? { ...item, enrolled: true } : item,
    ),
  };
  emit();
  persist();
}

export function toggleCourseLesson(itemId: string, lessonId: string) {
  store = {
    ...store,
    items: store.items.map((item) => {
      if (item.id !== itemId) return item;
      const lessons = item.lessons.map((l) =>
        l.id === lessonId ? { ...l, completed: !l.completed } : l,
      );
      const doneCount = lessons.filter((l) => l.completed).length;
      const completedPercent =
        lessons.length > 0 ? Math.round((doneCount / lessons.length) * 100) : item.completedPercent;
      return { ...item, enrolled: true, lessons, completedPercent };
    }),
  };
  emit();
  persist();
}

export function completeAllCourseLessons(itemId: string) {
  store = {
    ...store,
    items: store.items.map((item) => {
      if (item.id !== itemId) return item;
      const lessons = item.lessons.map((l) => ({ ...l, completed: true }));
      return { ...item, enrolled: true, lessons, completedPercent: 100 };
    }),
  };
  emit();
  persist();
}

export function reserveTrainingSeat(itemId: string) {
  store = {
    ...store,
    items: store.items.map((item) => {
      if (item.id !== itemId || item.booked) return item;
      const nextSeats =
        typeof item.seatsRemaining === 'number'
          ? Math.max(item.seatsRemaining - 1, 0)
          : item.seatsRemaining;
      return { ...item, booked: true, seatsRemaining: nextSeats };
    }),
  };
  emit();
  persist();
}

export function toggleCommentLike(commentId: string) {
  store = {
    ...store,
    comments: store.comments.map((c) => {
      if (c.id !== commentId) return c;
      const liked = !c.likedByMe;
      return {
        ...c,
        likedByMe: liked,
        likes: liked ? c.likes + 1 : Math.max(0, c.likes - 1),
      };
    }),
  };
  emit();
  persist();
}

export function addThreadComment(itemId: string, author: string, text: string) {
  const clean = text.trim();
  if (!clean) return;
  const created: AdGuruThreadComment = {
    id: `c-${Date.now().toString(36)}`,
    itemId,
    author,
    verified: false,
    text: clean,
    likes: 1,
    replies: 0,
    likedByMe: true,
    timeLabel: 'Just now',
  };
  store = {
    ...store,
    comments: [...store.comments, created],
  };
  emit();
  persist();
}

export function useAdGuruStore(): AdGuruPersisted {
  return useSyncExternalStore(subscribe, () => store, () => store);
}
