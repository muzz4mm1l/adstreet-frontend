import { JobListing } from './PopularJobs';

export interface AdBazaarQuickCategory {
  id: string;
  label: string;
  filterKey: string;
  /** Artwork icon (first four categories). */
  iconAsset?: number;
  iconWidth?: number;
  iconHeight?: number;
  /** Ionicons name for categories that have no artwork. */
  iconName?: string;
}

export const ADBAZAAR_QUICK_CATEGORIES: AdBazaarQuickCategory[] = ([
  {
    id: 'creators',
    label: 'Content Creators',
    filterKey: 'Content',
    iconName: 'sparkles-outline',
    // Previous artwork icon (uncomment and remove iconName to restore):
    // iconAsset: require('@/assets/images/adbazaar/cat-creators.png'),
    // iconWidth: 30,
    // iconHeight: 26,
  },
  {
    id: 'ai',
    label: 'AI (Artificial Intelligence)',
    filterKey: 'Digital Marketing',
    iconName: 'bulb-outline',
    // Previous artwork icon (uncomment and remove iconName to restore):
    // iconAsset: require('@/assets/images/adbazaar/cat-ai.png'),
    // iconWidth: 23,
    // iconHeight: 26,
  },
  {
    id: 'pr',
    label: 'PR Agencies',
    filterKey: 'PR & Comms',
    iconName: 'chatbubbles-outline',
    // Previous artwork icon (uncomment and remove iconName to restore):
    // iconAsset: require('@/assets/images/adbazaar/cat-pr.png'),
    // iconWidth: 28,
    // iconHeight: 26,
  },
  {
    id: 'arch-design',
    label: 'Architecture & Design',
    filterKey: 'Creative',
    iconName: 'cube-outline',
    // Previous artwork icon (uncomment and remove iconName to restore):
    // iconAsset: require('@/assets/images/adbazaar/cat-arch.png'),
    // iconWidth: 27,
    // iconHeight: 26,
  },
  { id: 'design-house', label: 'Design House', filterKey: 'Design House', iconName: 'color-palette-outline' },
  { id: 'music-sound', label: 'Music & Sound Production', filterKey: 'Music & Sound Production', iconName: 'musical-notes-outline' },
  { id: 'talent', label: 'Talent', filterKey: 'Talent', iconName: 'star-outline' },
  { id: 'freelancers', label: 'Freelancers', filterKey: 'Freelancers', iconName: 'laptop-outline' },
  { id: 'media-houses', label: 'Media Houses', filterKey: 'Media Houses', iconName: 'newspaper-outline' },
  { id: 'digital-agencies', label: 'Digital Agencies', filterKey: 'Digital Agencies', iconName: 'globe-outline' },
  { id: 'event-management', label: 'Event Management', filterKey: 'Event Management', iconName: 'calendar-outline' },
  { id: 'web-apps', label: 'Web & Apps Designers', filterKey: 'Web & Apps Designers', iconName: 'phone-portrait-outline' },
  { id: 'visual-arts', label: 'Visual Arts', filterKey: 'Visual Arts', iconName: 'brush-outline' },
  { id: 'photographers', label: 'Photographers', filterKey: 'Photographers', iconName: 'camera-outline' },
  { id: 'influencers', label: 'Influencers', filterKey: 'Influencers', iconName: 'megaphone-outline' },
  { id: 'production-houses', label: 'Production Houses', filterKey: 'Production Houses', iconName: 'videocam-outline' },
  { id: 'ad-agencies', label: 'Ad Agencies', filterKey: 'Ad Agencies', iconName: 'business-outline' },
  { id: 'outdoor-advertising', label: 'Outdoor Advertising', filterKey: 'Outdoor Advertising', iconName: 'map-outline' },
  { id: 'tech-interactive', label: 'Technology & Interactive Media', filterKey: 'Technology & Interactive Media', iconName: 'hardware-chip-outline' },
  { id: 'writing-storytelling', label: 'Writing & Storytelling', filterKey: 'Writing & Storytelling', iconName: 'create-outline' },
  { id: 'craftsmanship', label: 'Craftsmanship', filterKey: 'Craftsmanship', iconName: 'hammer-outline' },
  { id: 'culinary-arts', label: 'Culinary Arts', filterKey: 'Culinary Arts', iconName: 'restaurant-outline' },
  { id: 'education-arts', label: 'Education in Arts', filterKey: 'Education in Arts', iconName: 'school-outline' },
  { id: 'dance-movement', label: 'Dance & Movement Arts', filterKey: 'Dance & Movement Arts', iconName: 'body-outline' },
  { id: 'others', label: 'Others', filterKey: 'Others', iconName: 'ellipsis-horizontal-circle-outline' },
] as AdBazaarQuickCategory[]).sort((a, b) => {
  // "Others" always stays last; everything else is A–Z.
  if (a.id === 'others') return 1;
  if (b.id === 'others') return -1;
  return a.label.localeCompare(b.label);
});

