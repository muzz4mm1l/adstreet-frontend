import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

export type AdProIconName = ComponentProps<typeof Ionicons>['name'];

export interface AdProCategory {
  id: string;
  title: string;
  description: string;
  icon: AdProIconName;
  accentColor: string;
  featured?: boolean;
  services: string[];
}

export const ADPRO_CATEGORIES: AdProCategory[] = [
  {
    id: 'brand-development',
    title: 'Brand Development',
    description:
      'Build a distinctive brand identity with strategic positioning, creative direction, and impactful brand experiences.',
    icon: 'ribbon-outline',
    accentColor: '#E31E24',
    featured: true,
    services: [
      'Brand Strategy & Positioning',
      'Visual Identity System',
      'Brand Guidelines & Playbook',
      'Rebranding & Brand Refresh',
      'Packaging & Retail Experience',
    ],
  },
  {
    id: 'entertainment-performance',
    title: 'Entertainment & Performance',
    description:
      'Discover exceptional entertainment and performance services to make every occasion memorable.',
    icon: 'musical-notes-outline',
    accentColor: '#9333EA',
    services: [
      'Live Bands & Vocalists',
      'Stage Performers & Hosts',
      'Comedy & Stand-Up Acts',
      'Cultural & Folk Performances',
      'Event Entertainment Direction',
    ],
  },
  {
    id: 'outdoor-advertising',
    title: 'Outdoor Advertising Services',
    description:
      'Promote your brand through impactful outdoor advertising solutions, including billboards, displays, and other public media.',
    icon: 'map-outline',
    accentColor: '#EA580C',
    services: [
      'Billboards & Hoardings',
      'Digital OOH & LED Screens',
      'Transit & Vehicle Branding',
      'Mall & Airport Displays',
      'Street Furniture & Streamers',
    ],
  },
  {
    id: 'writing-story-telling',
    title: 'Writing & Story Telling',
    description:
      'Bring ideas to life through compelling writing, creative storytelling, and engaging narratives.',
    icon: 'book-outline',
    accentColor: '#0D9488',
    services: [
      'Brand Storytelling & Manifestos',
      'Scriptwriting (TVC / DVC)',
      'Editorial & Long-Form Articles',
      'Speechwriting & Executive Comms',
      'Ghostwriting & Publications',
    ],
  },
  {
    id: 'social-media-management',
    title: 'Social Media Management',
    description:
      'Grow your online presence through strategic social media planning, content management, and audience engagement.',
    icon: 'share-social-outline',
    accentColor: '#2563EB',
    featured: true,
    services: [
      'Monthly Social Media Management',
      'Content Calendar & Strategy',
      'Community Management & Moderation',
      'Paid Social Ad Campaigns',
      'Analytics & Growth Reporting',
    ],
  },
  {
    id: 'logo-stationery-development',
    title: 'Logo and Stationery Development',
    description:
      'Create a professional brand identity with custom logos, business cards, letterheads, and branded stationery.',
    icon: 'color-wand-outline',
    accentColor: '#E11D48',
    services: [
      'Custom Logo Design',
      'Business Cards & Letterheads',
      'Envelopes & Presentation Folders',
      'Brand Collateral & Merchandise',
      'Print-Ready Stationery Kit',
    ],
  },
  {
    id: 'talent',
    title: 'Talent',
    description:
      "Find skilled individuals and creative professionals to meet your project's unique requirements.",
    icon: 'star-outline',
    accentColor: '#D97706',
    services: [
      'Commercial Models & Actors',
      'Voice-Over Artists',
      'Hosts & Presenters',
      'Stylists & Makeup Artists',
      'Specialized Creative Crew',
    ],
  },
  {
    id: 'talent-management',
    title: 'Talent Management',
    description:
      'Manage, develop, and represent creative talent through professional guidance and career opportunities.',
    icon: 'people-outline',
    accentColor: '#4F46E5',
    services: [
      'Creator & Influencer Representation',
      'Contract & Brand Deal Negotiation',
      'PR & Career Positioning',
      'Booking & Schedule Management',
      'Talent Portfolio Development',
    ],
  },
  {
    id: 'ecommerce-assistance',
    title: 'Ecommerce Assistance',
    description:
      'Simplify online selling with e-commerce solutions, store setup, product management, and digital business support.',
    icon: 'cart-outline',
    accentColor: '#059669',
    services: [
      'Shopify / WooCommerce Store Setup',
      'Product Listing & Catalog Management',
      'Conversion Rate Optimization (CRO)',
      'Payment & Logistics Integration',
      'Marketplace Management (Daraz / Amazon)',
    ],
  },
  {
    id: 'photography',
    title: 'Photography',
    description:
      "Capture powerful moments and bring your brand's vision to life through professional photography services.",
    icon: 'camera-outline',
    accentColor: '#0284C7',
    services: [
      'Product & E-Commerce Photography',
      'Fashion & Editorial Shoots',
      'Corporate & Headshot Sessions',
      'Food & Hospitality Photography',
      'Event & Activation Coverage',
    ],
  },
  {
    id: 'digital-artist',
    title: 'Digital Artist',
    description:
      'Transform creative concepts into stunning digital illustrations, artwork, and visual experiences.',
    icon: 'brush-outline',
    accentColor: '#C026D3',
    services: [
      'Custom Digital Illustrations',
      '3D Art & CGI Visuals',
      'Character & Mascot Design',
      'Concept Art & Storyboarding',
      'Motion Graphics & Visual Effects',
    ],
  },
  {
    id: 'craftsmanship',
    title: 'Craftsmanship',
    description:
      'Explore skilled craftsmanship and custom-made creations that combine creativity, quality, and precision.',
    icon: 'hammer-outline',
    accentColor: '#B45309',
    services: [
      'Bespoke Set & Prop Fabrication',
      'Custom Packaging & Gift Boxes',
      'Artisanal Decor & Installations',
      'Wood, Metal & Leather Craft',
      'Exhibition Booth Construction',
    ],
  },
  {
    id: 'technology-interactive-media',
    title: 'Technology & Interactive Media',
    description:
      'Create engaging digital experiences through innovative technology, interactive platforms, and multimedia solutions.',
    icon: 'hardware-chip-outline',
    accentColor: '#0EA5E9',
    services: [
      'AR / VR Brand Experiences',
      'Interactive Kiosks & Installations',
      'Gamified Digital Campaigns',
      'AI-Powered Creative Tools',
      'Projection Mapping & LED Shows',
    ],
  },
  {
    id: 'visual-arts',
    title: 'Visual Arts',
    description:
      'Enhance your projects with creative visual expressions, artistic concepts, and exceptional design solutions.',
    icon: 'color-palette-outline',
    accentColor: '#DC2626',
    services: [
      'Fine Art & Murals',
      'Exhibition & Gallery Curation',
      'Art Direction for Campaigns',
      'Key Visuals & Poster Design',
      'Custom Print & Mixed Media',
    ],
  },
  {
    id: 'media-agency-services',
    title: 'Media Agency Services',
    description:
      'Access comprehensive media solutions, from planning and buying to strategy, placement, and campaign execution.',
    icon: 'newspaper-outline',
    accentColor: '#1D4ED8',
    services: [
      'Media Strategy & Planning',
      'TV, Radio & Print Media Buying',
      'Programmatic & Digital Media Buying',
      'Audience Research & Reach Audits',
      'Post-Campaign Performance Analysis',
    ],
  },
  {
    id: 'event-and-activation',
    title: 'Event and Activation',
    description:
      'Create memorable brand experiences through expertly planned events, activations, and audience engagement activities.',
    icon: 'calendar-outline',
    accentColor: '#E31E24',
    services: [
      'Brand Activations & Roadshows',
      'Product Launches & Press Events',
      'Corporate Conferences & Summits',
      'Mall & Campus Pop-Ups',
      'End-to-End Event Production',
    ],
  },
  {
    id: 'copywriting-and-content',
    title: 'Copywriting and Content',
    description:
      'Communicate your message effectively with persuasive copywriting and high-quality content tailored to your audience.',
    icon: 'create-outline',
    accentColor: '#7C3AED',
    services: [
      'Ad Copy & Taglines',
      'Website & Landing Page Copy',
      'SEO Blogs & Thought Leadership',
      'Email & CRM Campaigns',
      'Company Profiles & Brochures',
    ],
  },
  {
    id: 'content-creator',
    title: 'Content Creator',
    description:
      'Connect with creative content producers who craft engaging visuals, videos, and digital stories for your brand.',
    icon: 'sparkles-outline',
    accentColor: '#EC4899',
    services: [
      'Short-Form Reels & TikTok Videos',
      'UGC (User-Generated Content)',
      'Influencer Collaborations',
      'Podcast & YouTube Content',
      'Lifestyle & Product Storytelling',
    ],
  },
  {
    id: 'advertising-and-marketing',
    title: 'Advertising and Marketing',
    description:
      'Elevate your brand with strategic advertising and marketing solutions designed to increase visibility and drive growth.',
    icon: 'megaphone-outline',
    accentColor: '#E31E24',
    featured: true,
    services: [
      '360° Advertising Campaigns',
      'Go-To-Market (GTM) Strategy',
      'Performance & Growth Marketing',
      'BTL & Trade Marketing',
      'Market Research & Consumer Insights',
    ],
  },
  {
    id: 'app-and-website-development',
    title: 'App and Website Development',
    description:
      'Build powerful digital platforms with customized website and mobile application development solutions.',
    icon: 'phone-portrait-outline',
    accentColor: '#0F766E',
    services: [
      'iOS & Android Mobile Apps',
      'Custom Web Applications',
      'Corporate & Portfolio Websites',
      'UI/UX Design & Prototyping',
      'Maintenance, QA & Cloud Hosting',
    ],
  },
  {
    id: 'education-in-arts',
    title: 'Education In Arts',
    description:
      'Discover art education, creative training, and learning opportunities designed to inspire and develop artistic talent.',
    icon: 'school-outline',
    accentColor: '#6366F1',
    services: [
      'Creative Workshops & Bootcamps',
      'Design & Film Mentorship',
      'Corporate Creative Training',
      'Curriculum & Course Development',
      'Art & Design Portfolio Coaching',
    ],
  },
  {
    id: 'campaign-development',
    title: 'Campaign Development',
    description:
      'Turn marketing objectives into impactful campaigns through strategic planning, creative concepts, and execution.',
    icon: 'rocket-outline',
    accentColor: '#EA580C',
    services: [
      'Big Idea & Creative Concepting',
      'Integrated Seasonal Campaigns',
      'Launch & Teaser Rollouts',
      'Cross-Channel Asset Production',
      'Campaign Tracking & Optimization',
    ],
  },
  {
    id: 'content-productions',
    title: 'Content Productions',
    description:
      'Produce high-quality creative content, from concept development to filming, editing, and final delivery.',
    icon: 'videocam-outline',
    accentColor: '#BE123C',
    services: [
      'TVC & DVC Commercial Production',
      'Corporate & Brand Films',
      'Product Demo & Explainer Videos',
      'Post-Production, Grading & VFX',
      'Studio & Location Filming',
    ],
  },
  {
    id: 'line-production',
    title: 'Line Production',
    description:
      'Get professional production coordination, budgeting, scheduling, and on-ground support for your projects.',
    icon: 'clipboard-outline',
    accentColor: '#475569',
    services: [
      'Production Budgeting & Scheduling',
      'Location Scouting & Permits',
      'Crew & Equipment Logistics',
      'Casting & Talent Coordination',
      'On-Set Operations & Management',
    ],
  },
  {
    id: 'digital-agency-services',
    title: 'Digital Agency Services',
    description:
      'Accelerate your digital growth with integrated creative, marketing, branding, and technology solutions.',
    icon: 'globe-outline',
    accentColor: '#2563EB',
    services: [
      'Full-Funnel Digital Strategy',
      'SEO & SEM (Google Ads)',
      'Digital Creative & Banner Suites',
      'CRM, Automation & Analytics',
      'Retainer Digital Account Management',
    ],
  },
  {
    id: 'pitch-agency-selection',
    title: 'Pitch / Agency Selection Assistance',
    description:
      'Find the right creative partner with expert support in agency research, pitch management, and selection.',
    icon: 'briefcase-outline',
    accentColor: '#334155',
    services: [
      'RFP & Creative Brief Drafting',
      'Agency Shortlisting & Vetting',
      'Pitch Process Management',
      'Commercial & Scope Benchmarking',
      'Contract & Retainer Advisory',
    ],
  },
  {
    id: 'fashion-textile-production',
    title: 'Fashion and Textile Production',
    description:
      'Bring fashion concepts to life through professional garment manufacturing, textile development, and production services.',
    icon: 'shirt-outline',
    accentColor: '#DB2777',
    services: [
      'Fabric Sourcing & Textile Development',
      'Sampling & Pattern Making',
      'Small-Batch & Bulk Manufacturing',
      'Branded Apparel & Merchandising',
      'Fashion Lookbook & Production Support',
    ],
  },
  {
    id: 'music-sound-production',
    title: 'Music & Sound Production',
    description:
      'Enhance your projects with professional music composition, sound design, recording, and audio production.',
    icon: 'headset-outline',
    accentColor: '#7C3AED',
    services: [
      'Original Jingles & Brand Anthems',
      'Background Score & Composition',
      'Sound Design & Foley',
      'Voice-Over Recording & Mixing',
      'Podcast Audio Mastering',
    ],
  },
  {
    id: 'documentaries',
    title: 'Documentaries',
    description:
      'Tell meaningful real-life stories through compelling documentary research, filming, and production.',
    icon: 'film-outline',
    accentColor: '#0F172A',
    services: [
      'Documentary Research & Treatment',
      'Impact & NGO Storytelling Films',
      'Brand Heritage Documentaries',
      'Field Filming & Interviews',
      'Documentary Editing & Distribution Prep',
    ],
  },
  {
    id: 'copy-content-other-languages',
    title: 'Copy and Content – Other Languages',
    description:
      'Reach diverse audiences with professional copywriting, translation, and content creation in multiple languages.',
    icon: 'language-outline',
    accentColor: '#0891B2',
    services: [
      'Urdu Copywriting & Transcreation',
      'Regional Languages (Punjabi, Sindhi, Pashto)',
      'Arabic & MENA Localization',
      'Subtitling & Script Adaptation',
      'Multilingual Campaign Localization',
    ],
  },
];

export const ADPRO_MONTHS = [
  { label: 'Jan', value: 1 },
  { label: 'Feb', value: 2 },
  { label: 'Mar', value: 3 },
  { label: 'Apr', value: 4 },
  { label: 'May', value: 5 },
  { label: 'Jun', value: 6 },
  { label: 'Jul', value: 7 },
  { label: 'Aug', value: 8 },
  { label: 'Sep', value: 9 },
  { label: 'Oct', value: 10 },
  { label: 'Nov', value: 11 },
  { label: 'Dec', value: 12 },
] as const;

export const ADPRO_YEARS = ['2026', '2027', '2028', '2029', '2030'] as const;

export function getDaysInMonth(month: number, year: number): string[] {
  const count = new Date(year, month, 0).getDate();
  return Array.from({ length: count }, (_, idx) => String(idx + 1).padStart(2, '0'));
}
