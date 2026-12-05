import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AdReadCategory = 'interviews' | 'articles' | 'profile' | 'pov';

export interface AdReadTranscriptLine {
  id: string;
  section?: string;
  timestampLabel: string;
  timeSec: number;
  text: string;
}

export interface AdReadEpisode {
  id: string;
  title: string;
  hostName: string;
  hostRole: string;
  durationLabel: string;
  summary: string;
  fullDescription: string;
  takeaways: string[];
  category: AdReadCategory;
  topicTag: string;
  coverVariant: 'hero' | 'listing1' | 'listing2' | 'listing3' | 'listing4';
  progressPercent: number;
  totalDurationSec: number;
  isFeatured?: boolean;
  transcript: AdReadTranscriptLine[];
}

export interface AdReadComment {
  id: string;
  episodeId: string;
  authorName: string;
  isVerified?: boolean;
  text: string;
  likes: number;
  replies: number;
  likedByMe?: boolean;
  createdAtLabel: string;
}

export interface AdReadCategoryChip {
  id: AdReadCategory;
  label: string;
  iconKey: AdReadCategory;
}

export const ADREAD_PALETTE = {
  lightTopWash: '#EFE0E2',
  lightCanvas: '#F9F2F2',
  darkTopWash: '#2A181A',
  accentRed: '#EC2029',
  amberText: '#EA580C',
  amberBg: 'rgba(249, 115, 22, 0.12)',
  amberBorder: 'rgba(249, 115, 22, 0.22)',
  skyText: '#0EA5E9',
  skyBg: 'rgba(14, 165, 233, 0.12)',
  trackBg: '#E0E0E0',
} as const;

export const ADREAD_CATEGORY_CHIPS: AdReadCategoryChip[] = [
  { id: 'interviews', label: 'Interviews', iconKey: 'interviews' },
  { id: 'articles', label: 'Articles', iconKey: 'articles' },
  { id: 'profile', label: 'Profile', iconKey: 'profile' },
  { id: 'pov', label: 'Points of View', iconKey: 'pov' },
];