export interface AdBazaarOpportunity {
  id: string;
  initials: string;
  avatarColors: readonly [string, string];
  title: string;
  company: string;
  location: string;
  description?: string;
  tag: string;
  tagColor: string;
  tagBg: string;
  posted: string;
  postedDaysAgo: number;
  budgetShort: string;
  budgetMinK: number;
  budgetFull: string;
  duration: string;
  validTill: string;
  validTillFull: string;
  featured?: boolean;
  /** Paid promotion: the poster paid to boost this ad. */
  promoted?: boolean;
  image: number;
}

export const ADBAZAAR_FEATURED_OPPORTUNITIES: AdBazaarOpportunity[] = [
  {
    id: 'ab-feat-1',
    initials: 'HR',
    avatarColors: ['#D34E53', '#E4898C'],
    title: 'Brand Campaign Strategy for National Launch',
    company: 'Telenor Pakistan',
    location: 'Karachi',
    description:
      'Need an experienced brand strategist to plan and run a multi-channel campaign for a national audience. Looking for a proven portfolio and clear weekly deliverables.',
    tag: 'Strategy',
    tagColor: '#10B981',
    tagBg: 'rgba(16, 185, 129, 0.12)',
    posted: 'Today',
    postedDaysAgo: 0,
    budgetShort: '70k-80k',
    budgetMinK: 75,
    budgetFull: 'PKR 80,000',
    duration: '1 Month(s)',
    validTill: '28 February',
    validTillFull: '28-February-2027',
    featured: true,
    image: require('@/assets/images/jobs/job-1.jpg'),
  },
  {
    id: 'ab-feat-2',
    initials: 'FP',
    avatarColors: ['#D34E53', '#E4898C'],
    title: 'Meta, Google & TikTok Ads Expert Needed',
    company: 'Foodpanda Pakistan',
    location: 'Remote',
    description:
      'Looking for a freelancer to set up, run and optimise paid media campaigns across Meta, Google and TikTok with monthly performance reports.',
    tag: 'Digital Marketing',
    tagColor: '#0EA5E9',
    tagBg: 'rgba(14, 165, 233, 0.12)',
    posted: 'Today',
    postedDaysAgo: 0,
    budgetShort: '90k-120k',
    budgetMinK: 105,
    budgetFull: 'PKR 120,000',
    duration: '1 Month(s)',
    validTill: '15 March',
    validTillFull: '15-March-2027',
    featured: true,
    image: require('@/assets/images/jobs/job-2.jpg'),
  },
];

