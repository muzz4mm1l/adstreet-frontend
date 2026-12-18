import React from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Radii, Shadows, iosShadow } from '@/constants/theme';
import type { AccountPortfolioItem, AccountServiceItem, SocialLinkItem } from '@/store/account';
import { AppTheme, withAlpha } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

export const SOCIAL_BRAND: Record<
  SocialLinkItem['id'],
  { icon: React.ComponentProps<typeof Ionicons>['name']; color: string }
> = {
  facebook: { icon: 'logo-facebook', color: '#1877F2' },
  instagram: { icon: 'logo-instagram', color: '#E4405F' },
  linkedin: { icon: 'logo-linkedin', color: '#0A66C2' },
  youtube: { icon: 'logo-youtube', color: '#FF0000' },
};

const PORTFOLIO_BUNDLED = {
  thumb: require('@/assets/images/account/portfolio-thumb.png'),
  sample1: require('@/assets/images/portfolio-sample-1.png'),
  sample2: require('@/assets/images/portfolio-sample-2.png'),
};

const RECENT_ACTIVITY = [
  {
    id: 'act-1',
    icon: 'megaphone-outline' as const,
    title: 'Submitted campaign proposal for Eid Launch Film',
    meta: '2 days ago · Shortlisted',
  },
  {
    id: 'act-2',
    icon: 'sparkles-outline' as const,
    title: 'Published AdLeaks insight on Ramadan OOH CPMs',
    meta: '5 days ago · 48 likes',
  },
  {
    id: 'act-3',
    icon: 'checkmark-circle-outline' as const,
    title: 'Completed Brand Kit delivery for Noor Studios',
    meta: '2 weeks ago · 5.0 rating',
  },
];

interface ProfileShowcaseProps {
  portfolio: AccountPortfolioItem[];
  services?: AccountServiceItem[];
  onAddService?: () => void;
  onRemoveService?: (id: string) => void;
  onAddPortfolio?: () => void;
  onRemovePortfolio?: (id: string) => void;
  category: string;
  city: string;
  country: string;
}

/**
 * The Services / Portfolio / Activity sections of a profile, stacked.
 * Everything the form above already edits (bio, skills, social links) is left out on purpose.
 */
