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
import { setOpenSearchHandler } from '@/store/navActions';
import { setHomeMenuOpen } from '@/store/homeMenu';
import { useAppTheme } from '@/theme/useAppTheme';
import { ActivityThreadView } from './ActivityThreadView';
import { ADGURU_PALETTE, AdGuruItem, AdGuruTab, useAdGuruStore } from './adGuruData';
import { AdGuruHubView } from './AdGuruHubView';
import { CourseDetailView } from './CourseDetailView';
import { CoursePlayerView } from './CoursePlayerView';
import { MyCoursesView } from './MyCoursesView';
import { TrainingBookingView } from './TrainingBookingView';

export type AdGuruStep =
  | 'hub'
  | 'course-detail'
  | 'course-player'
  | 'my-courses'
  | 'booking'
  | 'thread';

interface AdGuruFlowViewProps {
  onOpenNotifications?: () => void;
  initialStep?: AdGuruStep;
  initialTab?: AdGuruTab;
  /** Opens straight on this item's detail page (course, training booking or thread). */
  initialItemId?: string;
  onBack: () => void;
  onStepChange?: (step: AdGuruStep) => void;
  onOpenSearch?: () => void;
  renderPreviousScreen?: () => React.ReactNode;
}

/**
 * Complete AdGuru module flow implementing Figma nodes 243:1321 .. 335:2860:
 * Hub (Trainings | Courses | Activities) -> Course Detail / Player / My Courses / Booking / Q&A Thread.
 */
export const AdGuruFlowView: React.FC<AdGuruFlowViewProps> = ({
  initialStep = 'hub',
  initialTab = 'courses',
  initialItemId,
  onBack,
  onOpenNotifications,
  onStepChange,
  onOpenSearch,
  renderPreviousScreen,
}) => {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion() ?? false;
  const swipeBackRef = useRef<SwipeBackHandle>(null);
  const { items } = useAdGuruStore();

  const initialItem = initialItemId ? items.find((i) => i.id === initialItemId) : undefined;
  const [step, setStep] = useState<AdGuruStep>(
    initialItem
      ? initialItem.kind === 'trainings'
        ? 'booking'
        : initialItem.kind === 'activities'
          ? 'thread'
          : 'course-detail'
      : initialStep,
  );
  const [hubTab, setHubTab] = useState<AdGuruTab>(initialTab);
  const [history, setHistory] = useState<AdGuruStep[]>([]);
  const [navDir, setNavDir] = useState<'forward' | 'back'>('forward');
  const [instant, setInstant] = useState(false);
  const exitingRef = useRef(false);

  const [selectedItemId, setSelectedItemId] = useState<string>(initialItem?.id ?? items[0].id);

  const selectedItem =
    items.find((i) => i.id === selectedItemId) ?? items[0];

  useEffect(() => {
    onStepChange?.(step);
  }, [step, onStepChange]);

  const navigateForward = useCallback(
    (next: AdGuruStep) => {
      if (next === step) return;
      setNavDir('forward');
      setInstant(false);
      setHistory((prev) => [...prev, step]);
      setStep(next);
    },
    [step],
  );

  const previousStep: AdGuruStep | null =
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

  const handleExitToHome = () => {
    exitingRef.current = true;
    if (swipeBackRef.current) swipeBackRef.current.goBack();
    else onBack();
  };

  const handleOpenMenu = () => setHomeMenuOpen(true);

  const handleSelectItem = (item: AdGuruItem) => {
    setSelectedItemId(item.id);
    if (item.kind === 'trainings') {
      navigateForward('booking');
    } else if (item.kind === 'activities') {
      navigateForward('thread');
    } else {
      navigateForward('course-detail');
    }
  };

  const handleSearch = () => {
    if (onOpenSearch) {
      onOpenSearch();
    } else {
      // Fallback: let navActions open search
      setOpenSearchHandler(null);
    }
  };

  const enteringAnim = instant
    ? undefined
    : reduceMotion
      ? FadeIn.duration(120)
      : (navDir === 'forward' ? FadeInRight : FadeInLeft).duration(240);

  const exitingAnim = instant
    ? undefined
    : reduceMotion
      ? FadeOut.duration(120)
      : (navDir === 'forward' ? FadeOutLeft : FadeOutRight).duration(180);

  const canvas = theme.scheme === 'dark' ? theme.canvas : ADGURU_PALETTE.lightCanvas;

  const commonChrome = {
    onOpenMenu: handleOpenMenu,
    onPressBrand: handleExitToHome,
    onOpenSearch: onOpenSearch ?? handleSearch,
    onOpenNotifications,
    onOpenMyCourses: () => navigateForward('my-courses'),
  };

  const renderStep = (key: AdGuruStep) => {
    switch (key) {
      case 'hub':
        return (
          <AdGuruHubView
            onBack={goBack}
            activeTab={hubTab}
            onChangeTab={setHubTab}
            onSelectItem={handleSelectItem}
            {...commonChrome}
          />
        );
      case 'course-detail':
        return (
          <CourseDetailView
            course={selectedItem}
            onBack={goBack}
            onStartCourse={(c) => {
              setSelectedItemId(c.id);
              navigateForward('course-player');
            }}
            {...commonChrome}
          />
        );
      case 'course-player':
        return (
          <CoursePlayerView
            course={selectedItem}
            onBack={goBack}
            {...commonChrome}
          />
        );
      case 'my-courses':
        return (
          <MyCoursesView
            onBack={goBack}
            onContinueCourse={(c) => {
              setSelectedItemId(c.id);
              navigateForward('course-player');
            }}
            {...commonChrome}
          />
        );
      case 'booking':
        return (
          <TrainingBookingView
            training={selectedItem}
            onBack={goBack}
            {...commonChrome}
          />
        );
      case 'thread':
        return (
          <ActivityThreadView
            item={selectedItem}
            onBack={goBack}
            {...commonChrome}
          />
        );
    }
  };

  const renderPrevious = () =>
    previousStep && !exitingRef.current ? renderStep(previousStep) : renderPreviousScreen?.();

  return (
    <SwipeBackContainer
      ref={swipeBackRef}
      onBack={handleContainerBack}
      resetKey={`${step}-${history.length}`}
      backgroundColor={canvas}
      renderPrevious={renderPrevious}
      previousMounted={!previousStep}>
      <View style={[styles.root, { backgroundColor: canvas }]}>
        <ScreenStatusBar style={theme.statusBar} />
        <Animated.View
          key={`adguru-${step}`}
          entering={enteringAnim}
          exiting={exitingAnim}
          style={styles.stage}>
          {renderStep(step)}
        </Animated.View>
      </View>
    </SwipeBackContainer>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  stage: { flex: 1 },
});