const INITIAL_EPISODES: AdReadEpisode[] = [
  {
    id: 'ep-maggie-nft',
    title: "Who will 'eat' the Maggi NFT?",
    hostName: 'Imran Sidat',
    hostRole: 'Host',
    durationLabel: '1 month',
    summary:
      'Inside how nostalgia-led digital collectibles turned a pantry staple into a multi-channel agency talking point.',
    fullDescription:
      'Sidat breaks down why consumer food brands experimenting with limited digital collectibles succeed only when the physical packaging, retail activation, and creator storytelling move in lockstep. Explore creative governance, PR timing, and measurable earned media benchmarks.',
    takeaways: [
      'Anchor Web3 drops to an unmistakable physical shelf trigger.',
      'Give regional creators early remix rights 72 hours before launch.',
      'Measure repeat brand search lift rather than mint count alone.',
    ],
    category: 'interviews',
    topicTag: 'Brand Strategy',
    coverVariant: 'hero',
    progressPercent: 45,
    totalDurationSec: 185,
    isFeatured: true,
    transcript: [
      {
        id: 'tr-1',
        section: 'Introduction',
        timestampLabel: '00:01',
        timeSec: 1,
        text: 'Sidat is a company of reinvention. As technology changes the world, we embrace it and evolve. We help our clients do the same.',
      },
      {
        id: 'tr-2',
        timestampLabel: '00:08',
        timeSec: 8,
        text: 'When a legacy FMCG brand enters collectible culture, the creative hook has to feel native to neighborhood kitchens as well as social feeds.',
      },
      {
        id: 'tr-3',
        timestampLabel: '00:25',
        timeSec: 25,
        text: 'Look at how packaging cues, creator unboxings, and scarcity pacing worked together to spark organic conversations within 48 hours.',
      },
      {
        id: 'tr-4',
        timestampLabel: '01:12',
        timeSec: 72,
        text: 'The real lesson for brand teams is testing cultural stunts on a tight 30-day sprint before scaling media budgets nationally.',
      },
    ],
  },
  {
    id: 'ep-design-course',
    title: 'Design Course',
    hostName: 'Imran Sidat',
    hostRole: 'Host',
    durationLabel: '24 min',
    summary:
      'Practical art direction systems for campaign key visuals, typography hierarchy, and high-scroll social thumbnails.',
    fullDescription:
      'A focused visual craft breakdown covering layout tension, modular headline grids, and color restraint across outdoor and mobile placements.',
    takeaways: [
      'Lead every campaign frame with one clear focal anchor.',
      'Pair serif display voice with crisp condensed metadata.',
    ],
    category: 'articles',
    topicTag: 'Designing',
    coverVariant: 'hero',
    progressPercent: 75,
    totalDurationSec: 144,
    transcript: [
      {
        id: 'tr-d1',
        section: 'Visual Hierarchy',
        timestampLabel: '00:01',
        timeSec: 1,
        text: 'Great ad design removes friction in the first half-second so your headline earns attention effortlessly.',
      },
      {
        id: 'tr-d2',
        timestampLabel: '00:19',
        timeSec: 19,
        text: 'Consistent margin rhythm turns separate social assets into a recognizable campaign world.',
      },
    ],
  },
  {
    id: 'ep-effies-breakdown',
    title: 'Unpacking the Effies',
    hostName: 'Ayesha Kamran',
    hostRole: 'Editor',
    durationLabel: '28 min',
    summary:
      'What separating regional winners from shortlist contenders reveals about effectiveness metrics this season.',
    fullDescription:
      'A deep dive into insight clarity, media mix attribution, and tight creative briefs that drove commercial growth.',
    takeaways: [
      'Tie cultural insight directly to category entry points.',
      'Document baseline sales velocity before creative rollout.',
    ],
    category: 'pov',
    topicTag: 'Designing',
    coverVariant: 'listing2',
    progressPercent: 52,
    totalDurationSec: 168,
    transcript: [
      {
        id: 'tr-e1',
        section: 'Key Findings',
        timestampLabel: '00:01',
        timeSec: 1,
        text: 'Effectiveness juries rewarded disciplined media sequencing over one-off viral spikes.',
      },
      {
        id: 'tr-e2',
        timestampLabel: '00:34',
        timeSec: 34,
        text: 'Briefs written in plain language produced noticeably sharper multi-market adaptations.',
      },
    ],
  },
  {
    id: 'ep-agency-profile',
    title: 'Inside Creative Studios',
    hostName: 'Zain Ali',
    hostRole: 'Host',
    durationLabel: '18 min',
    summary:
      'How independent Pakistani design and film boutiques structure retainer teams for regional brand launches.',
    fullDescription:
      'Founder interviews examining studio pricing models, client workshops, and lean post-production pipelines.',
    takeaways: [
      'Separate strategic discovery sprints from production retainers.',
      'Build reusable motion toolkits for recurring clients.',
    ],
    category: 'profile',
    topicTag: 'Leadership',
    coverVariant: 'listing1',
    progressPercent: 30,
    totalDurationSec: 120,
    transcript: [
      {
        id: 'tr-p1',
        section: 'Studio Ops',
        timestampLabel: '00:01',
        timeSec: 1,
        text: 'Small senior pods consistently outpace bloated committees when turnaround windows shrink.',
      },
    ],
  },
];

