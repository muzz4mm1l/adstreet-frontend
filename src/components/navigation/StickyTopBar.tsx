import React, { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import Animated, {
  Extrapolation,
  ZoomIn,
  ZoomOut,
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
import { HapticPressable } from '@/components/ui/HapticPressable';
import { Shadows } from '@/constants/theme';
import { openGlobalSearch, openNotifications } from '@/store/navActions';
import { useUnreadNotificationsCount } from '@/store/notifications';
import { useKeyboard } from '@/utils/useKeyboard';
import { useAppTheme } from '@/theme/useAppTheme';
import { SwitzerFonts } from '@/constants/typography';


/**
 * Scroll-linked slim header shared by every page: the page's big header scrolls away as usual and
 * this crimson bar (same look as Home's) fades in on top once `threshold` is passed.
 *
 *   const sticky = useStickyBar(120);
 *   <Animated.ScrollView keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" onScroll={sticky.onScroll} scrollEventThrottle={16}> ... </Animated.ScrollView>
 *   <StickyTopBar sticky={sticky} title="My Listings" onBack={goBack} />
 *
 * The scroll position lives in a shared value (UI thread); React state only flips at the threshold.
 */
export interface StickyBarState {
  scrollY: SharedValue<number>;
  onScroll: ReturnType<typeof useAnimatedScrollHandler>;
  compactOn: boolean;
  topButtonOn: boolean;
  threshold: number;
  /** Attach to the page's scroller (`ref={sticky.scrollRef}`) so the bar's arrow can scroll to top. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  scrollRef: React.MutableRefObject<any>;
}

export const useStickyBar = (threshold = 120): StickyBarState => {
  const scrollY = useSharedValue(0);
  const [compactOn, setCompactOn] = useState(false);
  const [topButtonOn, setTopButtonOn] = useState(false);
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
      const topAt = Math.max(threshold + 140, 260); // back-to-top appears a bit after the slim bar (Home uses 700; most pages are shorter)
      const wasTop = prev !== null && prev > topAt;
      if (y > topAt !== wasTop) scheduleOnRN(setTopButtonOn, y > topAt);
    },
  );
  return { scrollY, onScroll, compactOn, topButtonOn, threshold, scrollRef };
};

export type StickyLogo = 'adstreet' | 'adleaks' | 'adbazaar' | 'admeet' | 'adbooks' | 'adguru' | 'adread' | 'adpro' | 'adtalent';

/** Per-module bar colours, taken from each page's banner artwork (module pages only). */
const TINTS: Partial<Record<StickyLogo, readonly [string, string]>> = {
  adleaks: ['#F58025', '#E0691A'],
  adbazaar: ['#EC2029', '#C4161D'],
  adbooks: ['#F8B91A', '#E39F08'],
  admeet: ['#BCE4F8', '#8CCBEE'],
  adguru: ['#4D4F52', '#38393C'],
  adread: ['#85161C', '#620E13'],
  adpro: ['#2D2827', '#1C1817'],
  adtalent: ['#2557D6', '#173A9E'],
};
const MINIMAL_CHIP = 'rgba(255, 255, 255, 0.5)';

const LOGOS = {
  adleaks: { source: require('@/assets/images/leaks/adleaks-badge.png'), width: 92, height: 19, label: 'AdLeaks' },
  adbazaar: { source: require('@/assets/images/adbazaar/adbazaar-logo.png'), width: 92, height: 22, label: 'AdBazaar' },
  adbooks: { source: require('@/assets/images/adbooks/adbooks-badge.png'), width: 88, height: 21, label: 'AdBooks' },
  adguru: { source: require('@/assets/images/adguru/adguru-badge.png'), width: 88, height: 23, label: 'AdGuru' },
  adread: { source: require('@/assets/images/adread/adread-badge.png'), width: 84, height: 27, label: 'AdRead' },
  adpro: { source: require('@/assets/images/categories/adpro-badge.png'), width: 132, height: 22, label: 'AdPro Services' },
  admeet: { source: require('@/assets/images/admeet/admeet-badge.png'), width: 88, height: 24, label: 'AdMeet' },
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
  /** Module pages: back arrow on the left, notification bell on the right (no menu/search). */
  minimal?: boolean;
  onOpenNotifications?: () => void;
  /** Override for the floating back-to-top button when the page's scroller isn't on `sticky.scrollRef`. */
  onScrollToTop?: () => void;
}

export const StickyTopBar: React.FC<StickyTopBarProps> = ({
  sticky,
  title,
  logo = 'adstreet',
  onBack,
  onOpenMenu,
  onOpenSearch,
  minimal: minimalProp = false,
  onOpenNotifications,
  onScrollToTop,
}) => {
  const unread = useUnreadNotificationsCount();
  const keyboardVisible = useKeyboard().visible;
  // Every module page (everything except the plain ADSTREET pages) gets the same slim bar:
  // back on the left, bell on the right, in the module's colour.
  const minimal = minimalProp || logo !== 'adstreet';
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const { scrollY, compactOn, topButtonOn, threshold } = sticky;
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
    <>
    <Animated.View
      pointerEvents={compactOn ? 'auto' : 'none'}
      style={[styles.bar, { paddingTop: insets.top + 8 }, animatedStyle]}>
      <LinearGradient
        colors={minimal && TINTS[logo] ? [...TINTS[logo]] : ['#EC2029', '#6C2326']}
        locations={[0, 1]}
        start={{ x: 0, y: 0.88 }}
        end={{ x: 1, y: 0.12 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.row}>
        {left ? (
          <HapticPressable
            onPress={press(left.onPress)}
            accessibilityRole="button"
            accessibilityLabel={left.label}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={[styles.icon, minimal && styles.iconChip]}>
            <Ionicons name={left.icon} size={left.icon === 'menu' ? 22 : 24} color={minimal ? '#111111' : '#FFFFFF'} />
          </HapticPressable>
        ) : (
          <View style={styles.icon} />
        )}
        {logo === 'adstreet' ? (
          // Same badge as the Home header: white pill with the ADSTREET wordmark and the emblem overlapping it.
          <View style={styles.brand} accessibilityRole="header" accessibilityLabel={title}>
            <View style={styles.brandBadge}>
              <View style={styles.brandPill}>
                <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.brandText}>
                  <Text style={styles.brandTextAd}>AD</Text>
                  <Text style={styles.brandTextStreet}>STREET</Text>
                </Text>
              </View>
              <Image
                source={require('@/assets/images/splash-logo-clean.png')}
                style={styles.brandEmblem}
                contentFit="contain"
              />
            </View>
          </View>
        ) : logo === 'adtalent' ? (
          <View style={styles.brand} accessibilityRole="header" accessibilityLabel="AdTalent">
            <Text maxFontSizeMultiplier={1.2} style={styles.title}>
              ADTALENT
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
        {minimal ? (
          <HapticPressable
            onPress={press(onOpenNotifications ?? openNotifications)}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={[styles.icon, styles.iconChip]}>
            <Ionicons name="notifications-outline" size={20} color="#111111" />
            {unread > 0 ? <View style={styles.dot} /> : null}
          </HapticPressable>
        ) : (
          <HapticPressable
            onPress={press(onOpenSearch ?? openGlobalSearch)}
            accessibilityRole="button"
            accessibilityLabel="Search"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.icon}>
            <Ionicons name="search" size={20} color="#FFFFFF" />
          </HapticPressable>
        )}
      </View>
    </Animated.View>

    {/* Back to top (same as Home) */}
    {topButtonOn && !keyboardVisible && (
      <Animated.View
        entering={ZoomIn.duration(200)}
        exiting={ZoomOut.duration(160)}
        style={[styles.topButtonWrap, { bottom: Math.max(insets.bottom, 12) + 76 }]}>
        <HapticPressable
          haptic="none"
          borderRadius={22}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            scrollToTop();
          }}
          accessibilityRole="button"
          accessibilityLabel="Back to top"
          style={[styles.topButton, { backgroundColor: theme.primary }]}>
          <Ionicons name="arrow-up" size={20} color="#FFFFFF" />
        </HapticPressable>
      </Animated.View>
    )}
    </>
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
  dot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EC2029',
  },
  iconChip: {
    backgroundColor: MINIMAL_CHIP,
  },
  topButtonWrap: {
    position: 'absolute',
    right: 20,
    zIndex: 15,
  },
  topButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.buttonGlow,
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
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 29,
    justifyContent: 'center',
  },
  brandPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#E31E24',
    minHeight: 24,
    marginStart: 12,
    paddingStart: 20,
    paddingEnd: 8,
    justifyContent: 'center',
  },
  brandEmblem: {
    position: 'absolute',
    start: 0,
    width: 29,
    height: 29,
  },
  brandText: {
    fontSize: 12.5,
    letterSpacing: 2.2,
    includeFontPadding: false,
  },
  brandTextAd: {
    fontFamily: SwitzerFonts.bold,
    color: '#111827',
  },
  brandTextStreet: {
    fontFamily: SwitzerFonts.medium,
    color: '#4B5563',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: SwitzerFonts.black,
    letterSpacing: 1.4,
  },
});
