import React, { useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Shadows } from '@/constants/theme';

/**
 * Scroll-linked slim header shared by every page: the page's big header scrolls away as usual and
 * this crimson bar (same look as Home's) fades in on top once `threshold` is passed.
 *
 *   const sticky = useStickyBar(120);
 *   <Animated.ScrollView onScroll={sticky.onScroll} scrollEventThrottle={16}> ... </Animated.ScrollView>
 *   <StickyTopBar sticky={sticky} title="My Listings" onBack={goBack} />
 *
 * The scroll position lives in a shared value (UI thread); React state only flips at the threshold.
 */
export interface StickyBarState {
  scrollY: SharedValue<number>;
  onScroll: ReturnType<typeof useAnimatedScrollHandler>;
  compactOn: boolean;
  threshold: number;
  /** Attach to the page's scroller (`ref={sticky.scrollRef}`) so the bar's arrow can scroll to top. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  scrollRef: React.MutableRefObject<any>;
}

export const useStickyBar = (threshold = 120): StickyBarState => {
  const scrollY = useSharedValue(0);
  const [compactOn, setCompactOn] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scrollRef = useRef<any>(null);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });
  useAnimatedReaction(
    () => scrollY.value,
    (y, prev) => {
      const was = prev !== null && prev > threshold;
      if (y > threshold !== was) scheduleOnRN(setCompactOn, y > threshold);
    },
  );
  return { scrollY, onScroll, compactOn, threshold, scrollRef };
};

export type StickyLogo = 'adstreet' | 'adleaks' | 'adbazaar';

const LOGOS = {
  adleaks: { source: require('@/assets/images/leaks/adleaks-badge.png'), width: 92, height: 19, label: 'AdLeaks' },
  adbazaar: { source: require('@/assets/images/adbazaar/adbazaar-logo.png'), width: 92, height: 22, label: 'AdBazaar' },
} as const;

interface StickyTopBarProps {
  sticky: StickyBarState;
  /** Accessibility label for the centre (and the visible text when there is no module logo). */
  title: string;
  /** Module logo shown in the centre: AdLeaks / AdBazaar badge, or the ADSTREET emblem (default). */
  logo?: StickyLogo;
  /** Shows a back chevron on the left (otherwise the menu button, if `onOpenMenu` is given). */
  onBack?: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  /** Right-hand fallback (when there is no search): scrolls the page back to the top. */
  onScrollToTop?: () => void;
}

export const StickyTopBar: React.FC<StickyTopBarProps> = ({
  sticky,
  title,
  logo = 'adstreet',
  onBack,
  onOpenMenu,
  onOpenSearch,
  onScrollToTop,
}) => {
  const insets = useSafeAreaInsets();
  const { scrollY, compactOn, threshold } = sticky;
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [threshold - 40, threshold + 20], [0, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [threshold - 40, threshold + 20],
          [-14, 0],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  const press = (fn?: () => void) => () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    fn?.();
  };

  const scrollToTop = () => {
    if (onScrollToTop) return onScrollToTop();
    const r = sticky.scrollRef.current;
    if (r?.scrollTo) r.scrollTo({ y: 0, animated: true });
    else if (r?.scrollToOffset) r.scrollToOffset({ offset: 0, animated: true });
  };

  const left = onBack
    ? { icon: 'chevron-back' as const, label: 'Go back', onPress: onBack }
    : onOpenMenu
      ? { icon: 'menu' as const, label: 'Open menu', onPress: onOpenMenu }
      : null;

  return (
    <Animated.View
      pointerEvents={compactOn ? 'auto' : 'none'}
      style={[styles.bar, { paddingTop: Math.max(insets.top, 12) }, animatedStyle]}>
      <LinearGradient
        colors={['#EC2029', '#6C2326']}
        locations={[0, 1]}
        start={{ x: 0, y: 0.88 }}
        end={{ x: 1, y: 0.12 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.row}>
        {left ? (
          <TouchableOpacity
            onPress={press(left.onPress)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={left.label}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.icon}>
            <Ionicons name={left.icon} size={left.icon === 'menu' ? 22 : 24} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <View style={styles.icon} />
        )}
        {logo === 'adstreet' ? (
          <View style={styles.brand} accessibilityRole="header" accessibilityLabel={title}>
            <Image
              source={require('@/assets/images/splash-logo-clean.png')}
              style={styles.emblem}
              contentFit="contain"
            />
            <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.title}>
              ADSTREET
            </Text>
          </View>
        ) : (
          <View style={styles.brand} accessibilityRole="header" accessibilityLabel={LOGOS[logo].label}>
            <Image
              source={LOGOS[logo].source}
              style={{ width: LOGOS[logo].width, height: LOGOS[logo].height }}
              contentFit="contain"
            />
          </View>
        )}
        {onOpenSearch ? (
          <TouchableOpacity
            onPress={press(onOpenSearch)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Search"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.icon}>
            <Ionicons name="search" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={press(scrollToTop)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Back to top"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.icon}>
            <Ionicons name="arrow-up" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#6C2326',
    overflow: 'hidden',
    paddingBottom: 10,
    paddingHorizontal: 20,
    zIndex: 20,
    ...Shadows.floatingBar,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 40,
    gap: 10,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emblem: {
    width: 22,
    height: 22,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
});