export const ProfileShowcase: React.FC<ProfileShowcaseProps> = ({
  portfolio,
  services = [],
  onAddService,
  onRemoveService,
  onAddPortfolio,
  onRemovePortfolio,
  category,
  city,
  country,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();

  const handleOpenUrl = (url: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={styles.stack}>
      <View style={styles.tabSection}>
        <View style={styles.headingRow}>
          <Text style={styles.sectionHeading}>Services</Text>
          {onAddService ? (
            <HapticPressable
              haptic="light"
              scaleTo={0.96}
              borderRadius={Radii.pill}
              onPress={onAddService}
              accessibilityRole="button"
              accessibilityLabel="Add Service"
              style={styles.uploadBtn}>
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.uploadBtnText} numberOfLines={1}>
                Add Service
              </Text>
            </HapticPressable>
          ) : null}
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.cardEyebrow}>Primary Discipline</Text>
          <Text style={styles.cardSerifTitle}>{category}</Text>
          <Text style={styles.cardBody}>
            Available for brand identity packages, digital ad creative, and UI systems in {city}, {country}.
          </Text>
        </View>
        {services.map((svc) => (
          <View key={svc.id} style={styles.infoCard}>
            <Text style={styles.cardEyebrow}>Service</Text>
            <Text style={[styles.cardSerifTitle, onRemoveService ? styles.serviceTitlePad : null]}>{svc.title}</Text>
            {svc.description ? <Text style={styles.cardBody}>{svc.description}</Text> : null}
            {onRemoveService ? (
              <HapticPressable
                haptic="selection"
                scaleTo={0.9}
                borderRadius={11}
                hitSlop={6}
                onPress={() => onRemoveService(svc.id)}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${svc.title}`}
                style={styles.thumbRemove}>
                <Ionicons name="close" size={12} color="#FFFFFF" />
              </HapticPressable>
            ) : null}
          </View>
        ))}
      </View>

      <View style={styles.tabSection}>
        <View style={styles.headingRow}>
          <Text style={styles.sectionHeading}>Portfolio</Text>
          {onAddPortfolio ? (
            <HapticPressable
              haptic="light"
              scaleTo={0.96}
              borderRadius={Radii.pill}
              onPress={onAddPortfolio}
              accessibilityRole="button"
              accessibilityLabel="Upload Portfolio"
              style={styles.uploadBtn}>
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.uploadBtnText} numberOfLines={1}>
                Upload Portfolio
              </Text>
            </HapticPressable>
          ) : null}
        </View>
        {portfolio.length === 0 ? (
          <Text style={styles.cardBody}>No portfolio items yet. Tap Upload Portfolio to add some.</Text>
        ) : (
          <View style={styles.portfolioGrid}>
            {portfolio.map((item) => {
              const imgSource = item.imageUri
                ? { uri: item.imageUri }
                : PORTFOLIO_BUNDLED[item.bundledAsset ?? 'thumb'];
              return (
                <View key={item.id} style={styles.portfolioCard}>
                  <Image source={imgSource} style={styles.portfolioImg} contentFit="cover" />
                  {onRemovePortfolio ? (
                    <HapticPressable
                      haptic="selection"
                      scaleTo={0.9}
                      borderRadius={11}
                      hitSlop={6}
                      onPress={() => onRemovePortfolio(item.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${item.title}`}
                      style={styles.thumbRemove}>
                      <Ionicons name="close" size={12} color="#FFFFFF" />
                    </HapticPressable>
                  ) : null}
                  <Text style={styles.portfolioTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </View>

      <View style={styles.tabSection}>
        <Text style={styles.sectionHeading}>Activity</Text>
        {RECENT_ACTIVITY.map((act) => (
          <View key={act.id} style={styles.activityCard}>
            <View style={styles.activityIcon}>
              <Ionicons name={act.icon} size={18} color={BrandColors.primary} />
            </View>
            <View style={styles.activityTextCol}>
              <Text style={styles.activityTitle} numberOfLines={2}>
                {act.title}
              </Text>
              <Text style={styles.activityMeta} numberOfLines={2}>
                {act.meta}
              </Text>
            </View>
          </View>
        ))}
      </View>

    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    stack: { gap: 22 },
    serviceTitlePad: { paddingEnd: 28 },
    headingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    uploadBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      minHeight: 36,
      paddingHorizontal: 14,
      borderRadius: Radii.pill,
      backgroundColor: BrandColors.primary,
    },
    uploadBtnText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
    thumbRemove: {
      position: 'absolute',
      top: 6,
      right: 6,
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: 'rgba(0,0,0,0.62)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    sectionHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 20,
      color: t.text,
    },
    segmentWrap: {
      flexDirection: 'row',
      padding: 4,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.7)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.9)',
      marginBottom: 20,
      ...iosShadow(Shadows.card),
    },
    segmentBtn: {
      flex: 1,
      paddingVertical: 9,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segmentBtnActive: {
      backgroundColor: BrandColors.primary,
      ...Shadows.buttonGlow,
    },
    segmentLabel: {
      fontSize: 14,
      color: t.text,
      fontFamily: SwitzerFonts.regular,
    },
    segmentLabelActive: {
      color: '#FFFFFF',
      fontFamily: SwitzerFonts.semibold,
    },
    pane: {
      gap: 16,
    },
    bioBlock: {
      gap: 6,
    },
    sectionLabel: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    bioText: {
      fontSize: 14,
      lineHeight: 21,
      color: t.textSecondary,
    },
    skillsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    skillChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: Radii.pill,
      backgroundColor: t.primaryTint,
    },
    skillText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.medium,
      color: BrandColors.primary,
    },
    socialsList: {
      gap: 10,
    },
    socialCard: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 64,
      paddingHorizontal: 10,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.76)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.92)',
      gap: 12,
      ...iosShadow(Shadows.card),
    },
    socialIconBox: {
      width: 46,
      height: 46,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    socialTextCol: {
      flex: 1,
      gap: 2,
    },
    socialTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      color: t.text,
    },
    socialUrl: {
      fontSize: 12,
      color: t.textSecondary,
    },
    tabSection: {
      gap: 12,
    },
    infoCard: {
      padding: 14,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.85)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 6,
      ...iosShadow(Shadows.card),
    },
    cardEyebrow: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: BrandColors.primary,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    cardSerifTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 20,
      color: t.text,
    },
    cardBody: {
      fontSize: 14,
      lineHeight: 20,
      color: t.textSecondary,
    },
    subHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 17,
      color: t.text,
      marginTop: 4,
    },
    portfolioGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    portfolioCard: {
      width: '48%',
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      ...Shadows.card,
    },
    portfolioImg: {
      width: '100%',
      height: 106,
    },
    portfolioTitle: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
      padding: 8,
    },
    activityCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.85)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 12,
      ...iosShadow(Shadows.card),
    },
    activityIcon: {
      width: 38,
      height: 38,
      borderRadius: 10,
      backgroundColor: t.primaryTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    activityTextCol: {
      flex: 1,
      gap: 3,
    },
    activityTitle: {
      fontSize: 14,
      fontFamily: SwitzerFonts.medium,
      color: t.text,
      lineHeight: 19,
    },
    activityMeta: {
      fontSize: 12,
      color: t.textMuted,
    },
    ratingSummaryCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 14,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.88)',
      borderWidth: 1,
      borderColor: t.border,
    },
    ratingBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    ratingValue: {
      fontFamily: SuisseFonts.worksBold,
      fontSize: 22,
      color: t.text,
    },
    ratingCount: {
      fontSize: 13,
      color: t.textSecondary,
    },
    reviewCard: {
      padding: 14,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.85)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 8,
      ...iosShadow(Shadows.card),
    },
    reviewHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    reviewAuthorCol: {
      flex: 1,
      gap: 2,
    },
    reviewAuthor: {
      fontSize: 15,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    reviewRole: {
      fontSize: 12,
      color: t.textMuted,
    },
    reviewScorePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 10,
      backgroundColor: withAlpha('#F59E0B', 0.12),
    },
    reviewScoreText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.bold,
      color: '#B45309',
    },
    reviewComment: {
      fontSize: 14,
      lineHeight: 20,
      color: t.textSecondary,
    },
    reviewDate: {
      fontSize: 12,
      color: t.textMuted,
    },
  });
