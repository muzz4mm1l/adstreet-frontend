import React, { useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { iosShadow,
  BrandColors,
  Radii,
  Shadows,
  SignaturePastelGradient,
} from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADMEET_PALETTE,
  AdMeetEvent,
  AdMeetTicketTier,
} from './adMeetData';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import Animated from 'react-native-reanimated';
import { AdMeetHeader } from './AdMeetHeader';
import {
  ADMEET_COVERS,
  EventDatePill,
  EventLocationMeta,
  GALLERY_IMAGES,
  HOST_AVATAR,
  SpeakerMiniTile,
} from './AdMeetParts';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface EventDetailViewProps {
  event: AdMeetEvent;
  onBack: () => void;
  onBuyTicket: (tier: AdMeetTicketTier) => void;
  // Disabled AdMeet features (commented out, kept for future re-enable):
  onOpenSessionInfo?: () => void;
  onOpenTickets?: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 231:3883 — Full Event Detail (Gurus, Agenda, Organizers, Audience, Sponsors, Tickets & Packages, Gallery). */
export const EventDetailView: React.FC<EventDetailViewProps> = ({
  event,
  onBack,
  onBuyTicket,
  onOpenSessionInfo,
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
  const isDark = theme.scheme === 'dark';

  const [selectedTierId, setSelectedTierId] = useState<string>(
    event.tiers[0]?.id ?? 'default',
  );
  const [galleryIndex, setGalleryIndex] = useState(0);
  const { width: winW } = useWindowDimensions();
  const galleryW = winW - 32;
  const galleryStride = galleryW + 12;

  const selectedTier: AdMeetTicketTier =
    event.tiers.find((t) => t.id === selectedTierId) ??
    event.tiers[0] ?? {
      id: 'default',
      name: 'Standard',
      pricePkr: event.basePricePkr,
      priceLabel: event.priceLabel,
    };

  const handleGalleryScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.round(x / galleryStride);
    if (idx !== galleryIndex && idx >= 0 && idx < GALLERY_IMAGES.length) {
      setGalleryIndex(idx);
    }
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
        >
          <Image
            source={
              event.customCoverUri
                ? { uri: event.customCoverUri }
                : ADMEET_COVERS[event.coverVariant]
            }
            style={styles.heroCover}
            contentFit="cover"
          />

          <Text maxFontSizeMultiplier={1.2} style={styles.heroEventTitle}>
            {event.title}
          </Text>

          <View style={styles.heroMetaRow}>
            <EventDatePill label={event.dateLabel} />
            <EventLocationMeta city={event.city} />
          </View>
        </AdMeetHeader>

        <View style={styles.bodyPad}>
          {/* Gurus */}
          <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
            Gurus
          </Text>
          <View style={styles.gurusRow}>
            {event.gurus.slice(0, 2).map((sp) => (
              <SpeakerMiniTile key={sp.id} speaker={sp} />
            ))}
          </View>

          {/* Agenda */}
          <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
            Agenda
          </Text>
          <View style={styles.agendaCard}>
            {event.agenda.map((row) => (
              <View key={row.id} style={styles.agendaRow}>
                <View style={styles.agendaDot} />
                <View style={styles.agendaTextCol}>
                  <Text maxFontSizeMultiplier={1.2} style={styles.agendaTitle}>
                    {row.title}
                  </Text>
                  <Text maxFontSizeMultiplier={1.2} style={styles.agendaSpeaker}>
                    Speaker: {row.speaker}
                  </Text>
                </View>
                <View style={styles.timePill}>
                  <Text maxFontSizeMultiplier={1.15} style={styles.timePillText}>
                    {row.time}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Message from Organizers */}
          <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
            Message from Organizers
          </Text>
          <LinearGradient
            colors={
              isDark
                ? ['#321D21', '#1A1A1F', '#1A2D3C']
                : SignaturePastelGradient.colors
            }
            locations={SignaturePastelGradient.locations}
            start={SignaturePastelGradient.start}
            end={SignaturePastelGradient.end}
            style={styles.organizerCard}>
            <View style={styles.orgHeaderRow}>
              <Image source={HOST_AVATAR} style={styles.orgAvatar} contentFit="cover" />
              <Text maxFontSizeMultiplier={1.2} style={styles.orgName}>
                {event.organizerName}
              </Text>
            </View>
            <Text maxFontSizeMultiplier={1.3} style={styles.orgQuote}>
              "{event.organizerQuote}"
            </Text>
          </LinearGradient>

          {/* Who Should Attend */}
          <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
            Who Should Attend
          </Text>
          <View style={styles.audienceCard}>
            <View style={styles.audienceCol}>
              <Text maxFontSizeMultiplier={1.2} style={styles.audienceTitle}>
                {event.audienceTitle}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.audienceSub}>
                Hosted with {event.hostName}
              </Text>
            </View>
            <View style={styles.agePill}>
              <Text maxFontSizeMultiplier={1.15} style={styles.agePillText}>
                {event.audienceAgePill}
              </Text>
            </View>
          </View>

          {/* Sponsorship Tiers */}
          <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
            Sponsorship Tiers
          </Text>
          <View style={styles.sponsorsCard}>
            {event.sponsors.map((spName, idx) => (
              <View key={spName} style={styles.sponsorChip}>
                <Ionicons
                  name={
                    idx === 0
                      ? 'sparkles-outline'
                      : idx === 1
                        ? 'layers-outline'
                        : 'ribbon-outline'
                  }
                  size={14}
                  color={idx === 1 ? ADMEET_PALETTE.emeraldGreen : ADMEET_PALETTE.skyText}
                />
                <Text maxFontSizeMultiplier={1.2} style={styles.sponsorText}>
                  {spName}
                </Text>
              </View>
            ))}
          </View>

          {/* Tickets & Packages */}
          <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
            Tickets & Packages
          </Text>
          <View style={styles.tiersGrid}>
            {event.tiers.map((tier) => {
              const selected = selectedTier.id === tier.id;
              return (
                <HapticPressable
                  key={tier.id}
                  haptic="selection"
                  scaleTo={0.97}
                  borderRadius={16}
                  onPress={() => setSelectedTierId(tier.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={[styles.tierBox, selected && styles.tierBoxSelected]}>
                  <Text maxFontSizeMultiplier={1.2} style={styles.tierName}>
                    {tier.name}
                  </Text>
                  <View style={styles.tierPricePill}>
                    <Text maxFontSizeMultiplier={1.15} style={styles.tierPriceText}>
                      {tier.priceLabel}
                    </Text>
                  </View>
                </HapticPressable>
              );
            })}
          </View>

          {/* Past Event Gallery */}
          <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
            Past Event Gallery
          </Text>
        </View>

        <FlatList
          horizontal
          data={GALLERY_IMAGES}
          keyExtractor={(_, idx) => `gal-${idx}`}
          showsHorizontalScrollIndicator={false}
          onScroll={handleGalleryScroll}
          scrollEventThrottle={16}
          snapToInterval={galleryStride}
          snapToAlignment="start"
          decelerationRate="fast"
          disableIntervalMomentum
          contentContainerStyle={styles.galleryRow}
          renderItem={({ item }) => (
            <Image
              source={item}
              style={[styles.galleryImg, { width: galleryW, height: Math.round(galleryW * 0.58) }]}
              contentFit="cover"
            />
          )}
        />

        <View style={styles.dotsTrack}>
          {GALLERY_IMAGES.map((_, idx) => (
            <View
              key={idx}
              style={[styles.dot, idx === galleryIndex && styles.dotActive]}
            />
          ))}
        </View>

        {/* Bottom CTA: Buy Ticket */}
        <View style={styles.bottomActions}>
          {event.isPast ? (
            <View style={[styles.buyBtn, { opacity: 0.55 }]} accessibilityRole="text">
              <Text maxFontSizeMultiplier={1.2} style={styles.buyText}>
                This event has ended
              </Text>
            </View>
          ) : (
          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={16}
            onPress={() => onBuyTicket(selectedTier)}
            accessibilityRole="button"
            accessibilityLabel="Buy Ticket"
            style={styles.buyBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.buyText}>
              Buy Ticket
            </Text>
          </HapticPressable>
          )}

          {/* Disabled AdMeet feature (Session Info & Live Room):
          <HapticPressable
            haptic="light"
            scaleTo={0.97}
            borderRadius={14}
            onPress={onOpenSessionInfo}
            accessibilityRole="button"
            accessibilityLabel="Session Info & Live Room"
            style={styles.sessionBtn}>
            <Ionicons name="radio-outline" size={16} color={BrandColors.primary} />
            <Text maxFontSizeMultiplier={1.2} style={styles.sessionText}>
              Session Info & Live Room
            </Text>
          </HapticPressable>
          */}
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
    heroCover: {
      width: '100%',
      height: 198,
      borderRadius: 16,
      marginTop: 14,
    },
    heroEventTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 21,
      lineHeight: 27,
      color: t.text,
      marginTop: 14,
    },
    heroMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 8,
    },
    bodyPad: {
      paddingHorizontal: 16,
    },
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 20,
      color: t.text,
      marginTop: 20,
      marginBottom: 10,
    },
    gurusRow: {
      flexDirection: 'row',
      gap: 10,
    },
    agendaCard: {
      borderRadius: 18,
      padding: 14,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 14,
      ...iosShadow(Shadows.card),
    },
    agendaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    agendaDot: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: BrandColors.primary,
    },
    agendaTextCol: {
      flex: 1,
      gap: 2,
    },
    agendaTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      color: t.text,
    },
    agendaSpeaker: {
      fontSize: 12,
      color: t.textSecondary,
    },
    timePill: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: Radii.pill,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
    },
    timePillText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    organizerCard: {
      borderRadius: 18,
      padding: 18,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      gap: 10,
      ...iosShadow(Shadows.card),
    },
    orgHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    orgAvatar: {
      width: 34,
      height: 34,
      borderRadius: 8,
    },
    orgName: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 19,
      color: t.text,
    },
    orgQuote: {
      fontSize: 13,
      lineHeight: 20,
      color: t.textSecondary,
      textAlign: 'center',
    },
    audienceCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderRadius: 16,
      padding: 14,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      ...iosShadow(Shadows.card),
    },
    audienceCol: {
      flex: 1,
      gap: 2,
    },
    audienceTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      color: t.text,
    },
    audienceSub: {
      fontSize: 12,
      color: t.textSecondary,
    },
    agePill: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: Radii.pill,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
    },
    agePillText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.bold,
      color: t.text,
    },
    sponsorsCard: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
      padding: 14,
      borderRadius: 16,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      ...iosShadow(Shadows.card),
    },
    sponsorChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: t.surfaceAlt,
    },
    sponsorText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.bold,
      color: t.text,
    },
    tiersGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    tierBox: {
      width: '48.4%',
      padding: 14,
      borderRadius: 16,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 10,
      ...iosShadow(Shadows.card),
    },
    tierBoxSelected: {
      borderColor: ADMEET_PALETTE.accentRed,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : '#FFFFFF',
    },
    tierName: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 17,
      color: t.text,
    },
    tierPricePill: {
      alignSelf: 'flex-start',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 10,
      backgroundColor: t.surfaceAlt,
    },
    tierPriceText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.bold,
      color: t.text,
    },
    galleryRow: {
      paddingHorizontal: 16,
      gap: 12,
    },
    galleryImg: {
      width: 176,
      height: 118,
      borderRadius: 14,
    },
    dotsTrack: {
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 12,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: Radii.pill,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: t.textMuted,
      opacity: 0.45,
    },
    dotActive: {
      width: 18,
      backgroundColor: ADMEET_PALETTE.accentRed,
      opacity: 1,
    },
    bottomActions: {
      paddingHorizontal: 16,
      marginTop: 20,
      gap: 10,
    },
    buyBtn: {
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
    buyText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
    sessionBtn: {
      minHeight: 44,
      borderRadius: 14,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    sessionText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.bold,
      color: t.text,
    },
  });
