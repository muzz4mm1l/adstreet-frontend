import React, { useEffect, useRef } from 'react';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text, AnimatedText } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useUnreadNotificationsCount } from '@/store/notifications';
import { setBellCenterX, usePulseCount } from '@/store/bellAnchor';
import { openWallet } from '@/store/navActions';
import { useAccountState } from '@/store/account';
import { useAppTheme } from '@/theme/useAppTheme';
import { SwitzerFonts } from '@/constants/typography';
import { HapticPressable } from '@/components/ui/HapticPressable';

// Last balance this header showed. Kept at module level so a header that mounts after coins were
// earned elsewhere (e.g. buying a pack, then going back Home) still plays the coin reward.
let lastSeenCoins: number | null = null;

const GOLD = '#FFC93C';
const SPARKS = [-60, -20, 20, 60, 100];

/** Video-game style "+N" coin pop: floating gold points, a burst of sparks, and a spinning coin. */
const CoinGainFx: React.FC<{ id: number; delta: number; spin: { value: number } }> = ({ id, delta }) => {
  const p = useSharedValue(0);
  useEffect(() => {
    if (!id) return;
    p.value = 0;
    p.value = withTiming(1, { duration: 1100, easing: Easing.out(Easing.cubic) });
  }, [id, p]);
  const floatStyle = useAnimatedStyle(() => ({
    opacity: interpolate(p.value, [0, 0.12, 0.7, 1], [0, 1, 1, 0], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(p.value, [0, 1], [10, -30]) },
      { scale: interpolate(p.value, [0, 0.15, 0.3, 1], [0.4, 1.35, 1, 1], Extrapolation.CLAMP) },
    ],
  }));
  if (!id) return null;
  return (
    <View pointerEvents="none" style={fxStyles.fxWrap}>
      {SPARKS.map((deg, i) => (
        <Spark key={`${id}-${i}`} p={p} deg={deg} />
      ))}
      <AnimatedText style={[fxStyles.plus, floatStyle]}>+{delta}</AnimatedText>
    </View>
  );
};

const Spark: React.FC<{ p: { value: number }; deg: number }> = ({ p, deg }) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  const dx = Math.cos(rad) * 26;
  const dy = Math.sin(rad) * 26;
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(p.value, [0, 0.1, 0.55], [0, 1, 0], Extrapolation.CLAMP),
    transform: [
      { translateX: dx * interpolate(p.value, [0, 0.55], [0, 1], Extrapolation.CLAMP) },
      { translateY: dy * interpolate(p.value, [0, 0.55], [0, 1], Extrapolation.CLAMP) },
      { scale: interpolate(p.value, [0, 0.55], [1, 0.3], Extrapolation.CLAMP) },
    ],
  }));
  return <Animated.View style={[fxStyles.spark, style]} />;
};

