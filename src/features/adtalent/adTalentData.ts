export type AdTalentWorkMode = 'On-site' | 'Hybrid' | 'Remote';
export type AdTalentJobType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship';

export interface AdTalentJob {
  id: string;
  title: string;
  company: string;
  initials: string;
  avatarColors: readonly [string, string];
  location: string;
  workMode: AdTalentWorkMode;
  type: AdTalentJobType;
  /** Shown on cards, e.g. "PKR 120k – 160k a month". */
  salary: string;
  category: string;
  /** One of the AdBazaar category ids (same category list as AdBazaar). */
  categoryId: string;
  experience: string;
  posted: string;
  postedDaysAgo: number;
  applicants: number;
  /** AdCoins charged to apply. */
  coinCost: number;
  urgent?: boolean;
  /** Shows the amber "Featured" badge and ranks above regular jobs. */
  featured?: boolean;
  /** Shows the purple "Paid Promotion" badge and ranks first. */
  promoted?: boolean;
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
}

export const ADTALENT_BLUE: readonly [string, string] = ['#2557D6', '#173A9E'];

export const ADTALENT_LOCATIONS = ['All', 'Karachi', 'Lahore', 'Islamabad', 'Remote'] as const;
export type AdTalentLocation = (typeof ADTALENT_LOCATIONS)[number];

const AV: readonly [string, string] = ['#2557D6', '#5B86F0'];
const AV2: readonly [string, string] = ['#D34E53', '#E4898C'];
const AV3: readonly [string, string] = ['#0E9F6E', '#4CC9A0'];

