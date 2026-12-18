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
import * as ImagePicker from 'expo-image-picker';
import Animated, {
  FadeInLeft,
  FadeInRight,
  FadeOutLeft,
  FadeOutRight,
  useReducedMotion,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADMEET_PALETTE,
  AdMeetEvent,
  AdMeetSpeaker,
  AVAILABLE_SPEAKERS,
  publishNewEvent,
} from './adMeetData';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { AdMeetHeader } from './AdMeetHeader';
import {
  EventDatePill,
  EventFormatBadge,
  EventLocationMeta,
  EventPricePill,
  HOST_AVATAR,
  SpeakerMiniTile,
} from './AdMeetParts';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const STEP_ITEMS = [
  { num: '01', label: 'Details' },
  { num: '02', label: 'Speakers' },
  { num: '03', label: 'Ticket' },
  { num: '04', label: 'Sponsorship' },
  { num: '05', label: 'Review' },
] as const;

interface CreateEventWizardViewProps {
  onBack: () => void;
  onPublished: (event: AdMeetEvent) => void;
  onOpenTickets: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 239:380, 242:758, 243:906, 243:1196 — 5-Step Create Event Wizard. */
export const CreateEventWizardView: React.FC<CreateEventWizardViewProps> = ({
  onBack,
  onPublished,
  onOpenTickets,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const sticky = useStickyBar(120);
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;

  const [stepIndex, setStepIndex] = useState(0);
  const [navDir, setNavDir] = useState<'forward' | 'back'>('forward');

  // Step 1 — Details
  const [coverUri, setCoverUri] = useState<string | undefined>(undefined);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('Aug 30');
  const [venue, setVenue] = useState('');
  const [description, setDescription] = useState('');

  // Step 2 — Speakers
  const [selectedSpeakers, setSelectedSpeakers] = useState<AdMeetSpeaker[]>([
    AVAILABLE_SPEAKERS[0],
  ]);

  // Step 3 — Ticket
  const [slabName, setSlabName] = useState('Early Bird');
  const [ticketPrice, setTicketPrice] = useState(3000);
  const [ticketQty, setTicketQty] = useState(150);

  // Step 4 — Sponsorship
  const [sponsorUri, setSponsorUri] = useState<string | undefined>(undefined);
  const [sponsorTier, setSponsorTier] = useState('Gold Partner');
  const [sponsorPrice, setSponsorPrice] = useState(50000);
  const [sponsorBenefits, setSponsorBenefits] = useState(
    'Stage branding, keynote intro & 4 VIP passes',
  );

  const pickImage = async (target: 'cover' | 'sponsor') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        appToast.warning('Photo permission needed', 'Allow gallery access to upload an event image.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: target === 'cover' ? [16, 9] : [1, 1],
        quality: 0.85,
      });
      if (!res.canceled && res.assets[0]?.uri) {
        if (target === 'cover') setCoverUri(res.assets[0].uri);
        else setSponsorUri(res.assets[0].uri);
      }
    } catch {
      appToast.info('Picker unavailable', 'Using default banner image.');
    }
  };

  const toggleSpeaker = (sp: AdMeetSpeaker) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedSpeakers((prev) => {
      const exists = prev.some((s) => s.id === sp.id);
      if (exists) {
        return prev.length > 1 ? prev.filter((s) => s.id !== sp.id) : prev;
      }
      return [...prev, sp];
    });
  };

  const goNext = () => {
    if (stepIndex === 0 && (!eventTitle.trim() || !venue.trim() || !description.trim())) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      appToast.warning('Complete event details', 'Enter Event Title, Venue, and Description.');
      return;
    }
    if (stepIndex === 2 && !slabName.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      appToast.warning('Slab name required', 'Enter a ticket slab title such as Early Bird.');
      return;
    }
    if (stepIndex === 3 && (!sponsorTier.trim() || !sponsorBenefits.trim())) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      appToast.warning('Sponsorship details required', 'Enter tier name and benefits.');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setNavDir('forward');
    setStepIndex((i) => Math.min(4, i + 1));
  };

  const goPrev = () => {
    if (stepIndex === 0) return;
    Haptics.selectionAsync().catch(() => {});
    setNavDir('back');
    setStepIndex((i) => Math.max(0, i - 1));
  };

  const handlePublish = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const created = publishNewEvent({
      title: eventTitle.trim() || 'AdSummit Pakistan 2025',
      dateLabel: eventDate.trim() || 'Aug 30',
      venue: venue.trim() || 'Karachi',
      description:
        description.trim() ||
        'Community leadership conference bringing brand builders together.',
      slabName: slabName.trim() || 'Early Bird',
      pricePkr: ticketPrice,
      sponsorTier: sponsorTier.trim(),
      speakers: selectedSpeakers,
      customCoverUri: coverUri,
    });
    appToast.success('Event published', `${created.title} is now live in AdMeet.`);
    onPublished(created);
  };

  const enterAnim = reduceMotion
    ? undefined
    : navDir === 'back'
      ? FadeInLeft.duration(220)
      : FadeInRight.duration(220);
  const exitAnim = reduceMotion
    ? undefined
    : navDir === 'back'
      ? FadeOutRight.duration(160)
      : FadeOutLeft.duration(160);

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StickyTopBar logo="admeet" sticky={sticky} title="AdMeet" onBack={stepIndex > 0 ? goPrev : onBack} onOpenMenu={onOpenMenu} />
      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE,
        }}>
        <AdMeetHeader
          showBackChevron
          onBack={stepIndex > 0 ? goPrev : onBack}
          onOpenMenu={onOpenMenu}
          onPressBrand={onPressBrand}
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          onPressRightPill={onOpenTickets}
          rightPillLabel="My Tickets"
          title="Create Event"
        />

        {/* 5-Step Progress Indicator */}
        <View style={styles.stepperRow}>
          {STEP_ITEMS.map((item, idx) => {
            const done = idx < stepIndex;
            const active = idx === stepIndex;
            return (
              <View key={item.num} style={styles.stepItem}>
                <View style={styles.stepNodeRow}>
                  {idx > 0 && (
                    <View
                      style={[
                        styles.stepLine,
                        (done || active) && styles.stepLineActive,
                      ]}
                    />
                  )}
                  <View
                    style={[
                      styles.stepBox,
                      (done || active) && styles.stepBoxActive,
                    ]}>
                    {done ? (
                      <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                    ) : (
                      <Text
                        maxFontSizeMultiplier={1.1}
                        style={[
                          styles.stepNumText,
                          active && styles.stepNumTextActive,
                        ]}>
                        {item.num}
                      </Text>
                    )}
                  </View>
                  {idx < STEP_ITEMS.length - 1 && (
                    <View
                      style={[
                        styles.stepLine,
                        done && styles.stepLineActive,
                      ]}
                    />
                  )}
                </View>
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.stepLabel, active && styles.stepLabelActive]}
                  numberOfLines={1}>
                  {item.label}
                </Text>
              </View>
            );
          })}
        </View>

        <Animated.View
          key={`step-${stepIndex}`}
          entering={enterAnim}
          exiting={exitAnim}
          style={styles.formPad}>
          {stepIndex === 0 && (
            <View style={styles.stepStack}>
              <View style={styles.bannerRow}>
                <Image
                  source={coverUri ? { uri: coverUri } : HOST_AVATAR}
                  style={styles.bannerPreview}
                  contentFit="cover"
                />
                <HapticPressable
                  haptic="light"
                  scaleTo={0.94}
                  borderRadius={10}
                  onPress={() => pickImage('cover')}
                  style={styles.cameraBtn}>
                  <Ionicons name="camera-outline" size={18} color={BrandColors.primary} />
                </HapticPressable>
              </View>

              <TextInput
                value={eventTitle}
                onChangeText={setEventTitle}
                placeholder="Event Title *"
                placeholderTextColor={theme.textMuted}
                style={styles.pillInput}
              />

              <View style={styles.dateInputWrap}>
                <TextInput
                  value={eventDate}
                  onChangeText={setEventDate}
                  placeholder="Date *"
                  placeholderTextColor={theme.textMuted}
                  style={styles.dateInputInner}
                />
                <Ionicons name="calendar-outline" size={18} color={BrandColors.primary} />
              </View>

              <TextInput
                value={venue}
                onChangeText={setVenue}
                placeholder="Venue *"
                placeholderTextColor={theme.textMuted}
                style={styles.pillInput}
              />

              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Description *"
                placeholderTextColor={theme.textMuted}
                multiline
                style={styles.textareaInput}
              />
            </View>
          )}

          {stepIndex === 1 && (
            <View style={styles.stepStack}>
              <Text maxFontSizeMultiplier={1.2} style={styles.stepHintTitle}>
                Select Featured Speakers
              </Text>
              <Text maxFontSizeMultiplier={1.25} style={styles.stepHintSub}>
                Tap to include or remove Gurus appearing on stage.
              </Text>
              <View style={styles.speakersList}>
                {AVAILABLE_SPEAKERS.map((sp) => {
                  const chosen = selectedSpeakers.some((s) => s.id === sp.id);
                  return (
                    <HapticPressable
                      key={sp.id}
                      haptic="selection"
                      scaleTo={0.985}
                      borderRadius={16}
                      onPress={() => toggleSpeaker(sp)}
                      style={[
                        styles.speakerRowPick,
                        chosen && styles.speakerRowPickActive,
                      ]}>
                      <SpeakerMiniTile speaker={sp} />
                      <Ionicons
                        name={chosen ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                        color={chosen ? BrandColors.primary : theme.textMuted}
                      />
                    </HapticPressable>
                  );
                })}
              </View>
            </View>
          )}

          {stepIndex === 2 && (
            <View style={styles.stepStack}>
              <TextInput
                value={slabName}
                onChangeText={setSlabName}
                placeholder="Slab Name *"
                placeholderTextColor={theme.textMuted}
                style={styles.pillInput}
              />

              <View style={styles.stepperInput}>
                <Text maxFontSizeMultiplier={1.2} style={styles.stepperInputLabel}>
                  Price: PKR {ticketPrice.toLocaleString()}
                </Text>
                <View style={styles.stepperBtns}>
                  <HapticPressable
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setTicketPrice((p) => Math.max(0, p - 500));
                    }}
                    style={styles.stepArrowBtn}>
                    <Ionicons name="chevron-down" size={16} color={theme.text} />
                  </HapticPressable>
                  <HapticPressable
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setTicketPrice((p) => p + 500);
                    }}
                    style={styles.stepArrowBtn}>
                    <Ionicons name="chevron-up" size={16} color={theme.text} />
                  </HapticPressable>
                </View>
              </View>

              <View style={styles.stepperInput}>
                <Text maxFontSizeMultiplier={1.2} style={styles.stepperInputLabel}>
                  Quantity: {ticketQty} seats
                </Text>
                <View style={styles.stepperBtns}>
                  <HapticPressable
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setTicketQty((q) => Math.max(10, q - 25));
                    }}
                    style={styles.stepArrowBtn}>
                    <Ionicons name="chevron-down" size={16} color={theme.text} />
                  </HapticPressable>
                  <HapticPressable
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setTicketQty((q) => q + 25);
                    }}
                    style={styles.stepArrowBtn}>
                    <Ionicons name="chevron-up" size={16} color={theme.text} />
                  </HapticPressable>
                </View>
              </View>
            </View>
          )}

          {stepIndex === 3 && (
            <View style={styles.stepStack}>
              <View style={styles.sponsorPhotoRow}>
                <Image
                  source={sponsorUri ? { uri: sponsorUri } : HOST_AVATAR}
                  style={styles.sponsorPreview}
                  contentFit="cover"
                />
                <HapticPressable
                  haptic="light"
                  scaleTo={0.94}
                  borderRadius={10}
                  onPress={() => pickImage('sponsor')}
                  style={styles.cameraBtn}>
                  <Ionicons name="camera-outline" size={18} color={BrandColors.primary} />
                </HapticPressable>
              </View>

              <TextInput
                value={sponsorTier}
                onChangeText={setSponsorTier}
                placeholder="Tier Name *"
                placeholderTextColor={theme.textMuted}
                style={styles.pillInput}
              />

              <View style={styles.stepperInput}>
                <Text maxFontSizeMultiplier={1.2} style={styles.stepperInputLabel}>
                  Price: PKR {sponsorPrice.toLocaleString()}
                </Text>
                <View style={styles.stepperBtns}>
                  <HapticPressable
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setSponsorPrice((p) => Math.max(5000, p - 5000));
                    }}
                    style={styles.stepArrowBtn}>
                    <Ionicons name="chevron-down" size={16} color={theme.text} />
                  </HapticPressable>
                  <HapticPressable
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setSponsorPrice((p) => p + 5000);
                    }}
                    style={styles.stepArrowBtn}>
                    <Ionicons name="chevron-up" size={16} color={theme.text} />
                  </HapticPressable>
                </View>
              </View>

              <TextInput
                value={sponsorBenefits}
                onChangeText={setSponsorBenefits}
                placeholder="Benefits *"
                placeholderTextColor={theme.textMuted}
                style={styles.pillInput}
              />
            </View>
          )}

          {stepIndex === 4 && (
            <View style={styles.reviewCard}>
              <Image
                source={
                  coverUri
                    ? { uri: coverUri }
                    : require('@/assets/images/admeet/event-cover.png')
                }
                style={styles.reviewThumb}
                contentFit="cover"
              />
              <View style={styles.reviewBody}>
                <View style={styles.reviewPills}>
                  <EventDatePill label={eventDate.trim() || 'Aug 30'} />
                  <EventPricePill label={`Starts - PKR ${ticketPrice.toLocaleString()}`} />
                </View>
                <Text maxFontSizeMultiplier={1.2} style={styles.reviewTitle}>
                  {eventTitle.trim() || 'AdSummit Pakistan 2025'}
                </Text>
                <View style={styles.reviewMetaRow}>
                  <EventFormatBadge label="Conference" />
                  <EventLocationMeta city={venue.trim() || 'Karachi'} />
                </View>
              </View>
            </View>
          )}

          {/* Footer Buttons */}
          {stepIndex === 4 ? (
            <HapticPressable
              haptic="medium"
              scaleTo={0.97}
              borderRadius={16}
              onPress={handlePublish}
              style={styles.publishBtn}>
              <Text maxFontSizeMultiplier={1.2} style={styles.publishText}>
                Publish Event
              </Text>
            </HapticPressable>
          ) : (
            <View style={styles.footerRow}>
              <HapticPressable
                haptic={stepIndex === 0 ? 'none' : 'light'}
                scaleTo={stepIndex === 0 ? 1 : 0.96}
                borderRadius={16}
                onPress={goPrev}
                accessibilityState={{ disabled: stepIndex === 0 }}
                style={[
                  styles.backBtn,
                  stepIndex === 0 ? styles.backBtnDisabled : styles.backBtnEnabled,
                ]}>
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[
                    styles.backBtnText,
                    stepIndex === 0 && styles.backBtnTextDisabled,
                  ]}>
                  Back
                </Text>
              </HapticPressable>

              <HapticPressable
                haptic="medium"
                scaleTo={0.96}
                borderRadius={16}
                onPress={goNext}
                style={styles.nextBtn}>
                <Text maxFontSizeMultiplier={1.2} style={styles.nextBtnText}>
                  {stepIndex === 3 ? 'Review' : 'Next'}
                </Text>
              </HapticPressable>
            </View>
          )}
        </Animated.View>
        <PoweredBy />
      </Animated.ScrollView>
    </KeyboardAvoidingView>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADMEET_PALETTE.lightCanvas,
    },
    stepperRow: {
      flexDirection: 'row',
      paddingHorizontal: 14,
      marginTop: 4,
      marginBottom: 16,
    },
    stepItem: {
      flex: 1,
      alignItems: 'center',
      gap: 6,
    },
    stepNodeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
      justifyContent: 'center',
    },
    stepLine: {
      flex: 1,
      height: 1.5,
      backgroundColor: t.border,
    },
    stepLineActive: {
      backgroundColor: ADMEET_PALETTE.accentRed,
    },
    stepBox: {
      width: 28,
      height: 28,
      borderRadius: 7,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepBoxActive: {
      backgroundColor: ADMEET_PALETTE.accentRed,
      borderColor: ADMEET_PALETTE.accentRed,
    },
    stepNumText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: t.textMuted,
    },
    stepNumTextActive: {
      color: '#FFFFFF',
    },
    stepLabel: {
      fontSize: 11,
      color: t.textMuted,
    },
    stepLabelActive: {
      color: t.text,
      fontFamily: SwitzerFonts.bold,
    },
    formPad: {
      paddingHorizontal: 16,
      gap: 16,
    },
    stepStack: {
      gap: 12,
    },
    bannerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    bannerPreview: {
      flex: 1,
      height: 104,
      borderRadius: 16,
    },
    sponsorPhotoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    sponsorPreview: {
      width: 78,
      height: 78,
      borderRadius: 16,
    },
    cameraBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
      ...iosShadow(Shadows.card),
    },
    pillInput: {
      minHeight: 46,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 16,
      fontSize: 14,
      color: t.text,
    },
    dateInputWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 46,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 16,
      gap: 8,
    },
    dateInputInner: {
      flex: 1,
      fontSize: 14,
      color: t.text,
      paddingVertical: 0,
    },
    textareaInput: {
      minHeight: 98,
      borderRadius: 16,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 16,
      paddingTop: 12,
      fontSize: 14,
      color: t.text,
      textAlignVertical: 'top',
    },
    stepHintTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 17,
      color: t.text,
    },
    stepHintSub: {
      fontSize: 13,
      color: t.textSecondary,
    },
    speakersList: {
      gap: 10,
    },
    speakerRowPick: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingEnd: 12,
      borderRadius: 16,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
    },
    speakerRowPickActive: {
      borderColor: ADMEET_PALETTE.accentRed,
    },
    stepperInput: {
      minHeight: 46,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    stepperInputLabel: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    stepperBtns: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    stepArrowBtn: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: t.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
    },
    reviewCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 14,
      borderRadius: 20,
      gap: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      ...iosShadow(Shadows.card),
    },
    reviewThumb: {
      width: 112,
      height: 116,
      borderRadius: 14,
    },
    reviewBody: {
      flex: 1,
      gap: 8,
    },
    reviewPills: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    reviewTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      lineHeight: 22,
      color: t.text,
    },
    reviewMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    footerRow: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 4,
    },
    backBtn: {
      flex: 1,
      minHeight: 48,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backBtnDisabled: {
      backgroundColor: '#D4D4D4',
    },
    backBtnEnabled: {
      backgroundColor: ADMEET_PALETTE.accentRed,
    },
    backBtnText: {
      fontSize: 15,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
    backBtnTextDisabled: {
      color: '#9CA3AF',
    },
    nextBtn: {
      flex: 1,
      minHeight: 48,
      borderRadius: 16,
      backgroundColor: ADMEET_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: ADMEET_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 4,
    },
    nextBtnText: {
      fontSize: 15,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
    publishBtn: {
      minHeight: 50,
      borderRadius: 16,
      backgroundColor: ADMEET_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: ADMEET_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 10,
      elevation: 4,
    },
    publishText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
  });
