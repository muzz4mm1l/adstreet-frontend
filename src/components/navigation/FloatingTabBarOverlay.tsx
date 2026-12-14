import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeTab, LiquidTabBar } from '@/features/home/LiquidTabBar';
import { useKeyboard } from '@/utils/useKeyboard';

/** Bottom space pages reserve so their last content clears the floating tab bar. */
export const FLOATING_BAR_CLEARANCE = 100;

interface Props {
  active: HomeTab;
  onChange: (tab: HomeTab) => void;
  androidBlurTarget?: React.ComponentProps<typeof LiquidTabBar>['androidBlurTarget'];
  showAdd?: boolean;
}

/**
 * The single app-wide floating liquid-glass tab bar (the Home one). Mounted once in the app shell,
 * above every page, so it never slides or re-mounts while pages navigate underneath it.
 * It slides down and fades out while the keyboard is open (it would otherwise float over the
 * keyboard / the field being typed in) and comes back when the keyboard closes.
 */
export const GlobalTabBar: React.FC<Props> = ({ active, onChange, androidBlurTarget, showAdd }) => {
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboard();
  const hidden = useSharedValue(0);

  useEffect(() => {
    hidden.value = withTiming(keyboard.visible ? 1 : 0, { duration: keyboard.visible ? 160 : 220 });
  }, [keyboard.visible, hidden]);

  const hideStyle = useAnimatedStyle(() => ({
    opacity: 1 - hidden.value,
    transform: [{ translateY: hidden.value * 90 }],
  }));

  return (
    <Animated.View
      pointerEvents={keyboard.visible ? 'none' : 'box-none'}
      style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }, hideStyle]}>
      <LiquidTabBar active={active} onChange={onChange} androidBlurTarget={androidBlurTarget} showAdd={showAdd} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 20, right: 20, alignItems: 'center', zIndex: 30 },
});