const INITIAL_COMMENTS: AdReadComment[] = [
  {
    id: 'rc-1',
    episodeId: 'ep-maggie-nft',
    authorName: 'Imran Sidat',
    isVerified: true,
    text: 'Do you think collectible packaging drops drive lasting brand equity for everyday staples, or mainly short-term PR reach?',
    likes: 176,
    replies: 18,
    likedByMe: false,
    createdAtLabel: '2h ago',
  },
  {
    id: 'rc-2',
    episodeId: 'ep-maggie-nft',
    authorName: 'Zain Ali',
    isVerified: false,
    text: 'When paired with creator challenges and QR retail rewards, recall jumped well beyond launch week across Gen Z buyers.',
    likes: 176,
    replies: 18,
    likedByMe: false,
    createdAtLabel: '1h ago',
  },
  {
    id: 'rc-3',
    episodeId: 'ep-design-course',
    authorName: 'Imran Sidat',
    isVerified: true,
    text: 'Which grid ratio worked best for your outdoor-to-Reels adaptation this quarter?',
    likes: 94,
    replies: 9,
    likedByMe: false,
    createdAtLabel: '3h ago',
  },
];

interface AdReadStoreState {
  episodes: AdReadEpisode[];
  comments: AdReadComment[];
  companySubmissions: { id: string; companyName: string; topic: string; createdAt: string }[];
  hydrated: boolean;
}

const STORAGE_KEY = 'adstreet.adread.store.v1';

let state: AdReadStoreState = {
  episodes: INITIAL_EPISODES,
  comments: INITIAL_COMMENTS,
  companySubmissions: [],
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
        episodes: state.episodes,
        comments: state.comments,
        companySubmissions: state.companySubmissions,
      }),
    );
  } catch {
    // Ignore storage quota / serialization errors
  }
}

async function hydrateOnce() {
  if (state.hydrated) return;
  state = { ...state, hydrated: true };
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<AdReadStoreState>;
    if (Array.isArray(parsed.episodes) && parsed.episodes.length > 0) {
      state = { ...state, episodes: parsed.episodes };
    }
    if (Array.isArray(parsed.comments) && parsed.comments.length > 0) {
      state = { ...state, comments: parsed.comments };
    }
    if (Array.isArray(parsed.companySubmissions)) {
      state = { ...state, companySubmissions: parsed.companySubmissions };
    }
    notify();
  } catch {
    // Ignore storage read failure
  }
}

export function updateEpisodeProgress(episodeId: string, progressPercent: number) {
  const clamped = Math.max(0, Math.min(100, Math.round(progressPercent)));
  const currentEp = state.episodes.find((ep) => ep.id === episodeId);
  if (currentEp && currentEp.progressPercent === clamped) return;
  state = {
    ...state,
    episodes: state.episodes.map((ep) =>
      ep.id === episodeId ? { ...ep, progressPercent: clamped } : ep,
    ),
  };
  notify();
  persist();
}

export function toggleReadCommentLike(commentId: string) {
  state = {
    ...state,
    comments: state.comments.map((c) => {
      if (c.id !== commentId) return c;
      const nextLiked = !c.likedByMe;
      return {
        ...c,
        likedByMe: nextLiked,
        likes: nextLiked ? c.likes + 1 : Math.max(0, c.likes - 1),
      };
    }),
  };
  notify();
  persist();
}

export function addReadComment(episodeId: string, authorName: string, text: string) {
  const clean = text.trim();
  if (!clean) return;
  const newComment: AdReadComment = {
    id: `rc-${Date.now()}`,
    episodeId,
    authorName: authorName.trim() || 'Community Member',
    isVerified: false,
    text: clean,
    likes: 1,
    replies: 0,
    likedByMe: true,
    createdAtLabel: 'Just now',
  };
  state = {
    ...state,
    comments: [...state.comments, newComment],
  };
  notify();
  persist();
}

export function submitCompanyPitch(companyName: string, topic: string) {
  const entry = {
    id: `co-${Date.now()}`,
    companyName: companyName.trim(),
    topic: topic.trim(),
    createdAt: new Date().toISOString(),
  };
  state = {
    ...state,
    companySubmissions: [entry, ...state.companySubmissions],
  };
  notify();
  persist();
}

export function useAdReadStore(): AdReadStoreState {
  const [snapshot, setSnapshot] = useState<AdReadStoreState>(state);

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
