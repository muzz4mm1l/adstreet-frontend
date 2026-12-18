import React, { useCallback, useEffect, useState } from 'react';
import { playSound } from '@/store/sound';
import { StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInLeft,
  FadeInRight,
  FadeOut,
  FadeOutLeft,
  FadeOutRight,
  useReducedMotion,
} from 'react-native-reanimated';
import {
  BackSource,
  SwipeBackContainer,
  SwipeBackHandle,
} from '@/components/navigation/SwipeBackContainer';
import { useAppTheme } from '@/theme/useAppTheme';
import { formatValidTillDate } from './CalendarPickerSheet';
import { JobPreviewView } from './JobPreviewView';
import { MyListingsView } from './MyListingsView';
import { PostJobFormView } from './PostJobFormView';
import { POST_AD_COST } from './PostCostPill';
import { appToast } from '@/lib/toast';
import { getAdCoinBalance, spendAdCoins } from '@/features/wallet/walletData';
import { AdDetailsView } from './AdDetailsView';
import { ProposalDetailsView } from './ProposalDetailsView';
import { setPostedJobs, usePostedJobs } from '@/store/postedJobs';
import {
  AdProposal,
  JobPostDraft,
  ProposalStatus,
  PostedJobItem,
  makeCompanyInitials,
} from './jobPostData';

export type JobPostScreenKey = 'form' | 'preview' | 'listings' | 'ad' | 'proposal';

interface PostJobFlowProps {
  initialScreen?: JobPostScreenKey;
  /** Changes every time the + tab is tapped: jump back to the Post an Ad form from anywhere. */
  resetToken?: number;
  onClose: () => void;
  onOpenMenu: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  /** What shows underneath while the first screen slides away (instead of the Home tab). */
  renderRootPrevious?: () => React.ReactNode;
}

const createEmptyDraft = (): JobPostDraft => ({
  title: '',
  company: '',
  category: '',
  duration: '',
  location: 'Karachi',
  budget: '',
  validTillDate: '',
  description: '',
  photoUri: null,
  featured: false,
});

const AVATAR_PALETTES: readonly (readonly [string, string])[] = [
  ['#EC2029', '#781016'],
  ['#1E293B', '#0F172A'],
  ['#2563EB', '#1E3A8A'],
  ['#0D9488', '#115E59'],
];

/**
 * Orchestrates the AdBazaar "+" Add a Job Post flow:
 * Post a Job -> Job Preview -> My Listings -> Ad details (info + proposals).
 */
