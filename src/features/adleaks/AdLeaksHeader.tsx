import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Shadows, iosShadow } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { ADLEAKS_PALETTE } from './adLeaksData';
import { SwitzerFonts } from '@/constants/typography';

interface AdLeaksHeaderProps {
  onOpenMenu?: () => void;
  onPressBrand?: () => void;
  showBackChevron?: boolean;
  onBack?: () => void;
  children?: React.ReactNode;
}

/** Shared warm orange/peach ambient header across AdLeaks Feed, Article Detail, and Submit screens. */
export const AdLeaksHeader: React.FC<AdLeaksHeaderProps> = ({
  onOpenMenu,
  onPressBrand,
  showBackChevron = false,
  onBack,
  children,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const isDark = theme.scheme === 'dark';

  const washColors: readonly [string, string] = isDark
    ? [ADLEAKS_PALETTE.darkTopWash, theme.canvas]
    : [ADLEAKS_PALETTE.lightTopWash, ADLEAKS_PALETTE.lightCanvas];

  return (
    <LinearGradient
      colors={washColors}
      locations={[0, 1]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={[
        styles.headerContainer,
        { paddingTop: Math.max(insets.top, 12) + 4 },
      ]}>
      {/* TopNav matching Figma: Menu + ADSTREET | Profile + Submit Article */}
      <View style={styles.topBar}>
        <View style={styles.topLeftGroup}>
          <HapticPressable
            haptic="none"
            borderRadius={18}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              onOpenMenu?.();
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Open menu"
            style={styles.topCircleBtn}>
            <View style={styles.hamburgerIcon}>
              <View style={[styles.hamburgerBar, { width: 14 }]} />
              <View style={[styles.hamburgerBar, { width: 11.5 }]} />
              <View style={[styles.hamburgerBar, { width: 8 }]} />
            </View>
          </HapticPressable>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPressBrand}
            disabled={!onPressBrand}
            accessibilityRole={onPressBrand ? 'button' : undefined}
            accessibilityLabel="AdStreet Home"
            style={styles.brandBadge}>
            <View style={styles.brandPill}>
              <Text maxFontSizeMultiplier={1.2} style={styles.brandText}>
                <Text style={styles.brandTextAd}>AD</Text>
                <Text style={styles.brandTextStreet}>STREET</Text>
              </Text>
            </View>
            <Image
              source={require('@/assets/images/splash-logo-clean.png')}
              style={styles.brandEmblem}
              contentFit="contain"
            />
          </TouchableOpacity>
        </View>

      </View>

      {/* Optional Back Chevron + ADLEAKS Badge Row */}
      <View style={styles.badgeRow}>
        {showBackChevron && onBack ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onBack}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backChevronBtn}>
            <Ionicons
              name="chevron-back"
              size={20}
              color={isDark ? theme.text : ADLEAKS_PALETTE.ink}
            />
          </TouchableOpacity>
        ) : null}
        <Image
          source={require('@/assets/images/leaks/adleaks-badge.png')}
          style={styles.adLeaksBadgeImg}
          contentFit="contain"
          accessibilityLabel="AdLeaks"
        />
      </View>

      {children}
    </LinearGradient>
  );
};

const createStyles = (t: AppTheme) => {
  const isDark = t.scheme === 'dark';
  const ink = isDark ? t.text : ADLEAKS_PALETTE.ink;

  return StyleSheet.create({
    headerContainer: {
      paddingHorizontal: 16,
      paddingBottom: 14,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
    },
    topLeftGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    topRightGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    topCircleBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.56)',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.88)',
      alignItems: 'center',
      justifyContent: 'center',
      ...iosShadow(Shadows.card),
    },
    hamburgerIcon: {
      gap: 3.5,
      alignItems: 'flex-start',
    },
    hamburgerBar: {
      height: 1.6,
      borderRadius: 1,
      backgroundColor: ink,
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
      borderColor: BrandColors.primary,
      paddingStart: 22,
      paddingEnd: 9,
      height: 22,
      marginStart: 13,
      justifyContent: 'center',
      ...Shadows.card,
    },
    brandEmblem: {
      position: 'absolute',
      start: 0,
      width: 30,
      height: 30,
    },
    brandText: {
      fontSize: 12,
      letterSpacing: 2.0,
    },
    brandTextAd: {
      fontFamily: SwitzerFonts.bold,
      color: '#111827',
    },
    brandTextStreet: {
      fontFamily: SwitzerFonts.medium,
      color: '#4B5563',
    },
    badgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 14,
    },
    backChevronBtn: {
      width: 24,
      height: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginStart: -4,
    },
    adLeaksBadgeImg: {
      width: 101,
      height: 22,
      borderRadius: 4,
    },
  });
};
