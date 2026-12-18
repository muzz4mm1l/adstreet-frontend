import React, { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInRight, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/AppText';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SwipeBackContainer, SwipeBackHandle } from '@/components/navigation/SwipeBackContainer';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HomeTopBar } from '@/features/home/HomeTopBar';
import { BrandColors } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { AppTheme, withAlpha } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { AdTalentJob } from './adTalentData';
import { CoinCostPill } from './CoinCostPill';
import { ListingBadges } from '@/features/adbazaar/ListingBadges';

interface Props {
  job: AdTalentJob;
  saved: boolean;
  applied: boolean;
  onBack: (source?: 'hardware' | 'button' | 'gesture', slid?: boolean) => void;
  onToggleSave: () => void;
  onApply: () => void;
  renderPreviousScreen?: () => React.ReactNode;
}

const BulletList: React.FC<{ items: string[] }> = ({ items }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.bullets}>
      {items.map((it) => (
        <View key={it} style={styles.bulletRow}>
          <View style={styles.bulletDot} />
          <Text style={[styles.bodyText, { flex: 1 }]}>{it}</Text>
        </View>
      ))}
    </View>
  );
};

/** Job page: who is hiring, pay, job type, what the role involves, and Apply now. */
export const AdTalentJobDetailView: React.FC<Props> = ({
  job,
  saved,
  applied,
  onBack,
  onToggleSave,
  onApply,
  renderPreviousScreen,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const swipeBackRef = useRef<SwipeBackHandle>(null);
  const sticky = useStickyBar(180);
  const goBack = () => swipeBackRef.current?.goBack();
  const isDark = theme.scheme === 'dark';
  const canvas = isDark ? theme.canvas : '#F9F2F2';
  const tags = [job.type, job.workMode, job.location, job.experience].filter(Boolean);

  return (
    <SwipeBackContainer
      ref={swipeBackRef}
      onBack={onBack}
      backgroundColor={canvas}
      renderPrevious={renderPreviousScreen}
      previousMounted>
      <Animated.View
        entering={reduceMotion ? undefined : FadeInRight.duration(240)}
        style={[styles.root, { backgroundColor: canvas }]}>
        <ScreenStatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
        <Animated.ScrollView
          ref={sticky.scrollRef}
          onScroll={sticky.onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE }}>
          <LinearGradient
            colors={isDark ? ['#3A1418', canvas] : ['#F7CFD1', canvas]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
            <HomeTopBar tone="onLight" hideBrandAndSearch hideBell onBack={goBack} />

            <View style={styles.roleRow}>
              <LinearGradient
                colors={job.avatarColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatar}>
                <Text style={styles.avatarText}>{job.initials}</Text>
              </LinearGradient>
              <View style={styles.roleText}>
                <Text style={styles.title} accessibilityRole="header">
                  {job.title}
                </Text>
                <Text style={styles.company}>{job.company}</Text>
              </View>
              <HapticPressable
                haptic="selection"
                scaleTo={0.92}
                borderRadius={22}
                onPress={onToggleSave}
                accessibilityRole="button"
                accessibilityLabel={saved ? 'Remove from saved jobs' : 'Save job'}
                style={styles.topSaveBtn}>
                <Ionicons
                  name={saved ? 'bookmark' : 'bookmark-outline'}
                  size={20}
                  color={saved ? BrandColors.primary : theme.text}
                />
              </HapticPressable>
            </View>
            <ListingBadges featured={job.featured} promoted={job.promoted} />

            <View style={styles.tagsRow}>
              {tags.map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
              <View style={{ marginLeft: 'auto' }}>
                <CoinCostPill cost={job.coinCost} />
              </View>
            </View>
          </LinearGradient>

          <Animated.View
            entering={reduceMotion ? undefined : FadeInDown.duration(320).delay(60)}
            style={styles.body}>
            <View style={styles.aboutHeader}>
              <Text style={styles.sectionTitle}>About this job</Text>
              <View style={styles.budgetPill}>
                <Text style={styles.budgetLabel}>Salary: </Text>
                <Text style={styles.budgetValue}>{job.salary}</Text>
              </View>
            </View>
            <Text style={styles.bodyText}>{job.description}</Text>

            <Text style={[styles.sectionTitle, styles.sectionGap]}>Responsibilities</Text>
            <BulletList items={job.responsibilities} />

            <Text style={[styles.sectionTitle, styles.sectionGap]}>Requirements</Text>
            <BulletList items={job.requirements} />

            <Text style={[styles.sectionTitle, styles.sectionGap]}>Benefits</Text>
            <View style={styles.benefitRow}>
              {job.benefits.map((b) => (
                <View key={b} style={styles.benefitChip}>
                  <Text style={styles.benefitText}>{b}</Text>
                </View>
              ))}
            </View>

            <View style={styles.actions}>
              <HapticPressable
                haptic="medium"
                scaleTo={0.97}
                borderRadius={18}
                disabled={applied}
                onPress={onApply}
                accessibilityRole="button"
                accessibilityLabel={applied ? 'Already applied' : `Apply now for ${job.title}`}
                style={[styles.applyBtn, applied && styles.applyBtnDone]}>
                <View style={styles.applyContent}>
                  <Text style={styles.applyText}>{applied ? 'Applied' : 'Apply Now'}</Text>
                </View>
              </HapticPressable>
            </View>

            <View style={styles.posterCard}>
              <Text style={styles.postedByLabel}>Posted by:</Text>
              <View style={styles.posterRow}>
                <LinearGradient
                  colors={job.avatarColors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.posterAvatar}>
                  <Text style={styles.posterAvatarText}>{job.initials}</Text>
                </LinearGradient>
                <View style={styles.posterInfo}>
                  <Text style={styles.posterName} numberOfLines={2}>
                    {job.company}
                  </Text>
                  <Text style={styles.posterRole} numberOfLines={2}>
                    Posted {job.posted} · {job.applicants} applicants
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>
          <PoweredBy />
        </Animated.ScrollView>
        <StickyTopBar logo="adtalent" sticky={sticky} title="Job Details" onBack={goBack} />
      </Animated.View>
    </SwipeBackContainer>
  );
};

const createStyles = (t: AppTheme) => {
  const dark = t.scheme === 'dark';
  return StyleSheet.create({
    root: { flex: 1 },
    header: { paddingHorizontal: 20, paddingBottom: 18, gap: 14 },
    roleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: { width: 54, height: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: '#FFFFFF', fontSize: 18, fontFamily: SwitzerFonts.black, letterSpacing: 0.4 },
    roleText: { flex: 1, minWidth: 0, gap: 2 },
    title: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.5,
      includeFontPadding: false,
      color: t.text,
    },
    company: { fontSize: 14, color: t.textMuted },
    tagsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
    tag: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 14,
      backgroundColor: dark ? t.primaryTint : '#F9DCDD',
    },
    tagText: { fontSize: 12, fontFamily: SwitzerFonts.medium, color: dark ? t.text : '#C92F35' },
    aboutHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 10,
      marginBottom: 10,
    },
    budgetPill: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 10,
      backgroundColor: dark ? t.surfaceAlt : '#FFFFFF',
      borderWidth: 1,
      borderColor: dark ? t.border : '#F0E3E4',
    },
    budgetLabel: { fontSize: 11, color: t.textMuted },
    budgetValue: { fontSize: 11, fontFamily: SwitzerFonts.bold, color: t.text },
    posterCard: {
      marginTop: 18,
      borderRadius: 18,
      padding: 14,
      gap: 10,
      backgroundColor: dark ? t.surface : '#FFFFFF',
      borderWidth: 1,
      borderColor: dark ? t.border : '#F0E3E4',
    },
    postedByLabel: { fontSize: 12, color: t.textMuted },
    posterRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    posterAvatar: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    posterAvatarText: { color: '#FFFFFF', fontSize: 16, fontFamily: SwitzerFonts.black },
    posterInfo: { flex: 1, flexShrink: 1, minWidth: 0, gap: 2 },
    posterName: { fontFamily: SuisseFonts.worksMedium, fontSize: 17, lineHeight: 22, includeFontPadding: false, color: t.text },
    posterRole: { fontSize: 12, color: t.textMuted },
    body: { paddingHorizontal: 20, paddingTop: 4 },
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 21,
      lineHeight: 27,
      letterSpacing: -0.4,
      color: t.text,
      marginBottom: 0,
      includeFontPadding: false,
    },
    sectionGap: { marginTop: 22, marginBottom: 10 },
    bodyText: { fontSize: 14, lineHeight: 21, color: dark ? t.textSecondary : '#4B4B53' },
    bullets: { gap: 8 },
    bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    bulletDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: BrandColors.primary, marginTop: 8 },
    benefitRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    benefitChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: withAlpha(t.textMuted, 0.14),
    },
    benefitText: { fontSize: 12, fontFamily: SwitzerFonts.medium, color: t.text },
    actions: { flexDirection: 'row', gap: 12, marginTop: 28 },
    applyBtn: {
      flex: 1,
      minHeight: 52,
      borderRadius: 18,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    applyContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', columnGap: 10, rowGap: 4, paddingHorizontal: 12 },
    applyBtnDone: { backgroundColor: '#0E9F6E' },
    applyText: { fontSize: 16, fontFamily: SwitzerFonts.bold, color: '#FFFFFF' },
    topSaveBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: dark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.85)',
    },
    saveBtn: {
      width: 52,
      height: 52,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
};
