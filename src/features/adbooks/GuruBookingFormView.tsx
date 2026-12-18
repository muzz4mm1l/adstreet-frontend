import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { ADBOOKS_PALETTE, AdBooksGuru } from './adBooksData';
import { AdBooksHeader } from './AdBooksHeader';
import { GuruAvatarTile, RateStripCard, VERIFIED_BADGE } from './AdBooksParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const OCCASION_OPTIONS = [
  'Consultation',
  'Brand Strategy Audit',
  'Campaign Review',
  'Keynote Session',
] as const;

const DATE_SLOTS = [
  'Aug 30, 3:00 PM',
  'Sep 02, 11:00 AM',
  'Sep 05, 4:30 PM',
  'Sep 09, 2:00 PM',
] as const;

interface GuruBookingFormViewProps {
  guru: AdBooksGuru;
  initialOccasion: string;
  initialDate: string;
  initialMessage: string;
  onBack: () => void;
  onContinue: (draft: {
    occasionType: string;
    preferredDate: string;
    message: string;
  }) => void;
  onOpenAddCompany: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 320:212 — Guru Booking form with Occasion Type, Preferred Date/Time & Budget Confirmation. */
export const GuruBookingFormView: React.FC<GuruBookingFormViewProps> = ({
  guru,
  initialOccasion,
  initialDate,
  initialMessage,
  onBack,
  onContinue,
  onOpenAddCompany,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;

  const [occasionType, setOccasionType] = useState(initialOccasion || 'Consultation');
  const [occasionMenuOpen, setOccasionMenuOpen] = useState(false);
  const [preferredDate, setPreferredDate] = useState(initialDate || 'Aug 30, 3:00 PM');
  const [dateMenuOpen, setDateMenuOpen] = useState(false);
  const [message, setMessage] = useState(initialMessage);

  const handleContinue = () => {
    if (!occasionType.trim() || !preferredDate.trim() || !message.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      appToast.warning('Complete booking details', 'Select occasion, date/time, and include a brief message.');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    onContinue({
      occasionType: occasionType.trim(),
      preferredDate: preferredDate.trim(),
      message: message.trim(),
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StickyTopBar logo="adbooks" sticky={sticky} title="adbooks" onBack={onBack} onOpenMenu={onOpenMenu} />
      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
          <View style={styles.heroRow}>
            <GuruAvatarTile guru={guru} size={65} />
            <View style={styles.heroTextCol}>
              <View style={styles.nameRow}>
                <Text maxFontSizeMultiplier={1.2} style={styles.guruName}>
                  {guru.name}
                </Text>
                {guru.isVerified && (
                  <View style={styles.verifiedChip}>
                    <Image
                      source={VERIFIED_BADGE}
                      style={styles.verifiedImg}
                      contentFit="contain"
                    />
                  </View>
                )}
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.guruRole}>
                {guru.fullRole}
              </Text>
            </View>
          </View>
        </AdBooksHeader>

        <View style={styles.bodyPad}>
          <Text maxFontSizeMultiplier={1.25} style={styles.pageTitle}>
            Guru Booking
          </Text>

          {/* Occasion Type Dropdown Pill */}
          <HapticPressable
            haptic="selection"
            scaleTo={0.99}
            borderRadius={Radii.pill}
            onPress={() => {
              setDateMenuOpen(false);
              setOccasionMenuOpen((v) => !v);
            }}
            style={styles.selectorPill}>
            <Text maxFontSizeMultiplier={1.2} style={styles.selectorText}>
              {occasionType ? `${occasionType}` : 'Occasion Type *'}
            </Text>
            <Ionicons
              name={occasionMenuOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={theme.textSecondary}
            />
          </HapticPressable>

          {occasionMenuOpen && (
            <Animated.View
              entering={reduceMotion ? undefined : FadeInDown.duration(180)}
              style={styles.chipsDropdown}>
              {OCCASION_OPTIONS.map((opt) => {
                const active = occasionType === opt;
                return (
                  <HapticPressable
                    key={opt}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setOccasionType(opt);
                      setOccasionMenuOpen(false);
                    }}
                    style={[styles.dropChip, active && styles.dropChipActive]}>
                    <Text
                      maxFontSizeMultiplier={1.2}
                      style={[styles.dropChipText, active && styles.dropChipTextActive]}>
                      {opt}
                    </Text>
                  </HapticPressable>
                );
              })}
            </Animated.View>
          )}

          {/* Preferred Date/Time Selector Pill */}
          <HapticPressable
            haptic="selection"
            scaleTo={0.99}
            borderRadius={Radii.pill}
            onPress={() => {
              setOccasionMenuOpen(false);
              setDateMenuOpen((v) => !v);
            }}
            style={styles.selectorPill}>
            <Text maxFontSizeMultiplier={1.2} style={styles.selectorText}>
              {preferredDate || 'Preferred Date/Time *'}
            </Text>
            <Ionicons name="calendar-outline" size={18} color={BrandColors.primary} />
          </HapticPressable>

          {dateMenuOpen && (
            <Animated.View
              entering={reduceMotion ? undefined : FadeInDown.duration(180)}
              style={styles.chipsDropdown}>
              {DATE_SLOTS.map((slot) => {
                const active = preferredDate === slot;
                return (
                  <HapticPressable
                    key={slot}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setPreferredDate(slot);
                      setDateMenuOpen(false);
                    }}
                    style={[styles.dropChip, active && styles.dropChipActive]}>
                    <Text
                      maxFontSizeMultiplier={1.2}
                      style={[styles.dropChipText, active && styles.dropChipTextActive]}>
                      {slot}
                    </Text>
                  </HapticPressable>
                );
              })}
            </Animated.View>
          )}

          {/* Message Input */}
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Message *"
            placeholderTextColor={theme.textMuted}
            multiline
            style={styles.messageBox}
          />

          <Text maxFontSizeMultiplier={1.25} style={styles.subHeading}>
            Budget Confirmation
          </Text>

          <RateStripCard
            bookingsOpen={guru.bookingsOpen}
            rateLabel={guru.sessionRateLabel}
          />

          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={16}
            onPress={handleContinue}
            accessibilityRole="button"
            accessibilityLabel="Continue to Payment"
            style={styles.continueBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.continueBtnText}>
              Continue to Payment
            </Text>
          </HapticPressable>
        </View>
        <PoweredBy />
      </Animated.ScrollView>
    </KeyboardAvoidingView>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADBOOKS_PALETTE.lightCanvas,
    },
    heroRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginTop: 12,
    },
    heroTextCol: {
      flex: 1,
      gap: 4,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    guruName: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 21,
      color: t.text,
    },
    verifiedChip: {
      width: 24,
      height: 24,
      borderRadius: 7,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : 'rgba(255,255,255,0.75)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    verifiedImg: {
      width: 15,
      height: 15,
    },
    guruRole: {
      fontSize: 14,
      color: t.textSecondary,
    },
    bodyPad: {
      paddingHorizontal: 16,
      gap: 12,
      marginTop: 6,
    },
    pageTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 23,
      color: t.text,
      marginBottom: 4,
    },
    selectorPill: {
      minHeight: 46,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      ...iosShadow(Shadows.card),
    },
    selectorText: {
      fontSize: 15,
      color: t.text,
    },
    chipsDropdown: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      padding: 10,
      borderRadius: 16,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
    },
    dropChip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: Radii.pill,
      backgroundColor: t.surfaceAlt,
      borderWidth: 1,
      borderColor: t.border,
    },
    dropChipActive: {
      backgroundColor: 'rgba(227, 30, 36, 0.10)',
      borderColor: BrandColors.primary,
    },
    dropChipText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.textSecondary,
    },
    dropChipTextActive: {
      color: BrandColors.primary,
    },
    messageBox: {
      minHeight: 98,
      borderRadius: 16,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 16,
      paddingTop: 14,
      fontSize: 15,
      color: t.text,
      textAlignVertical: 'top',
    },
    subHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 19,
      color: t.text,
      marginTop: 6,
    },
    continueBtn: {
      minHeight: 50,
      borderRadius: 16,
      backgroundColor: ADBOOKS_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 10,
      shadowColor: ADBOOKS_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 10,
      elevation: 4,
    },
    continueBtnText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
  });
