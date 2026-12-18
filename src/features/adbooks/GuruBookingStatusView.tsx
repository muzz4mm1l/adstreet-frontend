import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { iosShadow, BrandColors, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';
import {
  ADBOOKS_PALETTE,
  AdBooksBooking,
  AdBooksGuru,
  cancelGuruBooking,
} from './adBooksData';
import { AdBooksHeader } from './AdBooksHeader';
import { BookingSummaryHeroCard, CALENDAR_3D } from './AdBooksParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface GuruBookingStatusViewProps {
  guru: AdBooksGuru;
  booking: AdBooksBooking;
  onBack: () => void;
  onDoneHome: () => void;
  onOpenAddCompany: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 321:504 — Booking Status card with 3D calendar, Requested pill, Cancel & Contact Guru CTAs. */
export const GuruBookingStatusView: React.FC<GuruBookingStatusViewProps> = ({
  guru,
  booking,
  onBack,
  onDoneHome,
  onOpenAddCompany,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;

  const shortDate = booking.preferredDate.split(',')[0]?.trim() || 'Aug 30';
  const isCancelled = booking.status === 'Cancelled';

  const handleCancelBooking = () => {
    if (isCancelled) {
      onDoneHome();
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    cancelGuruBooking(booking.id);
    appToast.info('Booking cancelled', `Your session request with ${guru.name} has been cancelled.`);
  };

  const handleContactGuru = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    appToast.success(
      `Message sent to ${guru.name}`,
      'We opened a direct note with your booking schedule.',
    );
  };

  return (
    <View style={styles.root}>
      <StickyTopBar logo="adbooks" sticky={sticky} title="adbooks" onBack={onBack} onOpenMenu={onOpenMenu} />
      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE,
        }}>
        <AdBooksHeader
          showBadge={false}
          showBackChevron
          onBack={onBack}
          onOpenMenu={onOpenMenu}
          onPressBrand={onPressBrand}
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          onPressAddCompany={onOpenAddCompany}>
          <BookingSummaryHeroCard
            guru={guru}
            dateLabel={shortDate}
            rateLabel={`PKR ${guru.sessionRatePkr.toLocaleString()}`}
            occasionLabel={booking.occasionType}
          />
        </AdBooksHeader>

        <Animated.View
          entering={reduceMotion ? undefined : FadeInDown.duration(260)}
          style={styles.bodyPad}>
          <View style={styles.statusCard}>
            <Image
              source={CALENDAR_3D}
              style={styles.calendarIcon}
              contentFit="contain"
            />
            <Text maxFontSizeMultiplier={1.25} style={styles.statusHeading}>
              Booking Status
            </Text>
            <View
              style={[
                styles.statusBadge,
                isCancelled && styles.statusBadgeCancelled,
              ]}>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[
                  styles.statusBadgeText,
                  isCancelled && styles.statusBadgeCancelledText,
                ]}>
                {booking.status}
              </Text>
            </View>
          </View>

          <View style={styles.actionsRow}>
            <HapticPressable
              haptic="light"
              scaleTo={0.96}
              borderRadius={16}
              onPress={handleCancelBooking}
              accessibilityRole="button"
              accessibilityLabel={isCancelled ? 'Done' : 'Cancel Booking'}
              style={styles.cancelBtn}>
              <Text maxFontSizeMultiplier={1.2} style={styles.cancelText}>
                {isCancelled ? 'Back to Directory' : 'Cancel Booking'}
              </Text>
            </HapticPressable>

            <HapticPressable
              haptic="medium"
              scaleTo={0.96}
              borderRadius={16}
              onPress={handleContactGuru}
              accessibilityRole="button"
              accessibilityLabel={`Contact ${guru.name}`}
              style={styles.contactBtn}>
              <Text maxFontSizeMultiplier={1.2} style={styles.contactText}>
                Contact Guru
              </Text>
            </HapticPressable>
          </View>
        </Animated.View>
        <PoweredBy />
      </Animated.ScrollView>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADBOOKS_PALETTE.lightCanvas,
    },
    bodyPad: {
      paddingHorizontal: 16,
      marginTop: 8,
      gap: 20,
    },
    statusCard: {
      borderRadius: 20,
      paddingVertical: 28,
      paddingHorizontal: 20,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      alignItems: 'center',
      gap: 12,
      ...iosShadow(Shadows.card),
    },
    calendarIcon: {
      width: 78,
      height: 78,
    },
    statusHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 21,
      color: t.text,
    },
    statusBadge: {
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: t.primaryTint,
    },
    statusBadgeText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: BrandColors.primary,
    },
    statusBadgeCancelled: {
      backgroundColor: t.surfaceAlt,
    },
    statusBadgeCancelledText: {
      color: t.textSecondary,
    },
    actionsRow: {
      flexDirection: 'row',
      gap: 14,
    },
    cancelBtn: {
      flex: 1,
      minHeight: 50,
      borderRadius: 16,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
      ...iosShadow(Shadows.card),
    },
    cancelText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.bold,
      color: t.text,
    },
    contactBtn: {
      flex: 1,
      minHeight: 50,
      borderRadius: 16,
      backgroundColor: ADBOOKS_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: ADBOOKS_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 10,
      elevation: 4,
    },
    contactText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
  });
