import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { POPULAR_JOBS, type JobListing } from '@/features/adbazaar/PopularJobs';

/** Workflow stages a proposal moves through (right-hand side of the Job Provider flow). */
export type ProposalStatus = 'sent' | 'reviewing' | 'hired' | 'completed';

export interface Proposal {
  id: string;
  job: JobListing;
  /** Proposal fields: Ad Name (job.title), Budget (PKR), Status, Proposal Content. */
  message: string;
  budget: string;
  status: ProposalStatus;
  sentLabel: string;
}

export interface ProviderProject {
  id: string;
  title: string;
  note: string;
}

export interface ProviderProfile {
  name: string;
  headline: string;
  skills: string[];
  experienceYears: string;
  about: string;
  projects: ProviderProject[];
  rating: number; // 0..5, shown to Job Seekers when they check a provider's work
  reviews: number;
}

const PROFILE_KEY = 'adstreet.providerProfile';

let profile: ProviderProfile = {
  name: '',
  headline: '',
  skills: [],
  experienceYears: '',
  about: '',
  projects: [],
  rating: 0,
  reviews: 0,
};
// Sample history so My Projects has current and past work to show: one job in progress, two finished.
const seed = (idx: number, status: ProposalStatus, budget: string, sentLabel: string): Proposal[] => {
  const job = POPULAR_JOBS[idx];
  return job
    ? [
        {
          id: `prop-${job.id}-seed`,
          job,
          message: 'Sample proposal',
          budget,
          status,
          sentLabel,
        },
      ]
    : [];
};
let proposals: Proposal[] = [
  ...seed(2, 'hired', '65000', '1 week ago'),
  ...seed(3, 'completed', '48000', '2 months ago'),
  ...seed(4, 'completed', '30000', '4 months ago'),
];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

export function updateProviderProfile(patch: Partial<ProviderProfile>) {
  profile = { ...profile, ...patch };
  emit();
  AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile)).catch(() => {});
}

export async function loadProviderProfile(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_KEY);
    if (raw) {
      profile = { ...profile, ...JSON.parse(raw) };
      emit();
    }
  } catch {
    // keep defaults
  }
}

/** "Give Proposal": called when a Job Provider submits the Apply form. */
export function addProposal(job: JobListing, message: string, budget: string) {
  if (proposals.some((p) => p.job.id === job.id)) return;
  proposals = [
    {
      id: `prop-${job.id}-${proposals.length + 1}`,
      job,
      message,
      budget,
      status: 'sent',
      sentLabel: 'Just now',
    },
    ...proposals,
  ];
  emit();
}

export function hasProposalFor(jobId: string) {
  return proposals.some((p) => p.job.id === jobId);
}

export function setProposalStatus(id: string, status: ProposalStatus) {
  proposals = proposals.map((p) => (p.id === id ? { ...p, status } : p));
  emit();
}

export function useProviderProfile(): ProviderProfile {
  return useSyncExternalStore(subscribe, () => profile, () => profile);
}

export function useProposals(): Proposal[] {
  return useSyncExternalStore(subscribe, () => proposals, () => proposals);
}
