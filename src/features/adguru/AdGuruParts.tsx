import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { ADGURU_PALETTE, AdGuruItem } from './adGuruData';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

export const GURU_AVATAR = require('@/assets/images/adguru/guru-avatar.png');
export const VERIFIED_BADGE = require('@/assets/images/account/verified-badge.png');

export const ADGURU_COVERS: Record<AdGuruItem['coverVariant'], any> = {
  course: require('@/assets/images/adguru/course-cover.png'),
  listing1: require('@/assets/images/listings/brand-developer.webp'),
  listing2: require('@/assets/images/listings/copywriting.webp'),
  listing3: require('@/assets/images/listings/social-media.webp'),
  listing4: require('@/assets/images/listings/app-development.webp'),
};

export const ADGURU_CHIP_ICONS = {
  strategy: require('@/assets/images/adguru/cat-strategy.png'),
  design: require('@/assets/images/adguru/cat-design.png'),
  media: require('@/assets/images/adguru/cat-media.png'),
  production: require('@/assets/images/adguru/cat-production.png'),
} as const;

export const GuruMiniCard: React.FC<{ name: string; compact?: boolean }> = ({
  name,
  compact = false,
}) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={[styles.guruBox, compact && styles.guruBoxCompact]}>
      <Image source={GURU_AVATAR} style={styles.guruAvatar} contentFit="cover" />
      <View style={styles.guruTextCol}>
        <Text maxFontSizeMultiplier={1.2} style={styles.guruLabel} numberOfLines={2}>
          Guru
        </Text>
        <Text maxFontSizeMultiplier={1.25} style={styles.guruName} numberOfLines={2}>
          {name}
        </Text>
      </View>
    </View>
  );
};

export const DurationBadge: React.FC<{ label: string }> = ({ label }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.durationPill}>
      <Text maxFontSizeMultiplier={1.2} style={styles.durationText} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

export const PriceBadge: React.FC<{ label: string }> = ({ label }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.pricePill}>
      <Text maxFontSizeMultiplier={1.2} style={styles.priceText} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

export const TopicTagBadge: React.FC<{ label: string }> = ({ label }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.topicPill}>
      <Text maxFontSizeMultiplier={1.2} style={styles.topicText} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

export const LocationMeta: React.FC<{ city: string }> = ({ city }) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  return (
    <View style={styles.locRow}>
      <Ionicons name="location-outline" size={13} color={theme.textSecondary} />
      <Text maxFontSizeMultiplier={1.25} style={styles.locText} numberOfLines={2}>
        {city}
      </Text>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    guruBox: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 8,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : 'rgba(255, 255, 255, 0.55)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.9)',
      gap: 8,
      ...iosShadow(Shadows.card),
    },
    guruBoxCompact: {
      alignSelf: 'flex-start',
    },
    guruAvatar: {
      width: 24,
      height: 24,
      borderRadius: 6,
    },
    guruTextCol: {
      gap: 1,
    },
    guruLabel: {
      fontSize: 11,
      lineHeight: 20,
      color: t.textMuted,
    },
    guruName: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 14,
      lineHeight: 20,
      color: t.text,
    },
    durationPill: {
      minHeight: 25,
      paddingHorizontal: 10,
      borderRadius: 12,
      backgroundColor: ADGURU_PALETTE.durationTintBg,
      borderWidth: 1,
      borderColor: 'rgba(249, 115, 22, 0.2)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    durationText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: ADGURU_PALETTE.durationText,
    },
    pricePill: {
      minHeight: 25,
      paddingHorizontal: 10,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : '#FFFFFF',
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    priceText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    topicPill: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 15,
      backgroundColor: ADGURU_PALETTE.topicTintBg,
    },
    topicText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: ADGURU_PALETTE.topicText,
    },
    locRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
    },
    locText: {
      fontSize: 12,
      color: t.textMuted,
    },
  });
