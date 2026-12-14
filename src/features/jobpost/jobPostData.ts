export type JobListingStatus = 'Active' | 'Filled' | 'Expired' | 'Closed';

export interface JobPostDraft {
  id?: string;
  title: string;
  company: string;
  category: string;
  duration: string;
  location: string;
  budget: string;
  validTillDate: string;
  description: string;
  photoUri?: string | null;
  featured?: boolean;
}

export interface PostedJobItem {
  id: string;
  initials: string;
  avatarColors: readonly [string, string];
  title: string;
  company: string;
  location: string;
  category: string;
  postedLabel: string;
  budget: string;
  validTillDate: string;
  description: string;
  status: JobListingStatus;
  photoUri?: string | null;
  featured?: boolean;
}

export interface MyGigItem {
  id: string;
  title: string;
  summary: string;
  startsFrom: string;
  deliveryTime: string;
  category: string;
  status: JobListingStatus;
}

export interface TalentService {
  id: string;
  title: string;
  description: string;
  startsFrom: string;
  deliveryTime: string;
}

export interface TalentPortfolioItem {
  id: string;
  title: string;
  image: number;
  category: string;
}

export interface TalentReview {
  id: string;
  author: string;
  rating: number;
  quote: string;
}

export const INITIAL_POSTED_JOBS: PostedJobItem[] = [
  {
    id: 'my-job-1',
    initials: 'HR',
    avatarColors: ['#D34E53', '#E4898C'],
    title: 'Copywriter',
    company: 'Grey Advertising',
    location: 'Karachi',
    category: 'Creative',
    postedLabel: 'Just now',
    budget: '70k-80k',
    validTillDate: '26-Sep-2026',
    description:
      'Craft persuasive ATL, BTL, and social copy for fast-moving consumer brand launches across Pakistan.',
    status: 'Active',
  },
  {
    id: 'my-job-2',
    initials: 'BD',
    avatarColors: ['#2CA6A4', '#63C9C7'],
    title: 'Brand Designer',
    company: 'Pakistan Creative Web',
    location: 'Karachi',
    category: 'Creative',
    postedLabel: 'Just now',
    budget: '70k-80k',
    validTillDate: '26-Sep-2026',
    description:
      'Build visual identities, typography guides, and digital launch assets for emerging brands.',
    status: 'Filled',
  },
  {
    id: 'my-job-3',
    initials: 'PM',
    avatarColors: ['#2196F3', '#60B7FA'],
    title: 'PR Manager',
    company: 'Grey Advertising',
    location: 'Karachi',
    category: 'PR & Comms',
    postedLabel: 'Just now',
    budget: '70k-80k',
    validTillDate: '26-Sep-2026',
    description:
      'Lead media outreach, creator partnerships, and press launch activations.',
    status: 'Expired',
  },
];

export const MY_INITIAL_GIGS: MyGigItem[] = [
  {
    id: 'my-gig-1',
    title: 'UI/UX Design',
    summary:
      'We design intuitive, engaging digital experiences built around real user needs across mobile apps and web platforms.',
    startsFrom: '20k-25k',
    deliveryTime: '1 week',
    category: 'Digital Design',
    status: 'Active',
  },
  {
    id: 'my-gig-2',
    title: 'Copywriting',
    summary:
      'Clear, compelling campaign copy that connects with your audience across websites, social ads, and launches.',
    startsFrom: '15k',
    deliveryTime: '3 days',
    category: 'Content & Copy',
    status: 'Active',
  },
  {
    id: 'my-gig-3',
    title: 'Brand Designing',
    summary:
      'Memorable visual identities, logos, and campaign systems that give your brand a consistent presence.',
    startsFrom: '30k',
    deliveryTime: '2 weeks',
    category: 'Branding',
    status: 'Active',
  },
];

export const TALENT_PROFILE = {
  name: 'Abdullah Amir',
  location: 'Karachi',
  avatar: require('@/assets/images/jobpost/avatar-sample.jpg'),
  rankBadge: require('@/assets/images/jobpost/rank-star.png'),
  aboutParagraphs: [
    'Multidisciplinary product designer and creative strategist with over 6 years shaping digital products, agency campaigns, and high-converting brand systems across Pakistan and the MENA region.',
    'Focused on translating complex business goals into clean mobile experiences, cohesive visual languages, and launch-ready social creative that audiences recognize immediately.',
  ],
  services: [
    {
      id: 'srv-1',
      title: 'UI/UX Design',
      description:
        'We design intuitive, engaging digital experiences that are easy to use and built around real user needs. From websites and mobile apps to complete product experiences.',
      startsFrom: '20k-25k',
      deliveryTime: '1 week',
    },
    {
      id: 'srv-2',
      title: 'Copywriting',
      description:
        'We create clear, compelling copy that connects with your audience and strengthens your brand. From website content and ads to social media and marketing campaigns.',
      startsFrom: '15k',
      deliveryTime: '3 days',
    },
    {
      id: 'srv-3',
      title: 'Brand Designing',
      description:
        'We build memorable visual identities that give your brand a consistent and distinctive presence. From logos and brand systems to social media and marketing visuals.',
      startsFrom: '30k',
      deliveryTime: '2 weeks',
    },
  ] as TalentService[],
  portfolio: [
    {
      id: 'port-1',
      title: 'Social Media Posts',
      image: require('@/assets/images/jobpost/portfolio-1.jpg'),
      category: 'Campaign Socials',
    },
    {
      id: 'port-2',
      title: 'Website Redesign',
      image: require('@/assets/images/jobpost/portfolio-2.jpg'),
      category: 'Web Experience',
    },
    {
      id: 'port-3',
      title: 'Mobile App Screens',
      image: require('@/assets/images/jobpost/portfolio-3.jpg'),
      category: 'iOS & Android UI',
    },
    {
      id: 'port-4',
      title: 'Dashboard Design',
      image: require('@/assets/images/jobpost/portfolio-4.jpg'),
      category: 'SaaS Product',
    },
  ] as TalentPortfolioItem[],
  reviews: [
    {
      id: 'rev-1',
      author: 'Jibran Ali',
      rating: 5,
      quote:
        '"We design intuitive, engaging digital experiences that are easy to use and built around real user needs. From websites and mobile apps to complete product experiences."',
    },
    {
      id: 'rev-2',
      author: 'Adeel Haider',
      rating: 5,
      quote:
        '"We create clear, compelling copy that connects with your audience and strengthens your brand. From website content and ads to social media and marketing campaigns."',
    },
    {
      id: 'rev-3',
      author: 'Burhan Sheikh',
      rating: 5,
      quote:
        '"We build memorable visual identities that give your brand a consistent and distinctive presence. From logos and brand systems to social media and marketing visuals."',
    },
  ] as TalentReview[],
};

