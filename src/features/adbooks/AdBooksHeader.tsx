import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { ADBOOKS_PALETTE } from './adBooksData';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const ADBOOKS_BADGE = require('@/assets/images/adbooks/adbooks-badge.png');
const BRAND_EMBLEM = require('@/assets/images/splash-logo-clean.png');

interface AdBooksHeaderProps {
  onOpenMenu?: () => void;
  onPressBrand?: () => void;
  onOpenSearch?: () => void;
  onPressAddCompany?: () => void;
  showBadge?: boolean;
  showBackChevron?: boolean;
  onBack?: () => void;
  title?: string;
  inlineTitleWithBack?: boolean;
  children?: React.ReactNode;
}

/** Shared warm honey ambient header across all 11 AdBooks screens (211:3413 .. 321:504). */
export const AdBooksHeader: React.FC<AdBooksHeaderProps> = ({
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onPressAddCompany,
  showBadge = true,
  showBackChevron = false,
  onBack,
  title,
  inlineTitleWithBack = false,
  children,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const isDark = theme.scheme === 'dark';

  const washColors: readonly [string, string] = isDark
    ? [ADBOOKS_PALETTE.darkTopWash, theme.canvas]
    : [ADBOOKS_PALETTE.lightTopWash, ADBOOKS_PALETTE.lightCanvas];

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
      {/* TopNav */}
      <View style={styles.topBar}>
        <View style={styles.topLeftGroup}>
          <HapticPressable
            haptic="light"
            scaleTo={0.93}
            borderRadius={18}
            onPress={onOpenMenu}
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
              source={BRAND_EMBLEM}
              style={styles.brandEmblem}
              contentFit="contain"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.topRightGroup}>
          {onOpenSearch && (
            <HapticPressable
              haptic="selection"
              scaleTo={0.93}
              borderRadius={18}
              onPress={onOpenSearch}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Search"
              style={styles.topCircleBtn}>
              <Ionicons name="search-outline" size={18} color={theme.text} />
            </HapticPressable>
          )}

          {onPressAddCompany && (
            <HapticPressable
              haptic="light"
              scaleTo={0.96}
              borderRadius={14}
              onPress={onPressAddCompany}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel="Add Company"
              style={styles.rightPillBtn}>
              <Text maxFontSizeMultiplier={1.2} style={styles.rightPillText}>
                Add Company
              </Text>
            </HapticPressable>
          )}
        </View>
      </View>

      {/* Badge / Back Chevron Row */}
      {(showBadge || (showBackChevron && !inlineTitleWithBack)) && (
        <View style={styles.moduleRow}>
          {showBackChevron && onBack && (
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                onBack();
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={styles.backChevronBtn}>
              <Ionicons name="chevron-back" size={20} color={theme.text} />
            </TouchableOpacity>
          )}
          {showBadge && (
            <Image
              source={ADBOOKS_BADGE}
              style={styles.moduleBadge}
              contentFit="contain"
              accessibilityLabel="ADBOOKS"
            />
          )}
        </View>
      )}

      {/* Optional inline back + title (e.g. Order Summary 320:322) */}
      {inlineTitleWithBack && title ? (
        <View style={styles.inlineTitleRow}>
          {showBackChevron && onBack && (
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                onBack();
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={styles.backChevronBtn}>
              <Ionicons name="chevron-back" size={20} color={theme.text} />
            </TouchableOpacity>
          )}
          <Text maxFontSizeMultiplier={1.2} style={styles.inlineTitleText}>
            {title}
          </Text>
        </View>
      ) : title ? (
        <Text maxFontSizeMultiplier={1.2} style={styles.pageTitle}>
          {title}
        </Text>
      ) : null}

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
      backgroundColor: t.scheme === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.65)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.9)',
      alignItems: 'center',
      justifyContent: 'center',
      ...iosShadow(Shadows.card),
    },
    hamburgerIcon: {
      width: 14,
      height: 11,
      justifyContent: 'space-between',
    },
    hamburgerBar: {
      height: 1.8,
      borderRadius: 1,
      backgroundColor: t.text,
    },
    brandBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 28,
      paddingStart: 20,
    },
    brandEmblem: {
      position: 'absolute',
      start: 0,
      width: 24,
      height: 24,
      zIndex: 2,
    },
    brandPill: {
      backgroundColor: t.surface,
      borderRadius: 4,
      paddingStart: 10,
      paddingEnd: 8,
      height: 22,
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: 'rgba(227, 30, 36, 0.25)',
    },
    brandText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.black,
      letterSpacing: 1.4,
    },
    brandTextAd: {
      color: t.text,
    },
    brandTextStreet: {
      color: BrandColors.primary,
    },
    rightPillBtn: {
      height: 34,
      paddingHorizontal: 14,
      borderRadius: 14,
      backgroundColor: ADBOOKS_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: ADBOOKS_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 6,
      elevation: 4,
    },
    rightPillText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
      letterSpacing: -0.2,
    },
    moduleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    backChevronBtn: {
      width: 30,
      height: 30,
      borderRadius: Radii.sm,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.scheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.65)',
      borderWidth: 1,
      borderColor: t.border,
    },
    moduleBadge: {
      width: 101,
      height: 24,
      borderRadius: 5,
    },
    pageTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.6,
      color: t.text,
      marginTop: 12,
    },
    inlineTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 4,
    },
    inlineTitleText: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 23,
      lineHeight: 28,
      letterSpacing: -0.6,
      color: t.text,
    },
  });