export const ADBAZAAR_LATEST_LISTINGS: AdBazaarOpportunity[] = [
  {
    id: 'ab-lat-1',
    initials: 'GA',
    avatarColors: ['#C92F35', '#EB5B60'],
    title: 'Copywriter for Ads, Website & Email Campaigns',
    company: 'Grey Advertising',
    location: 'Karachi',
    description:
      'Need a skilled copywriter to write ad copy, website pages, emails and social posts. Please share relevant samples with your proposal.',
    tag: 'Creative',
    tagColor: '#C92F35',
    tagBg: 'rgba(201, 47, 53, 0.10)',
    posted: '1 day ago',
    postedDaysAgo: 1,
    budgetShort: '70k-80k',
    budgetMinK: 80,
    budgetFull: 'PKR 80,000',
    duration: '2 Month(s)',
    validTill: '12 February',
    validTillFull: '12-February-2027',
    featured: true,
    image: require('@/assets/images/jobs/job-1.jpg'),
  },
  {
    id: 'ab-lat-2',
    initials: 'IB',
    avatarColors: ['#F59E0B', '#FBBF24'],
    title: 'Social Media Content & Community Management',
    company: 'Inbox Business Technologies',
    location: 'Karachi',
    description:
      'Looking for a freelancer to plan daily content, coordinate creator collaborations and grow our audience over the next few months.',
    tag: 'Social Media',
    tagColor: '#F59E0B',
    tagBg: 'rgba(245, 158, 11, 0.12)',
    posted: '2 days ago',
    postedDaysAgo: 2,
    budgetShort: '70k-80k',
    budgetMinK: 75,
    budgetFull: 'PKR 80,000',
    duration: '3 Month(s)',
    validTill: '20 February',
    validTillFull: '20-February-2027',
    image: require('@/assets/images/jobs/job-2.jpg'),
  },
  {
    id: 'ab-lat-3',
    initials: 'IP',
    avatarColors: ['#C92F35', '#EB5B60'],
    title: 'TV, OOH & Digital Media Plan for Campaign',
    company: 'IPG Mediabrands',
    location: 'Lahore',
    description:
      'Need a media planner to build an integrated TV, outdoor and digital plan with reach and cost-efficiency estimates.',
    tag: 'Media Buying',
    tagColor: '#C92F35',
    tagBg: 'rgba(201, 47, 53, 0.10)',
    posted: '3 days ago',
    postedDaysAgo: 3,
    budgetShort: '70k-80k',
    budgetMinK: 85,
    budgetFull: 'PKR 85,000',
    duration: '1 Month(s)',
    validTill: '24 February',
    validTillFull: '24-February-2027',
    promoted: true,
    image: require('@/assets/images/jobs/job-3.jpg'),
  },
  {
    id: 'ab-lat-4',
    initials: 'OM',
    avatarColors: ['#C83391', '#E862B5'],
    title: 'Content Calendar & Video Scripts Across Channels',
    company: 'Orient MCL',
    location: 'Remote',
    description:
      'Looking for a strategist to create an editorial calendar, write video scripts and shape brand stories for multiple channels.',
    tag: 'Content',
    tagColor: '#C83391',
    tagBg: 'rgba(200, 51, 145, 0.12)',
    posted: '3 days ago',
    postedDaysAgo: 3,
    budgetShort: '70k-80k',
    budgetMinK: 78,
    budgetFull: 'PKR 80,000',
    duration: '3 Month(s)',
    validTill: '26 February',
    validTillFull: '26-February-2027',
    image: require('@/assets/images/jobs/job-1.jpg'),
  },
  {
    id: 'ab-lat-5',
    initials: 'ML',
    avatarColors: ['#C92F35', '#EB5B60'],
    title: 'Brand Identity & Packaging Design',
    company: 'MullenLowe Rauf',
    location: 'Karachi',
    description:
      'Need a designer to create a logo, campaign key visuals and modern packaging. Experience with FMCG brands preferred.',
    tag: 'Creative',
    tagColor: '#C92F35',
    tagBg: 'rgba(201, 47, 53, 0.10)',
    posted: '3 days ago',
    postedDaysAgo: 3,
    budgetShort: '70k-80k',
    budgetMinK: 72,
    budgetFull: 'PKR 80,000',
    duration: '2 Month(s)',
    validTill: '28 February',
    validTillFull: '28-February-2027',
    promoted: true,
    image: require('@/assets/images/jobs/job-3.jpg'),
  },
  {
    id: 'ab-lat-6',
    initials: 'NP',
    avatarColors: ['#0EA5E9', '#38BDF8'],
    title: 'Conversion Funnel Optimisation for Online Store',
    company: 'Nestlé Pakistan',
    location: 'Lahore',
    description:
      'Looking for a freelancer to run always-on performance campaigns and improve conversion rates for our flagship products.',
    tag: 'Digital Marketing',
    tagColor: '#0EA5E9',
    tagBg: 'rgba(14, 165, 233, 0.12)',
    posted: '3 days ago',
    postedDaysAgo: 3,
    budgetShort: '70k-80k',
    budgetMinK: 90,
    budgetFull: 'PKR 90,000',
    duration: '1 Month(s)',
    validTill: '05 March',
    validTillFull: '05-March-2027',
    image: require('@/assets/images/jobs/job-4.jpg'),
  },
  {
    id: 'ab-lat-7',
    initials: 'EP',
    avatarColors: ['#17B233', '#3DD45A'],
    title: 'PR & Press Outreach for Brand Launch',
    company: 'Edelman Pakistan',
    location: 'Karachi',
    description:
      'Need help with press relations, executive communications and launch activations. Prior media contacts are a plus.',
    tag: 'PR & Comms',
    tagColor: '#17B233',
    tagBg: 'rgba(23, 178, 51, 0.12)',
    posted: '3 days ago',
    postedDaysAgo: 3,
    budgetShort: '70k-80k',
    budgetMinK: 95,
    budgetFull: 'PKR 95,000',
    duration: '1 Month(s)',
    validTill: '10 March',
    validTillFull: '10-March-2027',
    image: require('@/assets/images/jobs/job-4.jpg'),
  },
];

