import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { iosShadow, BrandColors, Shadows } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';
import {
  ADMEET_PALETTE,
  AdMeetCategoryId,
  AdMeetEvent,
  AdMeetSpeaker,
} from './adMeetData';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

export const HOST_AVATAR = require('@/assets/images/admeet/host-avatar.png');
export const VERIFIED_BADGE = require('@/assets/images/admeet/verified-badge.png');
export const QR_CODE_IMAGE = require('@/assets/images/admeet/qr-code.png');
export const LIVE_SPEAKER_IMAGE = require('@/assets/images/admeet/live-speaker.png');
export const GALLERY_IMAGES = [
  require('@/assets/images/admeet/gallery-1.png'),
  require('@/assets/images/admeet/gallery-2.png'),
  require('@/assets/images/admeet/event-cover.png'),
] as const;

export const ADMEET_COVERS: Record<AdMeetEvent['coverVariant'], any> = {
  hero: require('@/assets/images/admeet/event-cover.png'),
  listing1: require('@/assets/images/listings/brand-developer.webp'),
  listing2: require('@/assets/images/listings/copywriting.webp'),
  listing3: require('@/assets/images/listings/social-media.webp'),
  listing4: require('@/assets/images/listings/app-development.webp'),
};

export const ADMEET_CHIP_ICONS: Record<AdMeetCategoryId, any> = {
  dragon: require('@/assets/images/admeet/cat-dragon.png'),
  advision: require('@/assets/images/admeet/cat-advision.png'),
  adstreet: require('@/assets/images/admeet/cat-adstreet.png'),
  design: require('@/assets/images/admeet/cat-design.png'),
};

export const EventDatePill: React.FC<{ label: string }> = ({ label }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.datePill}>
      <Text maxFontSizeMultiplier={1.15} style={styles.datePillText} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

export const EventPricePill: React.FC<{ label: string }> = ({ label }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.neutralPill}>
      <Text maxFontSizeMultiplier={1.15} style={styles.neutralPillText} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

export const EventFormatBadge: React.FC<{ label: string }> = ({ label }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.formatPill}>
      <Text maxFontSizeMultiplier={1.15} style={styles.formatPillText} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

export const EventLocationMeta: React.FC<{ city: string }> = ({ city }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.locRow}>
      <Ionicons name="location-sharp" size={12} color={BrandColors.primary} />
      <Text maxFontSizeMultiplier={1.2} style={styles.locText} numberOfLines={2}>
        {city}
      </Text>
    </View>
  );
};

export const SpeakerMiniTile: React.FC<{ speaker: AdMeetSpeaker }> = ({ speaker }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.speakerCard}>
      {speaker.hasPhoto ? (
        <Image source={HOST_AVATAR} style={styles.speakerAvatar} contentFit="cover" />
      ) : (
        <LinearGradient colors={speaker.monogramColors} style={styles.speakerAvatar}>
          <Text maxFontSizeMultiplier={1.15} style={styles.speakerMonogram}>
            {speaker.monogram}
          </Text>
        </LinearGradient>
      )}
      <View style={styles.speakerCol}>
        <Text maxFontSizeMultiplier={1.15} style={styles.speakerName} numberOfLines={2}>
          {speaker.name}
        </Text>
        <Text maxFontSizeMultiplier={1.15} style={styles.speakerRole} numberOfLines={2}>
          {speaker.role}
        </Text>
      </View>
    </View>
  );
};

export const EventSummaryMiniCard: React.FC<{
  event: AdMeetEvent;
  topBadge1?: string;
  topBadge2?: string;
  topBadge3?: string;
}> = ({ event, topBadge1, topBadge2, topBadge3 }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.summaryCard}>
      <Image
        source={
          event.customCoverUri
            ? { uri: event.customCoverUri }
            : ADMEET_COVERS[event.coverVariant]
        }
        style={styles.summaryThumb}
        contentFit="cover"
      />
      <View style={styles.summaryBody}>
        <View style={styles.pillsRow}>
          <EventDatePill label={topBadge1 ?? event.dateLabel} />
          <EventPricePill label={topBadge2 ?? event.priceLabel} />
          {topBadge3 && <EventPricePill label={topBadge3} />}
        </View>

        <Text maxFontSizeMultiplier={1.2} style={styles.summaryTitle} numberOfLines={2}>
          {event.title}
        </Text>

        <View style={styles.metaRow}>
          <EventFormatBadge label={event.formatTag} />
          <EventLocationMeta city={event.city} />
        </View>
      </View>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    datePill: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 10,
      backgroundColor: ADMEET_PALETTE.amberBg,
      borderWidth: 1,
      borderColor: 'rgba(249, 115, 22, 0.2)',
    },
    datePillText: {
      fontSize: 11,
      fontFamily: SwitzerFonts.semibold,
      color: ADMEET_PALETTE.amberText,
    },
    neutralPill: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : 'rgba(255,255,255,0.88)',
      borderWidth: 1,
      borderColor: t.border,
    },
    neutralPillText: {
      fontSize: 11,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    formatPill: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 10,
      backgroundColor: ADMEET_PALETTE.skyBg,
    },
    formatPillText: {
      fontSize: 11,
      fontFamily: SwitzerFonts.semibold,
      color: ADMEET_PALETTE.skyText,
    },
    locRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      flexShrink: 1,
    },
    locText: {
      fontSize: 12,
      color: t.textSecondary,
    },
    speakerCard: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 8,
      borderRadius: 14,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      ...iosShadow(Shadows.card),
    },
    speakerAvatar: {
      width: 34,
      height: 34,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    speakerMonogram: {
      fontSize: 12,
      fontFamily: SwitzerFonts.black,
      color: '#FFFFFF',
    },
    speakerCol: {
      flex: 1,
      gap: 1,
    },
    speakerName: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 13,
      color: t.text,
    },
    speakerRole: {
      fontSize: 11,
      color: t.textSecondary,
    },
    summaryCard: {
      marginTop: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      borderRadius: 18,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.8)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      ...iosShadow(Shadows.card),
    },
    summaryThumb: {
      width: 82,
      height: 82,
      borderRadius: 14,
    },
    summaryBody: {
      flex: 1,
      gap: 7,
    },
    pillsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    summaryTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      lineHeight: 21,
      color: t.text,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
  });
