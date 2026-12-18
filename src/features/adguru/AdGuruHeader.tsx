import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Radii, Shadows } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { ADGURU_PALETTE } from './adGuruData';
import { SwitzerFonts } from '@/constants/typography';

const ADGURU_BADGE = require('@/assets/images/adguru/adguru-badge.png');
const BRAND_EMBLEM = require('@/assets/images/splash-logo-clean.png');

interface AdGuruHeaderProps {
  onOpenMenu?: () => void;
  onPressBrand?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  onPressRightPill?: () => void;
  rightPillLabel?: string;
  showBackChevron?: boolean;
  onBack?: () => void;
  badgeRight?: React.ReactNode;
  hideBadgeRow?: boolean;
  children?: React.ReactNode;
}

/** Shared cool slate ambient header across all AdGuru screens (243:1321 .. 335:2860). */
export const AdGuruHeader: React.FC<AdGuruHeaderProps> = ({
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
  onPressRightPill,
  rightPillLabel = 'My Courses',
  showBackChevron = false,
  onBack,
  badgeRight,
  hideBadgeRow = false,
  children,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const isDark = theme.scheme === 'dark';

  const washColors: readonly [string, string] = isDark
    ? [ADGURU_PALETTE.darkTopWash, theme.canvas]
    : [ADGURU_PALETTE.lightTopWash, ADGURU_PALETTE.lightCanvas];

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
      {/* TopNav: Hamburger + ADSTREET | Search + My Courses red pill */}
      <View style={styles.topBar}>
        <View style={styles.topLeftGroup}>
          {onBack ? (
            <HapticPressable
              haptic="light"
              scaleTo={0.93}
              borderRadius={18}
              onPress={onBack}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Back"
              style={styles.topCircleBtn}>
              <Ionicons name="chevron-back" size={20} color={theme.text} />
            </HapticPressable>
          ) : null}
          <Image source={ADGURU_BADGE} style={styles.adGuruBadge} contentFit="cover" />
        </View>

        <View style={styles.topRightGroup}>
          <HapticPressable
            haptic="light"
            scaleTo={0.93}
            borderRadius={18}
            onPress={onOpenNotifications}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            style={styles.topCircleBtn}>
            <Ionicons name="notifications-outline" size={18} color={theme.text} />
          </HapticPressable>
        </View>
      </View>

      {!hideBadgeRow && badgeRight ? <View style={styles.badgeRow}>{badgeRight}</View> : null}

      {children}
    </LinearGradient>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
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
      paddingVertical: 6,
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
      width: 35,
      height: 35,
      borderRadius: 17.5,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.68)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.9)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    hamburgerIcon: {
      gap: 3.5,
      alignItems: 'flex-start',
    },
    hamburgerBar: {
      height: 1.7,
      borderRadius: 1,
      backgroundColor: t.text,
    },
    brandBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 30,
      justifyContent: 'center',
    },
    brandPill: {
      backgroundColor: '#FFFFFF',
      borderRadius: 6,
      borderWidth: 1.4,
      borderColor: BrandColors.primary,
      paddingStart: 22,
      paddingEnd: 9,
      minHeight: 22,
      marginStart: 12,
      justifyContent: 'center',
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
    redHeaderPill: {
      minHeight: 34,
      paddingHorizontal: 14,
      borderRadius: 14,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.buttonGlow,
    },
    redHeaderPillText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
    badgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 14,
      gap: 10,
    },
    badgeLeftGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    backChevronBtn: {
      width: 28,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    adGuruBadge: {
      width: 101,
      height: 24,
      borderRadius: 6,
    },
  });
