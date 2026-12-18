import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { iosShadow, BrandColors, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';
import { ADCOIN_ICON, BANK_ICON, CARD_ICON } from '../adbooks/AdBooksParts';
import {
  ADMEET_PALETTE,
  AdMeetEvent,
  AdMeetTicketPass,
  AdMeetTicketTier,
  purchaseEventTicket,
} from './adMeetData';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import Animated from 'react-native-reanimated';
import { AdMeetHeader } from './AdMeetHeader';
import { EventSummaryMiniCard } from './AdMeetParts';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

type Method = 'adcoins' | 'card' | 'bank';

interface TicketCheckoutViewProps {
  event: AdMeetEvent;
  tier: AdMeetTicketTier;
  onBack: () => void;
  onConfirmed: (pass: AdMeetTicketPass) => void;
  // Disabled AdMeet feature (My Tickets):
  onOpenTickets?: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 234:4712 — Ticket Details summary + Payment Method + Confirm & Pay. */
export const TicketCheckoutView: React.FC<TicketCheckoutViewProps> = ({
  event,
  tier,
  onBack,
  onConfirmed,
  onOpenTickets,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const insets = useSafeAreaInsets();
  const [method, setMethod] = useState<Method>('adcoins');

  const handlePay = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const pass = purchaseEventTicket({
      event,
      tier,
      paymentMethod: method,
    });
    appToast.success(
      'Registration confirmed',
      // `${event.title} (${tier.name}) added to My Tickets.`,
      `${event.title} (${tier.name}) booking confirmed.`,
    );
    onConfirmed(pass);
  };

  return (
    <View style={styles.root}>
      <StickyTopBar logo="admeet" sticky={sticky} title="AdMeet" onBack={onBack} onOpenMenu={onOpenMenu} />
      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE,
        }}>
        <AdMeetHeader
          showBackChevron
          onBack={onBack}
          onOpenMenu={onOpenMenu}
          onPressBrand={onPressBrand}
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          // Disabled AdMeet feature (My Tickets):
          // onPressRightPill={onOpenTickets}
          // rightPillLabel="My Tickets"
          title="Ticket Details">
          <EventSummaryMiniCard
            event={event}
            topBadge1={event.dateLabel}
            topBadge2={tier.priceLabel}
            topBadge3={tier.name}
          />
        </AdMeetHeader>

        <View style={styles.bodyPad}>
          <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
            Payment Method
          </Text>

          <View style={styles.methodsStack}>
            {(
              [
                {
                  id: 'adcoins',
                  label: 'Pay with AdCoins',
                  note: 'with discount',
                  icon: ADCOIN_ICON,
                },
                {
                  id: 'card',
                  label: 'Pay with Credit/Debit Card',
                  note: undefined,
                  icon: CARD_ICON,
                },
                {
                  id: 'bank',
                  label: 'Pay with Bank Transfer',
                  note: undefined,
                  icon: BANK_ICON,
                },
              ] as { id: Method; label: string; note?: string; icon: any }[]
            ).map((opt) => {
              const selected = method === opt.id;
              return (
                <HapticPressable
                  key={opt.id}
                  haptic="selection"
                  scaleTo={0.985}
                  borderRadius={12}
                  onPress={() => setMethod(opt.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={[styles.methodRow, selected && styles.methodRowActive]}>
                  <View style={styles.methodLeft}>
                    <Image source={opt.icon} style={styles.methodIcon} contentFit="contain" />
                    <Text maxFontSizeMultiplier={1.2} style={styles.methodLabel}>
                      {opt.label}
                    </Text>
                  </View>
                  {opt.note ? (
                    <Text maxFontSizeMultiplier={1.15} style={styles.discountNote}>
                      {opt.note}
                    </Text>
                  ) : selected ? (
                    <Ionicons name="checkmark-circle" size={18} color={BrandColors.primary} />
                  ) : null}
                </HapticPressable>
              );
            })}
          </View>

          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={16}
            onPress={handlePay}
            accessibilityRole="button"
            accessibilityLabel="Confirm and Pay"
            style={styles.confirmBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.confirmText}>
              Confirm & Pay
            </Text>
          </HapticPressable>
        </View>
        <PoweredBy />
      </Animated.ScrollView>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADMEET_PALETTE.lightCanvas,
    },
    bodyPad: {
      paddingHorizontal: 16,
      marginTop: 8,
      gap: 14,
    },
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 21,
      color: t.text,
    },
    methodsStack: {
      gap: 10,
    },
    methodRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 44,
      paddingHorizontal: 12,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderWidth: 1,
      borderColor: t.border,
      ...iosShadow(Shadows.card),
    },
    methodRowActive: {
      borderColor: ADMEET_PALETTE.accentRed,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : '#FFFFFF',
    },
    methodLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    methodIcon: {
      width: 20,
      height: 20,
    },
    methodLabel: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    discountNote: {
      fontSize: 12,
      color: t.textSecondary,
    },
    confirmBtn: {
      minHeight: 52,
      borderRadius: 16,
      backgroundColor: ADMEET_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 10,
      shadowColor: ADMEET_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 10,
      elevation: 4,
    },
    confirmText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
  });
