import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import {
  BackSource,
  SwipeBackContainer,
  SwipeBackHandle,
} from '@/components/navigation/SwipeBackContainer';
import { setHomeMenuOpen } from '@/store/homeMenu';
import { useAppTheme } from '@/theme/useAppTheme';
import { AdLeaksArticleView } from './AdLeaksArticleView';
import {
  ADLEAKS_PALETTE,
  AdLeaksArticle,
  INITIAL_ADLEAKS_ARTICLES,
} from './adLeaksData';
import { AdLeaksFeedView } from './AdLeaksFeedView';
import { AdLeaksSubmitView } from './AdLeaksSubmitView';

export type AdLeaksStep = 'feed' | 'article' | 'submit';

interface AdLeaksFlowViewProps {
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  initialStep?: AdLeaksStep;
  initialArticleId?: string;
  /** Increments when the floating + is tapped: opens the Submit Article screen. */
  submitRequestKey?: number;
  onBack: () => void;
  renderPreviousScreen?: () => React.ReactNode;
}

/**
 * Global AdLeaks module flow (Figma nodes 228:2348, 230:2587, 230:2745):
 * Feed -> Article Detail -> Submit Article, with bidirectional motion and SwipeBack parity.
 */
export const AdLeaksFlowView: React.FC<AdLeaksFlowViewProps> = ({
  initialStep = 'feed',
  initialArticleId,
  submitRequestKey = 0,
  onBack,
  onOpenNotifications,
  onOpenSearch,
  renderPreviousScreen,
}) => {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion();
  const swipeBackRef = useRef<SwipeBackHandle>(null);

  const [articles, setArticles] = useState<AdLeaksArticle[]>(INITIAL_ADLEAKS_ARTICLES);
  const [step, setStep] = useState<AdLeaksStep>(initialStep);
  const [history, setHistory] = useState<AdLeaksStep[]>([]);
  const [navDir, setNavDir] = useState<'forward' | 'back'>('forward');
  // True when the swipe container already played the slide: swap screens with no own animation.
  const [instant, setInstant] = useState(false);
  // Set while leaving AdLeaks entirely (brand tap), so back goes to Home even from an inner page.
  const exitingRef = useRef(false);
  const [selectedArticleId, setSelectedArticleId] = useState<string>(
    initialArticleId ?? INITIAL_ADLEAKS_ARTICLES[0].id,
  );
  const [justSubmittedTitle, setJustSubmittedTitle] = useState<string | null>(null);

  const selectedArticle =
    articles.find((a) => a.id === selectedArticleId) ?? articles[0];

  const relatedArticles = articles.filter((a) => a.id !== selectedArticle.id).slice(0, 3);

  const navigateForward = useCallback(
    (next: AdLeaksStep) => {
      setNavDir('forward');
      setInstant(false);
      setHistory((prev) => [...prev, step]);
      setStep(next);
    },
    [step],
  );

  // Where back goes inside the flow: the previous step, or the feed, or null (= leave to Home).
  const previousStep: AdLeaksStep | null =
    history.length > 0 ? history[history.length - 1] : step !== 'feed' ? 'feed' : null;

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
      if (step !== 'feed') {
        setStep('feed');
        return;
      }
      onBack();
    },
    [history, onBack, step],
  );

  // Header chevron / hardware back / edge swipe all go through the container's slide.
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

  const lastSubmitKey = useRef(submitRequestKey);
  useEffect(() => {
    if (submitRequestKey === lastSubmitKey.current) return;
    lastSubmitKey.current = submitRequestKey;
    if (step !== 'submit') navigateForward('submit');
  }, [submitRequestKey, step, navigateForward]);

  const handleOpenMenu = () => setHomeMenuOpen(true);

  const handleExitToHome = () => {
    exitingRef.current = true;
    if (swipeBackRef.current) {
      swipeBackRef.current.goBack();
    } else {
      onBack();
    }
  };

  const handleSelectArticle = (article: AdLeaksArticle) => {
    setSelectedArticleId(article.id);
    if (step !== 'article') {
      navigateForward('article');
    }
  };

  const handleArticleSubmitted = (created: AdLeaksArticle) => {
    playSound('success');
    setArticles((prev) => [created, ...prev]);
    setSelectedArticleId(created.id);
    setJustSubmittedTitle(created.title);
    setNavDir('back');
    setInstant(false);
    setHistory([]);
    setStep('feed');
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

  const isDark = theme.scheme === 'dark';
  const canvas = isDark ? theme.canvas : ADLEAKS_PALETTE.lightCanvas;

  const renderStep = (key: AdLeaksStep) => {
    switch (key) {
      case 'feed':
        return (
          <AdLeaksFeedView
            onBack={goBack}
            onOpenNotifications={onOpenNotifications}
            onOpenSearch={onOpenSearch}
            articles={articles}
            justSubmittedTitle={justSubmittedTitle}
            onSelectArticle={handleSelectArticle}
            onOpenSubmitArticle={() => navigateForward('submit')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
          />
        );
      case 'article':
        return (
          <AdLeaksArticleView
            article={selectedArticle}
            relatedArticles={relatedArticles}
            onBack={goBack}
            onSelectArticle={handleSelectArticle}
            onOpenSubmitArticle={() => navigateForward('submit')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenNotifications={onOpenNotifications}
          />
        );
      case 'submit':
        return (
          <AdLeaksSubmitView
            onBack={goBack}
            onSubmitArticle={handleArticleSubmitted}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenNotifications={onOpenNotifications}
          />
        );
    }
  };

  // Under the sliding page: the previous AdLeaks step, or Home when leaving the module.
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
          key={`adleaks-${step}`}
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
  root: {
    flex: 1,
  },
  stage: {
    flex: 1,
  },
});