export const POST_JOB_CATEGORIES = [
  'Ad Agencies',
  'Advertising & Marketing',
  'AI (Artificial Intelligence)',
  'Architecture & Design',
  'Content Creators',
  'Craftmanships',
  'Culinary Arts',
  'Dance & Movement Arts',
  'Design house',
  'Digital Agencies',
  'Digital Artist',
  'Education In Arts',
  'Entertainment & Performance',
  'Event Management',
  'Fashion and Textile Production',
  'Film & Video Production',
  'Freelancers',
  'Influencers',
  'Media houses',
  'Music & Sound Production',
  'Others',
  'Outdoor Advertising',
  'Photographers',
  'PR Agencies',
  'Production Houses',
  'Talent',
  'Talent',
  'Technology & Interactive Media',
  'Visual Arts',
  'Web & App Designers',
  'Writing & Story Telling',
] as const;

export const POST_JOB_DURATIONS = [
  '2 Weeks',
  '1 Month',
  '2 Month(s)',
  '3 Month(s)',
  '6 Month(s)',
  'Full Time',
] as const;

export const POST_JOB_LOCATIONS = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Remote',
] as const;

export const POST_JOB_BUDGETS = [
  '35k-50k',
  '50k-70k',
  '70k-80k',
  '80k-120k',
  '120k+',
] as const;

export const POST_JOB_DATES = [
  '26-Sep-2026',
  '15-Oct-2026',
  '30-Nov-2026',
  '12-Feb-2027',
] as const;

export const makeCompanyInitials = (name: string): string => {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'AD';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
};

export type ProposalStatus = 'Pending' | 'Shortlisted' | 'Accepted' | 'Rejected';

export interface AdProposal {
  id: string;
  name: string;
  initials: string;
  avatarColors: readonly [string, string];
  role: string;
  rating: number;
  /** Proposal fields: Ad Name, Budget (PKR), Status, Proposal Content. */
  adName: string;
  budgetPkr: string;
  status: ProposalStatus;
  content: string;
  timeAgo: string;
}

const PROPOSAL_POOL: AdProposal[] = [
  {
    id: 'p1',
    name: 'Ayesha Khan',
    initials: 'AK',
    avatarColors: ['#EC2029', '#781016'],
    role: 'Senior Copywriter',
    rating: 4.9,
    adName: '',
    budgetPkr: '75,000',
    status: 'Shortlisted',
    content:
      'I have 6 years of ATL/BTL experience with FMCG brands and can start this week. Happy to share relevant samples.',
    timeAgo: '2h ago',
  },
  {
    id: 'p2',
    name: 'Hamza Raza',
    initials: 'HR',
    avatarColors: ['#2563EB', '#1E3A8A'],
    role: 'Creative Strategist',
    rating: 4.7,
    adName: '',
    budgetPkr: '70,000',
    status: 'Pending',
    content:
      'Your brief fits my last three campaign launches. I can deliver the first concepts within 3 days.',
    timeAgo: '5h ago',
  },
  {
    id: 'p3',
    name: 'Sana Malik',
    initials: 'SM',
    avatarColors: ['#0D9488', '#115E59'],
    role: 'Brand Designer',
    rating: 4.8,
    adName: '',
    budgetPkr: '80,000',
    status: 'Pending',
    content:
      'Portfolio attached. I specialise in identity systems and social-first creative, and I work with fast turnarounds.',
    timeAgo: 'Yesterday',
  },
];

/** Placeholder until the API exists: proposals received for a posted ad. */
export const getProposalsForAd = (job: PostedJobItem): AdProposal[] => {
  if (job.status === 'Closed' || job.status === 'Expired') return PROPOSAL_POOL.slice(0, 1).map((p) => ({ ...p, adName: job.title, status: 'Rejected' as const }));
  const n = job.id === 'my-job-1' ? 3 : job.id === 'my-job-2' ? 2 : job.id.startsWith('job-') ? 0 : 1;
  return PROPOSAL_POOL.slice(0, n).map((p) => ({ ...p, adName: job.title }));
};