export const PostJobFlow: React.FC<PostJobFlowProps> = ({
  initialScreen = 'form',
  resetToken,
  onClose,
  renderRootPrevious,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const reduceMotion = useReducedMotion();

  const [screen, setScreen] = useState<JobPostScreenKey>(initialScreen);
  const [history, setHistory] = useState<JobPostScreenKey[]>([]);
  const [navDir, setNavDir] = useState<'forward' | 'back'>('forward');
  // True when the swipe container already played the slide: swap screens with no own animation.
  const [instant, setInstant] = useState(false);
  const swipeRef = React.useRef<SwipeBackHandle>(null);
  const theme = useAppTheme();

  const [draft, setDraft] = useState<JobPostDraft>(createEmptyDraft);
  const jobs = usePostedJobs();
  const setJobs = setPostedJobs;
  const [selectedAdId, setSelectedAdId] = useState<string | null>(null);
  const [selectedProposal, setSelectedProposal] = useState<AdProposal | null>(null);
  const [proposalStatuses, setProposalStatuses] = useState<Record<string, ProposalStatus>>({});
  const [justPublishedId, setJustPublishedId] = useState<string | null>(null);

  const lastReset = React.useRef(resetToken);
  useEffect(() => {
    if (resetToken === lastReset.current) return;
    lastReset.current = resetToken;
    setNavDir('back');
    setInstant(false);
    setHistory([]);
    setDraft(createEmptyDraft());
    setScreen('form');
  }, [resetToken]);

  const navigateForward = useCallback(
    (next: JobPostScreenKey) => {
      setNavDir('forward');
      setInstant(false);
      setHistory((prev) => [...prev, screen]);
      setScreen(next);
    },
    [screen],
  );

  const navigateBack = useCallback(
    (slid = false) => {
      setNavDir('back');
      setInstant(slid);
      if (history.length > 0) {
        const target = history[history.length - 1];
        setHistory((prev) => prev.slice(0, -1));
        setScreen(target);
        return;
      }
      onClose();
    },
    [history, onClose],
  );

  // Header button / hardware back / edge swipe all go through the container's slide.
  const goBack = useCallback(() => {
    if (swipeRef.current) swipeRef.current.goBack();
    else navigateBack(false);
  }, [navigateBack]);

  const handleContainerBack = useCallback(
    (_source: BackSource, slid: boolean) => navigateBack(slid),
    [navigateBack],
  );

  const handlePublishJob = useCallback(() => {
    // Publishing a new ad costs AdCoins (editing an existing one is free).
    if (!draft.id && !spendAdCoins(POST_AD_COST, `Posted ad: ${draft.title.trim() || 'New ad'}`)) {
      appToast.warning(
        'Insufficient AdCoins',
        `You need ${POST_AD_COST - getAdCoinBalance()} more AdCoins to post this ad. Top up from My Wallet.`,
      );
      return;
    }
    playSound('success');
    const cleanTitle = draft.title.trim() || 'Senior Designer';
    const cleanCompany = draft.company.trim() || 'Grey Advertising';
    const cleanLocation = draft.location.trim() || 'Karachi';
    const cleanBudget = draft.budget.trim() || '70k-80k';
    const cleanCategory = draft.category.trim() || 'Creative';
    const cleanValidTill = draft.validTillDate.trim() || '26-Sep-2026';
    const cleanDescription =
      draft.description.trim() ||
      'Lead campaign creative direction, visual storytelling, and client pitch decks.';

    if (draft.id) {
      setJobs((prev) =>
        prev.map((item) =>
          item.id === draft.id
            ? {
                ...item,
                initials: makeCompanyInitials(cleanCompany),
                title: cleanTitle,
                company: cleanCompany,
                location: cleanLocation,
                category: cleanCategory,
                budget: cleanBudget,
                validTillDate: cleanValidTill,
                description: cleanDescription,
                photoUri: draft.photoUri,
                status: 'Active',
              }
            : item,
        ),
      );
      setJustPublishedId(draft.id);
    } else {
      const newId = `job-${Date.now()}`;
      const palette = AVATAR_PALETTES[jobs.length % AVATAR_PALETTES.length];
      const created: PostedJobItem = {
        id: newId,
        initials: makeCompanyInitials(cleanCompany),
        avatarColors: palette,
        title: cleanTitle,
        company: cleanCompany,
        location: cleanLocation,
        category: cleanCategory,
        postedLabel: 'Just now',
        budget: cleanBudget,
        validTillDate: cleanValidTill,
        description: cleanDescription,
        status: 'Active',
        photoUri: draft.photoUri,
      };
      setJobs((prev) => [created, ...prev]);
      setJustPublishedId(newId);
    }

    setDraft(createEmptyDraft());
    setNavDir('forward');
    setInstant(false);
    setHistory(['form']);
    setScreen('listings');
  }, [draft, jobs.length]);

  const handleEditJobFromList = useCallback((job: PostedJobItem) => {
    setDraft({
      id: job.id,
      title: job.title,
      company: job.company,
      category: job.category,
      duration: '2 Month(s)',
      location: job.location,
      budget: job.budget,
      validTillDate: job.validTillDate,
      description: job.description,
      photoUri: job.photoUri ?? null,
    });
    setNavDir('back');
    setInstant(false);
    setHistory(['listings']);
    setScreen('form');
  }, []);

  const handleCloseJob = useCallback((id: string) => {
    setJobs((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'Closed' } : item)),
    );
  }, []);

  const handleRenewJob = useCallback((id: string) => {
    setJobs((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: 'Active', postedLabel: 'Renewed today' }
          : item,
      ),
    );
  }, []);

  const handleCreateNewJob = useCallback(() => {
    setDraft(createEmptyDraft());
    setJustPublishedId(null);
    setNavDir('back');
    setInstant(false);
    setHistory([]);
    setScreen('form');
  }, []);

  const selectedJob = jobs.find((j) => j.id === selectedAdId) ?? null;

  const enteringAnim =
    instant
      ? undefined
      : reduceMotion
        ? FadeIn.duration(120)
        : (navDir === 'forward' ? FadeInRight : FadeInLeft).duration(220);

  const exitingAnim =
    instant
      ? undefined
      : reduceMotion
        ? FadeOut.duration(120)
        : (navDir === 'forward' ? FadeOutLeft : FadeOutRight).duration(180);

  const renderScreen = (key: JobPostScreenKey) => {
    switch (key) {
      case 'form':
        return (
          <PostJobFormView
            draft={draft}
            isEditing={Boolean(draft.id)}
            onChangeDraft={setDraft}
            onReviewJob={() => navigateForward('preview')}
            onBack={goBack}
            onOpenMyListings={() => navigateForward('listings')}
            onOpenMenu={onOpenMenu}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
          />
        );
      case 'preview':
        return (
          <JobPreviewView
            draft={draft}
            onEdit={goBack}
            onPublish={handlePublishJob}
            onOpenMenu={onOpenMenu}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
          />
        );
      case 'listings':
        return (
          <MyListingsView
            jobs={jobs}
            justPublishedId={justPublishedId}
            onEditJob={handleEditJobFromList}
            onCloseJob={handleCloseJob}
            onRenewJob={handleRenewJob}
            onCreateNewJob={handleCreateNewJob}
            onOpenAd={(job) => {
              setSelectedAdId(job.id);
              navigateForward('ad');
            }}
            onOpenMenu={onOpenMenu}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
          />
        );
      case 'ad':
        return selectedJob ? (
          <AdDetailsView
            job={selectedJob}
            onBack={goBack}
            onEdit={handleEditJobFromList}
            statusOverrides={proposalStatuses}
            onOpenProposal={(p) => {
              setSelectedProposal(p);
              navigateForward('proposal');
            }}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
          />
        ) : null;
      case 'proposal':
        return selectedProposal ? (
          <ProposalDetailsView
            proposal={selectedProposal}
            status={proposalStatuses[selectedProposal.id] ?? selectedProposal.status}
            onSetStatus={(id, status) => setProposalStatuses((prev) => ({ ...prev, [id]: status }))}
            onBack={goBack}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
          />
        ) : null;
    }
  };

  const previousKey = history.length > 0 ? history[history.length - 1] : null;

  return (
    <SwipeBackContainer
      ref={swipeRef}
      onBack={handleContainerBack}
      backgroundColor={theme.canvas}
      resetKey={`${screen}-${history.length}`}
      previousMounted={!previousKey && !renderRootPrevious}
      renderPrevious={
        previousKey ? () => renderScreen(previousKey) : (renderRootPrevious ?? (() => null))
      }>
      <View style={styles.root}>
        <Animated.View
          key={`jobpost-${screen}`}
          entering={enteringAnim}
          exiting={exitingAnim}
          style={styles.stage}>
          {renderScreen(screen)}
        </Animated.View>
      </View>
    </SwipeBackContainer>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  stage: {
    flex: 1,
  },
});