export type AdBazaarSortOption =
  | 'default'
  | 'newest'
  | 'alpha-asc'
  | 'alpha-desc'
  | 'budget-high'
  | 'budget-low';

export const ADBAZAAR_SORT_OPTIONS: { id: AdBazaarSortOption; label: string }[] = [
  { id: 'default', label: 'Sorting' },
  { id: 'newest', label: 'Newest First' },
  { id: 'alpha-asc', label: 'Alphabetical (A–Z)' },
  { id: 'alpha-desc', label: 'Alphabetical (Z–A)' },
  { id: 'budget-high', label: 'Budget: High to Low' },
  { id: 'budget-low', label: 'Budget: Low to High' },
];

export const ADBAZAAR_LOCATION_FILTERS = ['All Locations', 'Karachi', 'Lahore', 'Remote'] as const;
export type AdBazaarLocationFilter = (typeof ADBAZAAR_LOCATION_FILTERS)[number];

export interface AdBazaarCloudCategory {
  id: string;
  label: string;
  jobsCount: string;
  color: string;
  filterKey: string;
  rotateDeg: number;
  leftPct: number;
  topPx: number;
}

export const ADBAZAAR_CATEGORY_CLOUD: AdBazaarCloudCategory[] = [
  {
    id: 'cloud-tech',
    label: 'Tech & Data',
    jobsCount: '27 Ads',
    color: '#2563EB',
    filterKey: 'Tech & Data',
    rotateDeg: -26,
    leftPct: 18,
    topPx: 22,
  },
  {
    id: 'cloud-pr',
    label: 'PR & Communications',
    jobsCount: '18 Ads',
    color: '#17B233',
    filterKey: 'PR & Comms',
    rotateDeg: 8,
    leftPct: 50,
    topPx: 30,
  },
  {
    id: 'cloud-content',
    label: 'Content & Copywriting',
    jobsCount: '18 Ads',
    color: '#C83391',
    filterKey: 'Content',
    rotateDeg: -15.7,
    leftPct: 2,
    topPx: 92,
  },
  {
    id: 'cloud-strategy',
    label: 'Strategy & Consulting',
    jobsCount: '27 Ads',
    color: '#10B981',
    filterKey: 'Strategy',
    rotateDeg: -2.1,
    leftPct: 54,
    topPx: 100,
  },
  {
    id: 'cloud-production',
    label: 'Production & Events',
    jobsCount: '18 Ads',
    color: '#F59E0B',
    filterKey: 'Production & Events',
    rotateDeg: -28,
    leftPct: 1,
    topPx: 176,
  },
  {
    id: 'cloud-digital',
    label: 'Digital Marketing',
    jobsCount: '62 Ads',
    color: '#0EA5E9',
    filterKey: 'Digital Marketing',
    rotateDeg: 36.4,
    leftPct: 44,
    topPx: 182,
  },
  {
    id: 'cloud-media',
    label: 'Media Buying & Planning',
    jobsCount: '31 Ads',
    color: '#F97316',
    filterKey: 'Media Buying',
    rotateDeg: 20.3,
    leftPct: 40,
    topPx: 262,
  },
  {
    id: 'cloud-creative',
    label: 'Creative & Design',
    jobsCount: '48 Ads',
    color: '#C92F35',
    filterKey: 'Creative',
    rotateDeg: 0,
    leftPct: 3,
    topPx: 290,
  },
];