const fxStyles = StyleSheet.create({
  fxWrap: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  plus: {
    position: 'absolute',
    fontSize: 17,
    fontFamily: SwitzerFonts.black,
    color: GOLD,
    textShadowColor: 'rgba(120, 60, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  spark: { position: 'absolute', width: 6, height: 6, borderRadius: 3, backgroundColor: GOLD },
});

interface HomeTopBarProps {
  onOpenMenu?: () => void;
  /** When set, the leading chip is a back arrow (same size/position as the hamburger) instead of the menu. */
  onBack?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  /** Opens My Wallet / AdCoins screen when tapping the top-right coin pill. */
  onOpenWallet?: () => void;
  /** Highlights the notification bell button in brand crimson (when viewing Notifications). */
  notificationsActive?: boolean;
  /** 'onBrand' = white icons on the crimson header (Home); 'onLight' = dark icons on a light/dark canvas. */
  tone?: 'onBrand' | 'onLight';
  /** Icon / chip colour for tone="onLight" (pass a theme token). */
  ink?: string;
  /** Overrides the chip background (e.g. a darker chip on a bright banner). */
  chipColor?: string;
  /** Module pages: only the notification bell (right) and a back arrow (left). */
  minimal?: boolean;
  /** Hides the ADSTREET badge and the search button (e.g. on detail pages). */
  hideBrandAndSearch?: boolean;
  /** Also hides the notification bell. */
  hideBell?: boolean;
  /** Rendered right after the menu/back button, in the same row (e.g. a module logo). */
  leftAccessory?: React.ReactNode;
}

/**
 * The Home header row: hamburger, ADSTREET badge, search, notifications (with dot) and coin pill.
 * Shared by Home and Global Search so both headers use identical icons, sizes and spacing.
 * Deliberately flat (no shadows/elevation): an elevated translucent chip draws a faceted shadow
 * polygon behind itself on Android.
 */
export const HomeTopBar: React.FC<HomeTopBarProps> = ({
  onOpenMenu,
  onBack,
  onOpenSearch,
  onOpenNotifications,
  onOpenWallet,
  notificationsActive = false,
  tone = 'onBrand',
  ink,
  chipColor,
  minimal = false,
  hideBrandAndSearch = false,
  hideBell = false,
  leftAccessory,
}) => {
  const unreadCount = useUnreadNotificationsCount();
  const pulse = usePulseCount();
  const bellRot = useSharedValue(0);
  const firstPulse = useRef(pulse);
  useEffect(() => {
    if (pulse === firstPulse.current) return;
    bellRot.value = withSequence(withTiming(-12, { duration: 90 }), withTiming(10, { duration: 120 }), withTiming(0, { duration: 120 }));
  }, [pulse, bellRot]);
  const bellJiggle = useAnimatedStyle(() => ({ transform: [{ rotate: `${bellRot.value}deg` }] }));
  const bellRef = useRef<React.ComponentRef<typeof View>>(null);
  const { adCoins } = useAccountState();
  const [gain, setGain] = React.useState({ id: 0, delta: 0 });
  const coinPop = useSharedValue(0);
  useEffect(() => {
    const prev = lastSeenCoins;
    lastSeenCoins = adCoins;
    if (prev === null || adCoins <= prev) return;
    setGain((g) => ({ id: g.id + 1, delta: adCoins - prev }));
    coinPop.value = 0;
    coinPop.value = withSequence(withTiming(1, { duration: 140 }), withSpring(0, { damping: 9, stiffness: 220 }));
  }, [adCoins, coinPop]);
  const coinIconStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 300 }, { rotateY: `${coinPop.value * 360}deg` }, { scale: 1 + coinPop.value * 0.35 }],
  }));
  const { width } = useWindowDimensions();
  const scale = Math.min(Math.max(width / 411, 0.88), 1.05);
  const chipSize = Math.round(36 * scale);
  const iconSize = Math.round(18 * scale);
  const bellIconSize = Math.round(19 * scale);
  const emblemSize = Math.round(29 * scale);
  const coinSize = Math.round(18 * scale);
  const leftGap = Math.round(8 * scale);
  const rightGap = Math.round(6 * scale);
  const chipStyle = { width: chipSize, height: chipSize, borderRadius: chipSize / 2 };

  const onBrand = tone === 'onBrand';
  const theme = useAppTheme();
  const iconColor = onBrand ? '#FFFFFF' : ink ?? theme.text;
  const chipBg = chipColor ?? (onBrand ? 'rgba(255, 255, 255, 0.1)' : 'rgba(128, 128, 128, 0.14)');
  const bellChipBg = notificationsActive ? '#EC2029' : chipBg;
  const bellIconColor = notificationsActive ? '#FFFFFF' : iconColor;

  const bellButton = (
    <HapticPressable
      ref={bellRef}
      onLayout={() => bellRef.current?.measureInWindow((x, _y, w) => setBellCenterX(x + w / 2))}
      onPress={onOpenNotifications}
      accessibilityRole="button"
      accessibilityLabel="Notifications"
      style={[styles.iconButton, chipStyle, { backgroundColor: bellChipBg, overflow: 'visible' }]}>
      <Animated.View style={bellJiggle}>
      <Ionicons
        name={notificationsActive ? 'notifications' : 'notifications-outline'}
        size={bellIconSize}
        color={bellIconColor}
      />
      </Animated.View>
      {unreadCount > 0 && !notificationsActive && (
        <View style={[styles.notificationDot, { backgroundColor: onBrand ? '#FFFFFF' : '#EC2029' }]} />
      )}
    </HapticPressable>
  );

  if (minimal) {
    // Back arrow on the left, bell on the right: nothing else.
    return (
      <View style={styles.topBar}>
        {onBack ? (
          <HapticPressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            style={[styles.iconButton, chipStyle, { backgroundColor: chipBg }]}>
            <Ionicons name="arrow-back" size={bellIconSize} color={iconColor} />
          </HapticPressable>
        ) : (
          <View style={[styles.iconButton, chipStyle]} />
        )}
        {bellButton}
      </View>
    );
  }

  return (
    <View style={styles.topBar}>
      <View style={[styles.leftGroup, { gap: leftGap }]}>
      {onBack ? (
        <HapticPressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          style={[styles.iconButton, chipStyle, { backgroundColor: chipBg }]}>
          <Ionicons name="arrow-back" size={bellIconSize} color={iconColor} />
        </HapticPressable>
      ) : (
        <HapticPressable
          onPress={onOpenMenu}
          accessibilityRole="button"
          accessibilityLabel="Open menu"
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          style={[styles.iconButton, chipStyle, { backgroundColor: chipBg }]}>
          <View style={styles.hamburgerIcon}>
            <View style={[styles.hamburgerBar, { width: Math.round(15 * scale), backgroundColor: iconColor }]} />
            <View style={[styles.hamburgerBar, { width: Math.round(12.5 * scale), backgroundColor: iconColor }]} />
            <View style={[styles.hamburgerBar, { width: Math.round(8.5 * scale), backgroundColor: iconColor }]} />
          </View>
        </HapticPressable>
      )}

      {leftAccessory}

      {hideBrandAndSearch ? null : (
      <View style={[styles.brandBadge, { height: emblemSize }]}>
        <View
          style={[
            styles.brandPill,
            {
              height: Math.round(22 * scale),
              marginStart: Math.round(12 * scale),
              paddingStart: Math.round(20 * scale),
              paddingEnd: Math.round(8 * scale),
            },
          ]}>
          <Text
            numberOfLines={1}
            style={[
              styles.brandText,
              {
                fontSize: Number((12.5 * scale).toFixed(1)),
                letterSpacing: Number((2.2 * scale).toFixed(2)),
              },
            ]}>
            <Text style={styles.brandTextAd}>AD</Text>
            <Text style={styles.brandTextStreet}>STREET</Text>
          </Text>
        </View>
        <Image
          source={require('@/assets/images/splash-logo-clean.png')}
          style={[styles.brandEmblem, { width: emblemSize, height: emblemSize }]}
          contentFit="contain"
        />
      </View>
      )}
      </View>

      <View style={styles.centerSpacer} />

      <View style={[styles.rightActionsGroup, { gap: rightGap }]}>
        {hideBrandAndSearch ? null : (
        <HapticPressable
          onPress={onOpenSearch}
          accessibilityRole="button"
          accessibilityLabel="Search"
          style={[styles.iconButton, chipStyle, { backgroundColor: chipBg }]}>
          <Ionicons name="search-outline" size={iconSize} color={iconColor} />
        </HapticPressable>
        )}

        {hideBell ? null : bellButton}

        <HapticPressable
          onPress={onOpenWallet ?? openWallet}
          accessibilityRole="button"
          accessibilityLabel={`AdCoins wallet, ${adCoins} coins`}
          style={[
            styles.coinPill,
            {
              height: chipSize,
              borderRadius: Math.round(14 * scale),
              paddingStart: Math.round(8 * scale),
              paddingEnd: Math.round(9 * scale),
              gap: Math.round(5 * scale),
              backgroundColor: chipBg,
            },
          ]}>
          <Animated.View style={coinIconStyle}>
            <Image
              source={require('@/assets/images/adstreet-coin.png')}
              style={{ width: coinSize, height: coinSize }}
              contentFit="contain"
            />
          </Animated.View>
          <Text
            numberOfLines={1}
            style={[
              styles.coinCount,
              { fontSize: Number((14 * scale).toFixed(1)), color: iconColor },
            ]}>
            {adCoins}
          </Text>
          <CoinGainFx id={gain.id} delta={gain.delta} spin={coinPop} />
        </HapticPressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  centerSpacer: {
    flex: 1,
    minWidth: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hamburgerIcon: {
    gap: 3.8,
    alignItems: 'flex-start',
  },
  hamburgerBar: {
    height: 1.75,
    borderRadius: 1,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
    justifyContent: 'center',
  },
  brandPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#E31E24',
    paddingStart: 22,
    paddingEnd: 9,
    minHeight: 22,
    marginStart: 13,
    justifyContent: 'center',
  },
  // (leftGroup gap handles the space between the menu chip and the badge)
  brandEmblem: {
    position: 'absolute',
    start: 0,
    width: 30,
    height: 30,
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
  rightActionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  notificationDot: {
    position: 'absolute',
    top: 0,
    start: 1,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 36,
    borderRadius: 14,
    paddingStart: 8,
    paddingEnd: 9,
    gap: 5,
  },
  coinImage: {
    width: 18,
    height: 18,
  },
  coinCount: {
    fontSize: 14,
    fontFamily: SwitzerFonts.semibold,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  },
});