export const ADTALENT_JOBS: AdTalentJob[] = [
  {
    id: 'at-1',
    featured: true,
    categoryId: 'writing-storytelling',
    title: 'Senior Copywriter',
    company: 'Grey Advertising',
    initials: 'GA',
    avatarColors: AV2,
    location: 'Karachi',
    workMode: 'Hybrid',
    type: 'Full-time',
    salary: 'PKR 120k – 160k a month',
    category: 'Creative',
    experience: '4+ years',
    posted: '1 day ago',
    postedDaysAgo: 1,
    applicants: 24,
    coinCost: 12,
    urgent: true,
    description:
      'Join our creative team to write big ideas for TV, digital and social campaigns for some of Pakistan’s best-known brands.',
    responsibilities: [
      'Concept and write campaigns across TV, digital, print and social.',
      'Work with art directors to turn briefs into finished ideas.',
      'Present ideas to clients and refine them with feedback.',
      'Mentor junior writers and keep the brand voice consistent.',
    ],
    requirements: [
      'At least 4 years of agency copywriting experience.',
      'Strong portfolio in English and Urdu.',
      'Comfortable working to tight deadlines.',
    ],
    benefits: ['Medical insurance', 'Annual bonus', 'Flexible hours', 'Learning budget'],
  },
  {
    id: 'at-2',
    promoted: true,
    categoryId: 'media-houses',
    title: 'Media Planner',
    company: 'IPG Mediabrands',
    initials: 'IP',
    avatarColors: AV,
    location: 'Lahore',
    workMode: 'On-site',
    type: 'Full-time',
    salary: 'PKR 90k – 130k a month',
    category: 'Media',
    experience: '2+ years',
    posted: '2 days ago',
    postedDaysAgo: 2,
    applicants: 41,
    coinCost: 16,
    description:
      'Plan and optimise integrated TV, outdoor and digital media buys for FMCG and telecom clients.',
    responsibilities: [
      'Build media plans with reach and frequency estimates.',
      'Negotiate with channels and track delivery.',
      'Prepare post-campaign reports for clients.',
    ],
    requirements: [
      'Experience with media planning tools.',
      'Good with numbers and spreadsheets.',
      'Clear written and spoken communication.',
    ],
    benefits: ['Medical insurance', 'Provident fund', 'Performance bonus'],
  },
  {
    id: 'at-3',
    featured: true,
    categoryId: 'design-house',
    title: 'Graphic Designer',
    company: 'Orient McCann',
    initials: 'OM',
    avatarColors: AV3,
    location: 'Karachi',
    workMode: 'On-site',
    type: 'Full-time',
    salary: 'PKR 70k – 95k a month',
    category: 'Design',
    experience: '2+ years',
    posted: '3 days ago',
    postedDaysAgo: 3,
    applicants: 58,
    coinCost: 18,
    description:
      'Design campaign key visuals, social posts and brand collateral from concept to final artwork.',
    responsibilities: [
      'Create layouts for print, digital and outdoor.',
      'Adapt campaign visuals to multiple formats.',
      'Prepare print-ready and web-ready files.',
    ],
    requirements: [
      'Proficiency in Photoshop, Illustrator and Figma.',
      'A portfolio showing branding and campaign work.',
    ],
    benefits: ['Medical insurance', 'Lunch allowance'],
  },
  {
    id: 'at-4',
    categoryId: 'influencers',
    title: 'Social Media Manager',
    company: 'Inbox Business Technologies',
    initials: 'IB',
    avatarColors: AV2,
    location: 'Remote',
    workMode: 'Remote',
    type: 'Full-time',
    salary: 'PKR 100k – 140k a month',
    category: 'Digital',
    experience: '3+ years',
    posted: '4 days ago',
    postedDaysAgo: 4,
    applicants: 33,
    coinCost: 10,
    description:
      'Lead daily social storytelling, creator collaborations and community growth for a portfolio of consumer brands.',
    responsibilities: [
      'Plan monthly content calendars.',
      'Manage creators and influencer partnerships.',
      'Report on growth, reach and engagement.',
    ],
    requirements: [
      'Proven record growing brand social accounts.',
      'Knowledge of Meta, TikTok and LinkedIn tools.',
    ],
    benefits: ['Work from anywhere', 'Medical insurance', 'Equipment allowance'],
  },
  {
    id: 'at-5',
    promoted: true,
    categoryId: 'ad-agencies',
    title: 'Account Manager',
    company: 'MullenLowe Rauf',
    initials: 'ML',
    avatarColors: AV,
    location: 'Islamabad',
    workMode: 'Hybrid',
    type: 'Full-time',
    salary: 'PKR 110k – 150k a month',
    category: 'Client Servicing',
    experience: '3+ years',
    posted: '5 days ago',
    postedDaysAgo: 5,
    applicants: 19,
    coinCost: 14,
    description:
      'Be the day-to-day link between our clients and creative teams, keeping projects on time and on brief.',
    responsibilities: [
      'Own client relationships and timelines.',
      'Write clear briefs and manage approvals.',
      'Track budgets and prepare invoices.',
    ],
    requirements: [
      'Agency or brand-side client servicing experience.',
      'Excellent organisation and communication.',
    ],
    benefits: ['Medical insurance', 'Annual bonus', 'Hybrid schedule'],
  },
  {
    id: 'at-6',
    featured: true,
    categoryId: 'production-houses',
    title: 'Video Editor',
    company: 'Orient MCL',
    initials: 'OC',
    avatarColors: AV3,
    location: 'Lahore',
    workMode: 'On-site',
    type: 'Contract',
    salary: 'PKR 60k – 85k a month',
    category: 'Production',
    experience: '1+ years',
    posted: '1 week ago',
    postedDaysAgo: 7,
    applicants: 27,
    coinCost: 20,
    description:
      'Edit short-form and long-form videos for digital campaigns, from rough cut to final delivery.',
    responsibilities: [
      'Edit and colour-grade campaign videos.',
      'Add motion graphics, titles and sound.',
      'Export for every platform format.',
    ],
    requirements: [
      'Experience with Premiere Pro or DaVinci Resolve.',
      'A reel of recent work.',
    ],
    benefits: ['6-month contract with extension option', 'Equipment provided'],
  },
  {
    id: 'at-7',
    categoryId: 'digital-agencies',
    title: 'Digital Marketing Intern',
    company: 'Nestlé Pakistan',
    initials: 'NP',
    avatarColors: AV2,
    location: 'Lahore',
    workMode: 'Hybrid',
    type: 'Internship',
    salary: 'PKR 35k – 45k a month',
    category: 'Digital',
    experience: 'Fresh graduate',
    posted: '1 week ago',
    postedDaysAgo: 8,
    applicants: 112,
    coinCost: 12,
    description:
      'Learn performance marketing, SEO and analytics while supporting live campaigns for flagship brands.',
    responsibilities: [
      'Help set up and monitor ad campaigns.',
      'Collect weekly performance data.',
      'Support the content and SEO team.',
    ],
    requirements: [
      'Recent graduate in marketing, media or business.',
      'Eager to learn and comfortable with spreadsheets.',
    ],
    benefits: ['Certificate', 'Mentorship', 'Chance of a full-time offer'],
  },
  {
    id: 'at-8',
    categoryId: 'ad-agencies',
    title: 'Brand Manager',
    company: 'Telenor Pakistan',
    initials: 'TP',
    avatarColors: AV,
    location: 'Islamabad',
    workMode: 'On-site',
    type: 'Full-time',
    salary: 'PKR 220k – 300k a month',
    category: 'Strategy',
    experience: '6+ years',
    posted: '2 weeks ago',
    postedDaysAgo: 14,
    applicants: 15,
    coinCost: 16,
    description:
      'Own brand strategy and national campaigns, working across agencies, media and product teams.',
    responsibilities: [
      'Define brand positioning and the yearly campaign plan.',
      'Brief and manage creative and media agencies.',
      'Own brand health tracking and budgets.',
    ],
    requirements: [
      'Six or more years in brand management.',
      'Telecom or FMCG experience preferred.',
    ],
    benefits: ['Medical insurance', 'Annual bonus', 'Car allowance', 'Provident fund'],
  },
];