export interface AdBazaarFreelancer {
  id: string;
  initials: string;
  name: string;
  role: string;
  rateLabel: string;
  rating: string;
  avatarColors: readonly [string, string];
  shadowColor: string;
  city: string;
  bio: string;
  completedProjects: number;
}

export const ADBAZAAR_FREELANCERS: AdBazaarFreelancer[] = [
  {
    id: 'ab-fl-1',
    initials: 'HR',
    name: 'Hamza Raza',
    role: 'Video Editor',
    rateLabel: 'from PKR 15,000',
    rating: '4.9',
    avatarColors: ['#0EA5E9', '#38BDF8'],
    shadowColor: 'rgba(14, 165, 233, 0.28)',
    city: 'Karachi',
    bio: 'Commercial editor specializing in TVCs, reels, color grading, and motion titles.',
    completedProjects: 38,
  },
  {
    id: 'ab-fl-2',
    initials: 'NF',
    name: 'Nida Fatima',
    role: 'Graphic Designer',
    rateLabel: 'from PKR 17,000',
    rating: '5',
    avatarColors: ['#C92F35', '#EB5B60'],
    shadowColor: 'rgba(201, 47, 53, 0.28)',
    city: 'Lahore',
    bio: 'Brand identity systems, campaign key visuals, and retail packaging specialist.',
    completedProjects: 54,
  },
  {
    id: 'ab-fl-3',
    initials: 'AS',
    name: 'Ali Shahid',
    role: 'SEO Specialist',
    rateLabel: 'from PKR 12,000',
    rating: '4.7',
    avatarColors: ['#14B8A6', '#2DD4BF'],
    shadowColor: 'rgba(20, 184, 166, 0.28)',
    city: 'Remote',
    bio: 'Technical SEO audits, search content architecture, and conversion optimization.',
    completedProjects: 29,
  },
  {
    id: 'ab-fl-4',
    initials: 'ZA',
    name: 'Zara Ahmed',
    role: 'Brand Strategist',
    rateLabel: 'from PKR 22,000',
    rating: '4.9',
    avatarColors: ['#D97706', '#FBBF24'],
    shadowColor: 'rgba(217, 119, 6, 0.28)',
    city: 'Islamabad',
    bio: 'Go-to-market positioning, brand messaging playbooks, and creative briefs.',
    completedProjects: 41,
  },
  {
    id: 'ab-fl-5',
    initials: 'SK',
    name: 'Saad Khan',
    role: 'Motion Designer',
    rateLabel: 'from PKR 18,500',
    rating: '4.8',
    avatarColors: ['#059669', '#34D399'],
    shadowColor: 'rgba(5, 150, 105, 0.28)',
    city: 'Karachi',
    bio: '3D product reveals, social launch loops, and interactive motion systems.',
    completedProjects: 33,
  },
];

export const toAdBazaarJobListing = (item: AdBazaarOpportunity): JobListing => ({
  id: item.id,
  title: item.title,
  category: item.tag,
  subCategory: item.company,
  duration: item.duration,
  budget: item.budgetFull,
  validTill: item.validTill,
  validTillFull: item.validTillFull,
  postedAt: item.posted === 'Today' ? 'Today' : item.posted,
  location: item.location,
  budgetShort: item.budgetShort,
  description:
    item.description ??
    `Join ${item.company} in ${item.location} for the ${item.title} opportunity in ${item.tag}.`,
  postedBy: { name: item.company },
  featured: item.featured,
  image: item.image,
});
