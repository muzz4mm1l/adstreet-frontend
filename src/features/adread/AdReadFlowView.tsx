import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import {
  BackSource,
  SwipeBackContainer,
  SwipeBackHandle,
} from '@/components/navigation/SwipeBackContainer';
import { setHomeMenuOpen } from '@/store/homeMenu';
import { setOpenSearchHandler } from '@/store/navActions';
import { useAppTheme } from '@/theme/useAppTheme';
import { ADREAD_PALETTE, AdReadEpisode, useAdReadStore } from './adReadData';
import { AdReadHubView } from './AdReadHubView';
import { AddCompanyModal } from './AdReadParts';
import { AdReadPlayerView } from './AdReadPlayerView';
import { AdReadThreadView } from './AdReadThreadView';

export type AdReadStep = 'hub' | 'player' | 'thread';

interface AdReadFlowViewProps {
  onOpenNotifications?: () => void;
  initialStep?: AdReadStep;
  /** Opens straight on this episode (used by Home deep links). */
  initialEpisodeId?: string;
  onBack: () => void;
  onStepChange?: (step: AdReadStep) => void;
  onOpenSearch?: () => void;
  renderPreviousScreen?: () => React.ReactNode;
}

/**
 * Complete AdRead module flow implementing Figma nodes 269:155, 270:654, and 338:3109:
 * Hub -> Episode Player (Description / Transcript) -> Q&A Thread.
 */
export const AdReadFlowView: React.FC<AdReadFlowViewProps> = ({
  initialStep = 'hub',
  initialEpisodeId,
  onBack,
  onOpenNotifications,
  onStepChange,
  onOpenSearch,
  renderPreviousScreen,
}) => {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion() ?? false;
  const swipeBackRef = useRef<SwipeBackHandle>(null);
  const { episodes } = useAdReadStore();

  const [step, setStep] = useState<AdReadStep>(initialStep);
  const [history, setHistory] = useState<AdReadStep[]>([]);
  const [navDir, setNavDir] = useState<'forward' | 'back'>('forward');
  const [instant, setInstant] = useState(false);
  const exitingRef = useRef(false);

  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string>(
    episodes.find((e) => e.id === initialEpisodeId)?.id ?? episodes[0].id,
  );
  const [companyModalOpen, setCompanyModalOpen] = useState(false);

  const selectedEpisode =
    episodes.find((e) => e.id === selectedEpisodeId) ?? episodes[0];

  useEffect(() => {
    onStepChange?.(step);
  }, [step, onStepChange]);

  const navigateForward = useCallback(
    (next: AdReadStep) => {
      if (next === step) return;
      setNavDir('forward');
      setInstant(false);
      setHistory((prev) => [...prev, step]);
      setStep(next);
    },
    [step],
  );

  const previousStep: AdReadStep | null =
    history.length > 0 ? history[history.length - 1] : step !== 'hub' ? 'hub' : null;

  const navigateBack = useCallback(
    (slid = false) => {
      setNavDir('back');
      setInstant(slid);
      if (history.length > 0) {
        const target = history[history.length - 1];
        setHistory((prev) => prev.slice(0, -1));
        setStep(target);
        return;
      }
      if (step !== 'hub') {
        setStep('hub');
        return;
      }
      onBack();
    },
    [history, onBack, step],
  );

  const goBack = useCallback(() => {
    if (swipeBackRef.current) swipeBackRef.current.goBack();
    else navigateBack(false);
  }, [navigateBack]);

  const handleContainerBack = useCallback(
    (_source: BackSource, slid: boolean) => {
      if (exitingRef.current) {
        exitingRef.current = false;
        onBack();
        return;
      }
      navigateBack(slid);
    },
    [navigateBack, onBack],
  );

  const handleExitToHome = useCallback(() => {
    exitingRef.current = true;
    if (swipeBackRef.current) swipeBackRef.current.goBack();
    else onBack();
  }, [onBack]);

  const handleOpenMenu = useCallback(() => {
    setHomeMenuOpen(true);
  }, []);

  useEffect(() => {
    if (!onOpenSearch) return;
    setOpenSearchHandler(() => onOpenSearch);
    return () => setOpenSearchHandler(null);
  }, [onOpenSearch]);

  const handleOpenEpisode = useCallback(
    (ep: AdReadEpisode) => {
      setSelectedEpisodeId(ep.id);
      navigateForward('player');
    },
    [navigateForward],
  );

  const handleOpenThread = useCallback(
    (ep: AdReadEpisode) => {
      setSelectedEpisodeId(ep.id);
      navigateForward('thread');
    },
    [navigateForward],
  );

  const renderStepNode = (target: AdReadStep) => {
    switch (target) {
      case 'hub':
        return (
          <AdReadHubView
            onBack={goBack}
            onOpenNotifications={onOpenNotifications}
            onSelectEpisode={handleOpenEpisode}
            onOpenThread={handleOpenThread}
            onOpenAddCompany={() => setCompanyModalOpen(true)}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
          />
        );
      case 'player':
        return (
          <AdReadPlayerView
            episode={selectedEpisode}
            onBack={goBack}
            onOpenDiscussion={() => navigateForward('thread')}
            onOpenAddCompany={() => setCompanyModalOpen(true)}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
          />
        );
      case 'thread':
        return (
          <AdReadThreadView
            episode={selectedEpisode}
            onBack={goBack}
            onOpenPlayer={() => navigateForward('player')}
            onOpenAddCompany={() => setCompanyModalOpen(true)}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
          />
        );
    }
  };

  // Under the sliding page: the previous step, or Home when leaving the module.
  const renderUnderneath = () =>
    previousStep && !exitingRef.current ? renderStepNode(previousStep) : renderPreviousScreen?.();

  const enteringAnim = instant
    ? undefined
    : reduceMotion
      ? FadeIn.duration(180)
      : navDir === 'back'
        ? FadeInLeft.duration(260)
        : FadeInRight.duration(280);

  const exitingAnim = instant
    ? undefined
    : reduceMotion
      ? FadeOut.duration(160)
      : navDir === 'back'
        ? FadeOutRight.duration(200)
        : FadeOutLeft.duration(200);

  const bg = theme.scheme === 'dark' ? theme.canvas : ADREAD_PALETTE.lightCanvas;

  return (
    <SwipeBackContainer
      ref={swipeBackRef}
      onBack={handleContainerBack}
      resetKey={`${step}-${history.length}`}
      backgroundColor={bg}
      renderPrevious={renderUnderneath}
      previousMounted={!previousStep}>
      <View style={[styles.container, { backgroundColor: bg }]}>
        <ScreenStatusBar style={theme.statusBar} />
        <Animated.View
          key={`adread-${step}`}
          entering={enteringAnim}
          exiting={exitingAnim}
          style={styles.container}>
          {renderStepNode(step)}
        </Animated.View>
  
        <AddCompanyModal
          visible={companyModalOpen}
          onClose={() => setCompanyModalOpen(false)}
        />
      </View>
    </SwipeBackContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
