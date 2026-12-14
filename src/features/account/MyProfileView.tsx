import React, { useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInLeft, FadeInRight, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Radii, Shadows, iosShadow } from '@/constants/theme';
import { SocialLinkItem, useAccountState } from '@/store/account';
import { AppTheme, withAlpha } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { AccountProfileHeader } from './AccountProfileHeader';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

type ProfileTab = 'about' | 'services' | 'activity' | 'reviews';

const TABS: { id: ProfileTab; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'activity', label: 'Activity' },
  { id: 'reviews', label: 'Reviews' },
];

const SOCIAL_BRAND: Record<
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

const CLIENT_REVIEWS = [
  {
    id: 'rev-1',
    author: 'Hassan Raza',
    role: 'Marketing Lead, Zenith Retail',
    rating: '5.0',
    comment: 'Sharp art direction and responsive turnaround across our digital launch assets.',
    date: '2 weeks ago',
  },
  {
    id: 'rev-2',
    author: 'Ayesha Siddiqui',
    role: 'Brand Manager, Crescent Foods',
    rating: '4.9',
    comment: 'Clear communication, reliable campaign milestones, and polished Figma deliverables.',
    date: '1 month ago',
  },
];

interface MyProfileViewProps {
  onBack: () => void;
  onEditProfile: () => void;
  onOpenSettings: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 278:2372 — My Profile showcase with About, Services, Activity & Reviews. */
export const MyProfileView: React.FC<MyProfileViewProps> = ({
  onBack,
  onEditProfile,
  onOpenSettings,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;
  const account = useAccountState();

  const [tab, setTab] = useState<ProfileTab>('about');
  const [tabDir, setTabDir] = useState<'forward' | 'back'>('forward');

  const handleSelectTab = (next: ProfileTab) => {
    if (next === tab) return;
    const prevIdx = TABS.findIndex((t) => t.id === tab);
    const nextIdx = TABS.findIndex((t) => t.id === next);
    setTabDir(nextIdx >= prevIdx ? 'forward' : 'back');
    setTab(next);
  };

  const handleOpenUrl = (url: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Linking.openURL(url).catch(() => {});
  };

  const paneEntering = reduceMotion
    ? undefined
    : (tabDir === 'forward' ? FadeInRight : FadeInLeft).duration(210);

  const sticky = useStickyBar(160);

  return (
    <View style={styles.root}>
      <AccountProfileHeader
        rightAction="both"
        onBack={onBack}
        onOpenMenu={onOpenMenu}
        onOpenSearch={onOpenSearch}
        onOpenNotifications={onOpenNotifications}
        onPressEdit={onEditProfile}
        onPressSettings={onOpenSettings}
      />

      <Animated.ScrollView keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        ref={sticky.scrollRef}
        onScroll={sticky.onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
        ]}>
        {/* Segmented Tabs */}
        <View style={styles.segmentWrap}>
          {TABS.map((tItem) => {
            const active = tab === tItem.id;
            return (
              <HapticPressable
                key={tItem.id}
                haptic="selection"
                scaleTo={0.96}
                borderRadius={10}
                onPress={() => handleSelectTab(tItem.id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}>
                <Text
                  maxFontSizeMultiplier={1.25}
                  style={[styles.segmentLabel, active && styles.segmentLabelActive]}
                  numberOfLines={1}>
                  {tItem.label}
                </Text>
              </HapticPressable>
            );
          })}
        </View>

        {/* Active Tab Body */}
        <Animated.View key={tab} entering={paneEntering} style={styles.pane}>
          {tab === 'about' && (
            <>
              <View style={styles.bioBlock}>
                <Text style={styles.sectionLabel}>Bio</Text>
                <Text style={styles.bioText}>{account.bio}</Text>
              </View>

              {account.skills.length > 0 && (
                <View style={styles.skillsRow}>
                  {account.skills.map((skill) => (
                    <View key={skill} style={styles.skillChip}>
                      <Text style={styles.skillText} numberOfLines={1}>
                        {skill}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.socialsList}>
                {account.socials.map((soc) => {
                  const brand = SOCIAL_BRAND[soc.id];
                  return (
                    <HapticPressable
                      key={soc.id}
                      haptic="light"
                      scaleTo={0.985}
                      borderRadius={10}
                      onPress={() => handleOpenUrl(soc.url)}
                      accessibilityRole="link"
                      accessibilityLabel={`${soc.label}: ${soc.url}`}
                      style={styles.socialCard}>
                      <View
                        style={[
                          styles.socialIconBox,
                          { backgroundColor: withAlpha(brand.color, 0.1) },
                        ]}>
                        <Ionicons name={brand.icon} size={22} color={brand.color} />
                      </View>
                      <View style={styles.socialTextCol}>
                        <Text style={styles.socialTitle} numberOfLines={1}>
                          {soc.label}
                        </Text>
                        <Text style={styles.socialUrl} numberOfLines={1}>
                          {soc.url}
                        </Text>
                      </View>
                      <Ionicons
                        name="open-outline"
                        size={16}
                        color={theme.textMuted}
                      />
                    </HapticPressable>
                  );
                })}
              </View>
            </>
          )}

          {tab === 'services' && (
            <View style={styles.tabSection}>
              <View style={styles.infoCard}>
                <Text style={styles.cardEyebrow}>Primary Discipline</Text>
                <Text style={styles.cardSerifTitle}>{account.category}</Text>
                <Text style={styles.cardBody}>
                  Available for brand identity packages, digital ad creative, and UI systems in{' '}
                  {account.city}, {account.country}.
                </Text>
              </View>

              <Text style={styles.subHeading}>Featured Portfolio</Text>
              <View style={styles.portfolioGrid}>
                {account.portfolio.map((item) => {
                  const imgSource = item.imageUri
                    ? { uri: item.imageUri }
                    : PORTFOLIO_BUNDLED[item.bundledAsset ?? 'thumb'];
                  return (
                    <View key={item.id} style={styles.portfolioCard}>
                      <Image
                        source={imgSource}
                        style={styles.portfolioImg}
                        contentFit="cover"
                      />
                      <Text style={styles.portfolioTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {tab === 'activity' && (
            <View style={styles.tabSection}>
              {RECENT_ACTIVITY.map((act) => (
                <View key={act.id} style={styles.activityCard}>
                  <View style={styles.activityIcon}>
                    <Ionicons name={act.icon} size={18} color={BrandColors.primary} />
                  </View>
                  <View style={styles.activityTextCol}>
                    <Text style={styles.activityTitle} numberOfLines={2}>
                      {act.title}
                    </Text>
                    <Text style={styles.activityMeta} numberOfLines={1}>
                      {act.meta}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {tab === 'reviews' && (
            <View style={styles.tabSection}>
              <View style={styles.ratingSummaryCard}>
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={18} color="#F59E0B" />
                  <Text style={styles.ratingValue}>4.95</Text>
                </View>
                <Text style={styles.ratingCount}>18 verified AdStreet reviews</Text>
              </View>

              {CLIENT_REVIEWS.map((rev) => (
                <View key={rev.id} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <View style={styles.reviewAuthorCol}>
                      <Text style={styles.reviewAuthor} numberOfLines={1}>
                        {rev.author}
                      </Text>
                      <Text style={styles.reviewRole} numberOfLines={1}>
                        {rev.role}
                      </Text>
                    </View>
                    <View style={styles.reviewScorePill}>
                      <Ionicons name="star" size={12} color="#F59E0B" />
                      <Text style={styles.reviewScoreText}>{rev.rating}</Text>
                    </View>
                  </View>
                  <Text style={styles.reviewComment}>{rev.comment}</Text>
                  <Text style={styles.reviewDate}>{rev.date}</Text>
                </View>
              ))}
            </View>
          )}
        </Animated.View>
      </Animated.ScrollView>
      <StickyTopBar sticky={sticky} title="My Profile" logo="adstreet" onBack={onBack} />
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : '#F9F2F2',
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 18,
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
      height: 64,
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
