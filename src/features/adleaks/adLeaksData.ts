export type AdLeaksCategoryId =
  | 'admeet'
  | 'agency-news'
  | 'campaigns'
  | 'architecture-design';

export interface AdLeaksCategoryChip {
  id: AdLeaksCategoryId;
  label: string;
  filterTags: readonly string[];
  icon: number;
}

export interface AdLeaksArticle {
  id: string;
  title: string;
  summary: string;
  paragraphs: readonly string[];
  categoryId: AdLeaksCategoryId;
  tagLabel: string;
  tagColor: string;
  tagBg: string;
  timeAgo: string;
  author: string;
  featured?: boolean;
  image?: number | { uri: string };
  socialLinks?: {
    facebook?: string;
    linkedin?: string;
    twitter?: string;
  };
}

export const ADLEAKS_PALETTE = {
  lightCanvas: '#F9F2F2',
  lightTopWash: '#FAD9C3',
  darkTopWash: '#352014',
  accent: '#EC2029',
  orangeAccent: '#F97316',
  orangeTint: 'rgba(249, 115, 22, 0.12)',
  pinkAccent: '#C83391',
  pinkTint: 'rgba(200, 51, 145, 0.12)',
  crimsonTag: '#C92F35',
  crimsonTint: 'rgba(201, 47, 53, 0.12)',
  ink: '#3A3A3A',
  muted: '#777777',
  placeholder: '#999999',
  inputBorder: '#EDEDED',
} as const;

export const ADLEAKS_CATEGORIES: readonly AdLeaksCategoryChip[] = [
  {
    id: 'admeet',
    label: 'Admeet',
    filterTags: ['Industry News', 'Admeet', 'Technology'],
    icon: require('@/assets/images/leaks/chip-admeet.png'),
  },
  {
    id: 'agency-news',
    label: 'Agency/Brand News',
    filterTags: ['Agency News', 'Industry News'],
    icon: require('@/assets/images/leaks/chip-agency-news.png'),
  },
  {
    id: 'campaigns',
    label: 'Campaigns',
    filterTags: ['Opinion', 'Campaigns'],
    icon: require('@/assets/images/leaks/chip-campaigns.png'),
  },
  {
    id: 'architecture-design',
    label: 'Architecture + Design',
    filterTags: ['Technology', 'Architecture + Design'],
    icon: require('@/assets/images/leaks/chip-arch-design.png'),
  },
];

export const INITIAL_ADLEAKS_ARTICLES: AdLeaksArticle[] = [
  {
    id: 'leak-digital-ad-spend',
    title: "Pakistan's Digital Ad Spend Crosses Rs. 50 Billion",
    summary:
      'As mobile penetration crosses 60% and social media usage soars, insiders predict a landmark year for digital spend. The industry hits a new milestone as digital overtakes traditional for the first time.',
    paragraphs: [
      'Media buying agencies across Karachi and Lahore report that digital budgets now command the largest share of annual brand allocations, fueled by short-form video consumption, creator-led launches, and measurable e-commerce conversion funnels.',
      'FMCG, fintech, and telecom advertisers have accelerated investments in programmatic video, vernacular audio spots, and localized social storytelling. Agencies say clients are no longer treating digital as an experimental add-on, but as the core spine of national product launches.',
      'Industry leaders note that creative quality remains the primary differentiator as ad auction costs rise. Teams pairing localized cultural insight with data-backed media planning are outperforming legacy television-first templates across every major urban tier.',
    ],
    categoryId: 'admeet',
    tagLabel: 'Industry News',
    tagColor: ADLEAKS_PALETTE.orangeAccent,
    tagBg: ADLEAKS_PALETTE.orangeTint,
    timeAgo: '2h ago',
    author: 'AdLeaks Editorial',
    featured: true,
    image: require('@/assets/images/leaks/top-story-cover.png'),
  },
  {
    id: 'leak-performance-brand',
    title: "Why Performance Marketing Alone Won't Build Your Brand",
    summary:
      'Direct-response clicks drive short-term quarters, but sustainable market share still depends on distinctive brand memory and emotional craft.',
    paragraphs: [
      'Over the past three years, dozens of consumer startups scaled aggressively on paid social ads alone, only to hit rising acquisition ceilings once high-intent audiences saturated. Without distinctive brand codes, bidding costs steadily erode contribution margins.',
      'Senior strategists in Karachi point out that memorable campaigns reduce blended CAC over time because organic branded search and word-of-mouth do half the lifting before an ad impression is even served.',
      'The most resilient marketing teams balance always-on performance funnels with high-craft seasonal storytelling that audiences genuinely recognize and recall.',
    ],
    categoryId: 'campaigns',
    tagLabel: 'Opinion',
    tagColor: ADLEAKS_PALETTE.orangeAccent,
    tagBg: ADLEAKS_PALETTE.orangeTint,
    timeAgo: '8h ago',
    author: 'Sarah Iqbal',
    image: require('@/assets/images/leaks/misguided-ambitions.webp'),
  },
  {
    id: 'leak-publicis-lahore',
    title: 'Publicis Groupe Expands Pakistan Operations with New Lahore Office',
    summary:
      'The network is scaling dedicated creative, commerce, and data teams in Punjab to serve regional FMCG and retail portfolios.',
    paragraphs: [
      'Publicis Groupe has officially opened an expanded creative and media hub in Lahore, adding senior strategy directors, motion leads, and retail media specialists to support rapidly growing northern brand accounts.',
      'Executives confirmed that proximity to regional production houses and emerging consumer brands in Punjab made the expansion a natural next step for cross-functional agency pods.',
      'Hiring is already underway across copywriting, brand design, and integrated media planning ahead of upcoming festive campaign calendars.',
    ],
    categoryId: 'agency-news',
    tagLabel: 'Agency News',
    tagColor: ADLEAKS_PALETTE.pinkAccent,
    tagBg: ADLEAKS_PALETTE.pinkTint,
    timeAgo: '1d ago',
    author: 'AdLeaks Staff',
    image: require('@/assets/images/leaks/fresh-leak.webp'),
  },
  {
    id: 'leak-meta-ad-tools',
    title: "Meta's New Ad Tools Are Here - and Marketers Are Taking Note",
    summary:
      'Automated creative variations, creator partnership ads, and tighter attribution windows are reshaping how local media buyers structure weekly sprints.',
    paragraphs: [
      'Performance buyers across Pakistan are testing updated Advantage+ creative controls and native creator whitelisting workflows rolled out across Instagram Reels and Facebook Feeds.',
      'Early benchmarks shared by boutique agencies show stronger click-through retention when native studio footage is paired with creator hooks in the opening three seconds, rather than repurposed TV cutdowns.',
      'Teams advise keeping close tabs on frequency caps and refreshing hooks every two weeks to avoid creative fatigue across smaller city cohorts.',
    ],
    categoryId: 'architecture-design',
    tagLabel: 'Technology',
    tagColor: ADLEAKS_PALETTE.crimsonTag,
    tagBg: ADLEAKS_PALETTE.crimsonTint,
    timeAgo: '2d ago',
    author: 'AdLeaks Editorial',
    image: require('@/assets/images/leaks/top-story-cover.png'),
  },
];
