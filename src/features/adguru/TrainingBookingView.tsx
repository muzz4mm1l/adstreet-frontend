import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';
import {
  ADGURU_PALETTE,
  AdGuruItem,
  reserveTrainingSeat,
} from './adGuruData';
import { AdGuruHeader } from './AdGuruHeader';
import { ADGURU_COVERS, DurationBadge, GuruMiniCard } from './AdGuruParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import Animated from 'react-native-reanimated';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface TrainingBookingViewProps {
  training: AdGuruItem;
  onBack: () => void;
  onOpenMyCourses: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 335:2740 — Detail & Booking screen with Seats Remaining & Reserve Seat CTA. */
export const TrainingBookingView: React.FC<TrainingBookingViewProps> = ({
  training,
  onBack,
  onOpenMyCourses,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const insets = useSafeAreaInsets();
  const seats = training.seatsRemaining ?? 17;

  const handleReserve = () => {
    if (training.booked) return;
    reserveTrainingSeat(training.id);
    appToast.success(
      'Seat reserved',
      `Your spot in ${training.title} with ${training.guruName} is confirmed.`,
    );
  };

  return (
    <View style={styles.root}>
      <StickyTopBar logo="adguru" sticky={sticky} title="adguru" onBack={onBack} onOpenMenu={onOpenMenu} />
      <AdGuruHeader
        showBackChevron
        onBack={onBack}
        onOpenMenu={onOpenMenu}
        onPressBrand={onPressBrand}
        onOpenSearch={onOpenSearch}
        onOpenNotifications={onOpenNotifications}
        onPressRightPill={onOpenMyCourses}
        rightPillLabel="My Courses"
      />

      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
        ]}>
        <Text style={styles.pageTitle}>Detail &amp; Booking</Text>

        {/* Glass Summary Booking Card */}
        <View style={styles.bookingCard}>
          <Image
            source={ADGURU_COVERS[training.coverVariant]}
            style={styles.thumb}
            contentFit="cover"
          />

          <View style={styles.cardBody}>
            <DurationBadge label={training.durationLabel} />

            <Text style={styles.cardTitle} numberOfLines={2}>
              {training.title}
            </Text>

            <GuruMiniCard name={training.guruName} />

            <View style={styles.seatsBox}>
              <Text style={styles.seatsLabel}>
                Seats Remaining:{' '}
                <Text style={styles.seatsCount}>{seats}</Text>
              </Text>
            </View>
          </View>
        </View>

        {/* Workshop highlights */}
        <View style={styles.detailsBlock}>
          <Text style={styles.subHeading}>Session Overview</Text>
          <Text style={styles.overviewText}>{training.overview}</Text>
        </View>

        {/* Primary CTA */}
        <HapticPressable
          haptic="medium"
          scaleTo={0.98}
          borderRadius={Radii.lg}
          disabled={training.booked}
          onPress={handleReserve}
          accessibilityRole="button"
          accessibilityLabel={training.booked ? 'Seat Reserved' : 'Reserve Seat'}
          style={[styles.reserveBtn, training.booked && styles.reserveBtnDone]}>
          {training.booked && (
            <Ionicons name="checkmark-circle" size={19} color="#FFFFFF" />
          )}
          <Text style={styles.reserveBtnText}>
            {training.booked ? 'Seat Reserved' : 'Reserve Seat'}
          </Text>
        </HapticPressable>
        <PoweredBy />
      </Animated.ScrollView>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADGURU_PALETTE.lightCanvas,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 10,
    },
    pageTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 24,
      lineHeight: 30,
      color: t.text,
      marginBottom: 16,
    },
    bookingCard: {
      flexDirection: 'row',
      padding: 14,
      borderRadius: 20,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.8)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.94)',
      gap: 14,
      ...iosShadow(Shadows.card),
    },
    thumb: {
      width: 132,
      height: 148,
      borderRadius: 16,
      backgroundColor: t.surfaceAlt,
    },
    cardBody: {
      flex: 1,
      gap: 10,
      alignItems: 'flex-start',
    },
    cardTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      lineHeight: 22,
      color: t.text,
    },
    seatsBox: {
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : 'rgba(255, 255, 255, 0.55)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.9)',
      ...iosShadow(Shadows.card),
    },
    seatsLabel: {
      fontSize: 13,
      color: t.textMuted,
    },
    seatsCount: {
      fontFamily: SwitzerFonts.bold,
      color: t.text,
    },
    detailsBlock: {
      marginTop: 22,
      gap: 8,
    },
    subHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 18,
      color: t.text,
    },
    overviewText: {
      fontSize: 14,
      lineHeight: 21,
      color: t.textSecondary,
    },
    reserveBtn: {
      marginTop: 26,
      minHeight: 58,
      borderRadius: Radii.lg,
      backgroundColor: BrandColors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      ...Shadows.buttonGlow,
    },
    reserveBtnDone: {
      backgroundColor: '#10B981',
    },
    reserveBtnText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
  });
