import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { iosShadow, Shadows } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';
import {
  ADBOOKS_PALETTE,
  AdBooksCompany,
  AdBooksGuru,
  AdBooksPortfolioItem,
} from './adBooksData';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

export const SIDAT_LOGO = require('@/assets/images/adbooks/sidat-logo.png');
export const GURU_IMRAN_PHOTO = require('@/assets/images/adbooks/guru-imran.png');
export const VERIFIED_BADGE = require('@/assets/images/adbooks/verified-badge.png');
export const ADCOIN_ICON = require('@/assets/images/adstreet-coin.png');
export const CARD_ICON = require('@/assets/images/adbooks/card-icon.png');
export const BANK_ICON = require('@/assets/images/adbooks/bank-icon.png');
export const CALENDAR_3D = require('@/assets/images/adbooks/calendar-3d.png');

export const PORTFOLIO_IMAGES: Record<AdBooksPortfolioItem['imageVariant'], any> = {
  p1: require('@/assets/images/adbooks/portfolio-1.png'),
  p2: require('@/assets/images/adbooks/portfolio-2.png'),
  p3: require('@/assets/images/adbooks/portfolio-3.png'),
  p4: require('@/assets/images/adbooks/portfolio-4.png'),
};

export const CompanyLogoTile: React.FC<{
  company: AdBooksCompany;
  size?: number;
}> = ({ company, size = 62 }) => {
  const styles = useThemedStyles(createStyles);

  if (company.customPhotoUri) {
    return (
      <Image
        source={{ uri: company.customPhotoUri }}
        style={{ width: size, height: size, borderRadius: 12 }}
        contentFit="cover"
      />
    );
  }

  if (company.logoVariant === 'sidat') {
    return (
      <View
        style={[
          styles.whiteLogoCard,
          { width: size, height: size, borderRadius: 12 },
        ]}>
        <Image
          source={SIDAT_LOGO}
          style={{ width: size * 0.52, height: size * 0.62 }}
          contentFit="contain"
        />
      </View>
    );
  }

  return (
    <LinearGradient
      colors={company.monogramColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.monogramTile, { width: size, height: size, borderRadius: 12 }]}>
      <Text maxFontSizeMultiplier={1.2} style={[styles.monogramText, { fontSize: size * 0.29 }]}>
        {company.monogram}
      </Text>
    </LinearGradient>
  );
};

export const GuruAvatarTile: React.FC<{
  guru: AdBooksGuru;
  size?: number;
}> = ({ guru, size = 65 }) => {
  const styles = useThemedStyles(createStyles);

  if (guru.hasPhoto) {
    return (
      <Image
        source={GURU_IMRAN_PHOTO}
        style={{ width: size, height: size, borderRadius: size >= 60 ? 14 : 8 }}
        contentFit="cover"
      />
    );
  }

  return (
    <LinearGradient
      colors={guru.monogramColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.monogramTile,
        { width: size, height: size, borderRadius: size >= 60 ? 14 : 8 },
      ]}>
      <Text maxFontSizeMultiplier={1.2} style={[styles.monogramText, { fontSize: size * 0.34 }]}>
        {guru.monogram}
      </Text>
    </LinearGradient>
  );
};

export const RateStripCard: React.FC<{
  bookingsOpen?: boolean;
  rateLabel: string;
}> = ({ bookingsOpen = true, rateLabel }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.rateStrip}>
      <View style={styles.rateTextCol}>
        <Text maxFontSizeMultiplier={1.15} style={styles.rateTitle}>
          Per Session/Hour Rate
        </Text>
        <Text maxFontSizeMultiplier={1.15} style={styles.rateValue}>
          {rateLabel}
        </Text>
      </View>
      <View style={styles.openPill}>
        <View style={styles.openDot} />
        <Text maxFontSizeMultiplier={1.15} style={styles.openText}>
          {bookingsOpen ? 'Bookings Open' : 'Waitlist Only'}
        </Text>
      </View>
    </View>
  );
};

export const BookingSummaryHeroCard: React.FC<{
  guru: AdBooksGuru;
  dateLabel: string;
  rateLabel: string;
  occasionLabel: string;
}> = ({ guru, dateLabel, rateLabel, occasionLabel }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.summaryHeroCard}>
      <GuruAvatarTile guru={guru} size={82} />
      <View style={styles.summaryRightCol}>
        <View style={styles.nameVerifiedRow}>
          <Text maxFontSizeMultiplier={1.2} style={styles.summaryName} numberOfLines={2}>
            {guru.name}
          </Text>
          {guru.isVerified && (
            <View style={styles.verifiedBadgeChip}>
              <Image
                source={VERIFIED_BADGE}
                style={styles.verifiedImg}
                contentFit="contain"
              />
            </View>
          )}
        </View>
        <Text maxFontSizeMultiplier={1.2} style={styles.summaryRole} numberOfLines={2}>
          {guru.fullRole}
        </Text>
        <View style={styles.chipRow}>
          <View style={styles.datePill}>
            <Text maxFontSizeMultiplier={1.15} style={styles.datePillText}>
              {dateLabel}
            </Text>
          </View>
          <View style={styles.metaPill}>
            <Text maxFontSizeMultiplier={1.15} style={styles.metaPillText}>
              {rateLabel}
            </Text>
          </View>
          <View style={styles.metaPill}>
            <Text maxFontSizeMultiplier={1.15} style={styles.metaPillText} numberOfLines={1}>
              {occasionLabel}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    whiteLogoCard: {
      backgroundColor: '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
      ...iosShadow(Shadows.card),
    },
    monogramTile: {
      alignItems: 'center',
      justifyContent: 'center',
      ...iosShadow(Shadows.card),
    },
    monogramText: {
      fontFamily: SwitzerFonts.black,
      color: '#FFFFFF',
      letterSpacing: 0.5,
    },
    rateStrip: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: t.border,
      columnGap: 10,
      rowGap: 8,
      ...iosShadow(Shadows.card),
    },
    rateTextCol: {
      flexShrink: 1,
      gap: 2,
    },
    openPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: ADBOOKS_PALETTE.emeraldBg,
    },
    openDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: ADBOOKS_PALETTE.emeraldText,
    },
    openText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: ADBOOKS_PALETTE.emeraldText,
    },
    rateTitle: {
      fontFamily: SwitzerFonts.medium,
      fontSize: 12,
      color: t.textMuted,
    },
    rateValue: {
      fontSize: 18,
      fontFamily: SwitzerFonts.bold,
      color: t.text,
    },
    summaryHeroCard: {
      marginTop: 14,
      flexDirection: 'row',
      alignItems: 'center',
      padding: 14,
      borderRadius: 20,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      gap: 14,
      ...iosShadow(Shadows.card),
    },
    summaryRightCol: {
      flex: 1,
      gap: 6,
    },
    nameVerifiedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    summaryName: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 19,
      color: t.text,
      flexShrink: 1,
    },
    verifiedBadgeChip: {
      width: 24,
      height: 24,
      borderRadius: 7,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : 'rgba(255,255,255,0.85)',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: t.border,
    },
    verifiedImg: {
      width: 14,
      height: 14,
    },
    summaryRole: {
      fontSize: 13,
      color: t.textSecondary,
    },
    chipRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 4,
    },
    datePill: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: ADBOOKS_PALETTE.amberBg,
    },
    datePillText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: ADBOOKS_PALETTE.amberText,
    },
    metaPill: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : 'rgba(255,255,255,0.9)',
      borderWidth: 1,
      borderColor: t.border,
    },
    metaPillText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.medium,
      color: t.text,
    },
  });
