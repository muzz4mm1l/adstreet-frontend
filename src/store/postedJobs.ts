import { useSyncExternalStore } from 'react';
import { INITIAL_POSTED_JOBS, PostedJobItem } from '@/features/jobpost/jobPostData';

/** The user's AdBazaar listings ("My Listings"), shared by the post flow and My Profile. */
let jobs: PostedJobItem[] = INITIAL_POSTED_JOBS;
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

/** Same shape as a React state setter: pass the next list or an updater. */
export function setPostedJobs(next: PostedJobItem[] | ((prev: PostedJobItem[]) => PostedJobItem[])) {
  jobs = typeof next === 'function' ? next(jobs) : next;
  listeners.forEach((l) => l());
}

export function usePostedJobs(): PostedJobItem[] {
  return useSyncExternalStore(subscribe, () => jobs, () => jobs);
}
