import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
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
  AdBooksPaymentMethod,
  createGuruBooking,
} from './adBooksData';
import { creditAdCoins, spendAdCoins, useWalletStore } from '@/features/wallet/walletData';
import { AdBooksHeader } from './AdBooksHeader';
import {
  ADCOIN_ICON,
  BANK_ICON,
  BookingSummaryHeroCard,
  CARD_ICON,
} from './AdBooksParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface GuruOrderSummaryViewProps {
  guru: AdBooksGuru;
  occasionType: string;
  preferredDate: string;
  message: string;
  onBack: () => void;
  onBooked: (booking: AdBooksBooking) => void;
  onOpenAddCompany: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 320:322 — Order Summary, Payment Method selection & Insufficient AdCoins top-up gate. */
export const GuruOrderSummaryView: React.FC<GuruOrderSummaryViewProps> = ({
  guru,
  occasionType,
  preferredDate,
  message,
  onBack,
  onBooked,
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
  const { adCoins: adCoinBalance } = useWalletStore();

  const [method, setMethod] = useState<AdBooksPaymentMethod>('adcoins');

  const shortDate = preferredDate.split(',')[0]?.trim() || 'Aug 30';
  const deficit = Math.max(0, guru.requiredAdCoins - adCoinBalance);
  const isInsufficient = method === 'adcoins' && deficit > 0;

  const handleBuyAdCoins = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const packAmount = Math.max(50, deficit + 10);
    creditAdCoins(packAmount, 'Purchased AdCoins');
    appToast.success(
      'AdCoins added',
      `Credited ${packAmount} AdCoins to your wallet balance.`,
    );
  };

  const handleConfirm = () => {
    if (isInsufficient) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      appToast.warning('Insufficient AdCoins', `You need ${deficit} more AdCoins or choose another method.`);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (method === 'adcoins' && !spendAdCoins(guru.requiredAdCoins, `Booked ${guru.name}`)) {
      appToast.warning('Insufficient AdCoins', `You need ${deficit} more AdCoins or choose another method.`);
      return;
    }
    const created = createGuruBooking({
      guruId: guru.id,
      occasionType,
      preferredDate,
      message,
      paymentMethod: method,
    });
    appToast.success('Booking requested', `Your request with ${guru.name} has been sent.`);
    onBooked(created);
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
          inlineTitleWithBack
          title="Order Summary"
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
            occasionLabel={occasionType}
          />
        </AdBooksHeader>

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
                  rightNote: 'with discount',
                  icon: ADCOIN_ICON,
                },
                {
                  id: 'card',
                  label: 'Pay with Credit/Debit Card',
                  rightNote: undefined,
                  icon: CARD_ICON,
                },
                {
                  id: 'bank',
                  label: 'Pay with Bank Transfer',
                  rightNote: undefined,
                  icon: BANK_ICON,
                },
              ] as {
                id: AdBooksPaymentMethod;
                label: string;
                rightNote?: string;
                icon: any;
              }[]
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
                  {opt.rightNote ? (
                    <Text maxFontSizeMultiplier={1.15} style={styles.discountNote}>
                      {opt.rightNote}
                    </Text>
                  ) : selected ? (
                    <Ionicons name="checkmark-circle" size={18} color={BrandColors.primary} />
                  ) : null}
                </HapticPressable>
              );
            })}
          </View>

          {isInsufficient && (
            <Animated.View
              entering={reduceMotion ? undefined : FadeInDown.duration(220)}
              style={styles.deficitCard}>
              <View style={styles.deficitHeader}>
                <Ionicons name="alert-circle-outline" size={14} color={BrandColors.primary} />
                <Text maxFontSizeMultiplier={1.2} style={styles.deficitTitle}>
                  Insufficient AdCoins
                </Text>
              </View>

              <View style={styles.balanceLine}>
                <Text maxFontSizeMultiplier={1.2} style={styles.balanceLabel}>
                  Available Balance
                </Text>
                <View style={styles.coinValueRow}>
                  <Image source={ADCOIN_ICON} style={styles.coinSmall} contentFit="contain" />
                  <Text maxFontSizeMultiplier={1.2} style={styles.coinValue}>
                    {adCoinBalance}
                  </Text>
                </View>
              </View>

              <View style={styles.hairline} />

              <View style={styles.balanceLine}>
                <Text maxFontSizeMultiplier={1.2} style={styles.balanceLabel}>
                  Required
                </Text>
                <View style={styles.coinValueRow}>
                  <Image source={ADCOIN_ICON} style={styles.coinSmall} contentFit="contain" />
                  <Text maxFontSizeMultiplier={1.2} style={styles.coinValue}>
                    {guru.requiredAdCoins}
                  </Text>
                </View>
              </View>

              <View style={styles.buyBanner}>
                <View style={styles.buyLeft}>
                  <Text maxFontSizeMultiplier={1.2} style={styles.buyTitle}>
                    You need {deficit} more AdCoins.
                  </Text>
                  <Text maxFontSizeMultiplier={1.2} style={styles.buySubtitle}>
                    Buy AdCoins to continue with this action.
                  </Text>
                </View>

                <HapticPressable
                  haptic="medium"
                  scaleTo={0.95}
                  borderRadius={10}
                  onPress={handleBuyAdCoins}
                  style={styles.buyBtn}>
                  <Text maxFontSizeMultiplier={1.2} style={styles.buyBtnText}>
                    Buy AdCoins
                  </Text>
                </HapticPressable>
              </View>
            </Animated.View>
          )}

          <HapticPressable
            haptic={isInsufficient ? 'none' : 'medium'}
            scaleTo={isInsufficient ? 1 : 0.97}
            borderRadius={16}
            onPress={handleConfirm}
            accessibilityRole="button"
            accessibilityState={{ disabled: isInsufficient }}
            style={[
              styles.confirmBtn,
              isInsufficient ? styles.confirmBtnDisabled : styles.confirmBtnActive,
            ]}>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[
                styles.confirmText,
                isInsufficient && styles.confirmTextDisabled,
              ]}>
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
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADBOOKS_PALETTE.lightCanvas,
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
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.72)',
      borderWidth: 1,
      borderColor: t.border,
      ...iosShadow(Shadows.card),
    },
    methodRowActive: {
      borderColor: ADBOOKS_PALETTE.accentRed,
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
      fontSize: 13,
      color: t.textSecondary,
    },
    deficitCard: {
      borderRadius: 14,
      padding: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 8,
      ...iosShadow(Shadows.card),
    },
    deficitHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    deficitTitle: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    balanceLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    balanceLabel: {
      fontSize: 13,
      color: t.textSecondary,
    },
    coinValueRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    coinSmall: {
      width: 16,
      height: 16,
    },
    coinValue: {
      fontSize: 15,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    hairline: {
      height: 1,
      backgroundColor: t.border,
    },
    buyBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 10,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : '#FFFFFF',
      borderWidth: 1,
      borderColor: t.border,
      gap: 10,
      marginTop: 2,
    },
    buyLeft: {
      flex: 1,
      gap: 3,
    },
    buyTitle: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    buySubtitle: {
      fontSize: 13,
      color: t.textSecondary,
    },
    buyBtn: {
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderRadius: 10,
      backgroundColor: ADBOOKS_PALETTE.accentRed,
    },
    buyBtnText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
    confirmBtn: {
      minHeight: 52,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 6,
    },
    confirmBtnDisabled: {
      backgroundColor: ADBOOKS_PALETTE.disabledBg,
    },
    confirmBtnActive: {
      backgroundColor: ADBOOKS_PALETTE.accentRed,
      shadowColor: ADBOOKS_PALETTE.accentRed,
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
    confirmTextDisabled: {
      color: ADBOOKS_PALETTE.disabledText,
    },
  });
