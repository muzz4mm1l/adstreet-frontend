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
import { useAppTheme } from '@/theme/useAppTheme';
import { AdCoinsWalletView } from './AdCoinsWalletView';
import { BuyAdCoinsView } from './BuyAdCoinsView';
import { WALLET_PALETTE } from './walletData';

export type WalletStep = 'wallet' | 'buy-coins';

interface WalletFlowViewProps {
  initialStep?: WalletStep;
  onBack: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  renderPreviousScreen?: () => React.ReactNode;
}

/**
 * AdCoins & Wallet flow implementing Figma 338:4681 (My Wallet) & 342:176 (Buy AdCoins).
 */
export const WalletFlowView: React.FC<WalletFlowViewProps> = ({
  initialStep = 'wallet',
  onBack,
  onOpenSearch,
  onOpenNotifications,
  renderPreviousScreen,
}) => {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion() ?? false;
  const swipeBackRef = useRef<SwipeBackHandle>(null);

  const [step, setStep] = useState<WalletStep>(initialStep);
  const [navDir, setNavDir] = useState<'forward' | 'back'>('forward');
  const [instant, setInstant] = useState(false);
  const exitingRef = useRef(false);

  const navigateForward = useCallback((next: WalletStep) => {
    setNavDir('forward');
    setInstant(false);
    setStep(next);
  }, []);

  const navigateBack = useCallback(
    (slid = false) => {
      setNavDir('back');
      setInstant(slid);
      if (step === 'buy-coins') {
        setStep('wallet');
        return;
      }
      onBack();
    },
    [onBack, step],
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

  useEffect(() => {
    if (!onOpenSearch) return;
    setOpenSearchHandler(() => onOpenSearch);
    return () => setOpenSearchHandler(null);
  }, [onOpenSearch]);

  const renderStepNode = (target: WalletStep) => {
    if (target === 'buy-coins') {
      return (
        <BuyAdCoinsView
          onBack={goBack}
          onPressBrand={handleExitToHome}
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
        />
      );
    }
    return (
      <AdCoinsWalletView
        onBack={goBack}
        onOpenBuyCoins={() => navigateForward('buy-coins')}
        onPressBrand={handleExitToHome}
        onOpenSearch={onOpenSearch}
        onOpenNotifications={onOpenNotifications}
      />
    );
  };

  const renderUnderneath = () => {
    if (step === 'buy-coins') return renderStepNode('wallet');
    return renderPreviousScreen?.();
  };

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

  const bg = theme.scheme === 'dark' ? theme.canvas : WALLET_PALETTE.lightCanvas;

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <ScreenStatusBar style={theme.statusBar} />
      <SwipeBackContainer
        ref={swipeBackRef}
        enabled
        onBack={handleContainerBack}
        resetKey={step}
        backgroundColor={bg}
        renderPrevious={renderUnderneath}
        previousMounted={step !== 'buy-coins'}>
        <Animated.View
          key={step}
          entering={enteringAnim}
          exiting={exitingAnim}
          style={styles.container}>
          {renderStepNode(step)}
        </Animated.View>
      </SwipeBackContainer>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
