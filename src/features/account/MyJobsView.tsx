import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { AdTalentJobCard } from '@/features/adtalent/AdTalentJobCard';
import { ADTALENT_JOBS } from '@/features/adtalent/adTalentData';
import { toggleSavedJob, useAdTalentJobState } from '@/features/adtalent/adTalentStore';
import { BrandColors, Shadows, iosShadow } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { AccountProfileHeader } from './AccountProfileHeader';

type JobsTab = 'applied' | 'saved';

interface MyJobsViewProps {
  onBack: () => void;
  onEditProfile: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  /** Opens that job in AdTalent. */
  onOpenJob?: (jobId: string) => void;
  /** Opens the AdTalent jobs page. */
  onBrowseJobs?: () => void;
}

/** My Jobs: every AdTalent job the user has applied to, and every job they saved (bookmarked). */
export const MyJobsView: React.FC<MyJobsViewProps> = ({
  onBack,
  onEditProfile,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
  onOpenJob,
  onBrowseJobs,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const sticky = useStickyBar(160);
  const { saved, applied } = useAdTalentJobState();
  const [tab, setTab] = useState<JobsTab>('applied');

  const appliedJobs = ADTALENT_JOBS.filter((j) => applied.has(j.id));
  const savedJobs = ADTALENT_JOBS.filter((j) => saved.has(j.id));
  const list = tab === 'applied' ? appliedJobs : savedJobs;

  const tabs: { id: JobsTab; label: string }[] = [
    { id: 'applied', label: `Applied (${appliedJobs.length})` },
    { id: 'saved', label: `Saved (${savedJobs.length})` },
  ];

  return (
    <View style={styles.root}>
      <Animated.ScrollView
        keyboardDismissMode="on-drag"
        ref={sticky.scrollRef}
        onScroll={sticky.onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
        ]}>
        {/* Header scrolls away with the page; the slim sticky bar takes over */}
        <View style={styles.headerBleed}>
          <AccountProfileHeader
          rightAction="edit"
          onBack={onBack}
          onOpenMenu={onOpenMenu}
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          onPressEdit={onEditProfile}
          />
        </View>

        <Text style={styles.title} accessibilityRole="header">
          My AdTalent
        </Text>

        <View style={styles.segmentWrap}>
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <HapticPressable
                key={t.id}
                haptic="selection"
                scaleTo={0.96}
                borderRadius={10}
                onPress={() => setTab(t.id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}>
                <Text
                  maxFontSizeMultiplier={1.25}
                  numberOfLines={1}
                  style={[styles.segmentLabel, active && styles.segmentLabelActive]}>
                  {t.label}
                </Text>
              </HapticPressable>
            );
          })}
        </View>

        {list.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name={tab === 'applied' ? 'paper-plane-outline' : 'bookmark-outline'}
                size={26}
                color={BrandColors.primary}
              />
            </View>
            <Text style={styles.emptyTitle}>
              {tab === 'applied' ? 'No applications yet' : 'No saved jobs yet'}
            </Text>
            <Text style={styles.emptyText}>
              {tab === 'applied'
                ? 'Jobs you apply to on AdTalent will show up here.'
                : 'Tap the bookmark on a job to keep it here for later.'}
            </Text>
            <HapticPressable
              haptic="medium"
              scaleTo={0.97}
              borderRadius={14}
              onPress={onBrowseJobs}
              accessibilityRole="button"
              accessibilityLabel="Browse jobs"
              style={styles.browseBtn}>
              <Text style={styles.browseText}>Browse jobs</Text>
            </HapticPressable>
          </View>
        ) : (
          <View style={styles.list}>
            {list.map((job) => (
              <AdTalentJobCard
                key={job.id}
                job={job}
                saved={saved.has(job.id)}
                applied={applied.has(job.id)}
                onPress={() => onOpenJob?.(job.id)}
                onToggleSave={() => toggleSavedJob(job.id)}
              />
            ))}
          </View>
        )}
        <PoweredBy />
      </Animated.ScrollView>
      <StickyTopBar sticky={sticky} title="My AdTalent" logo="adstreet" onBack={onBack} />
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : '#F9F2F2',
    },
    // cancels scrollContent's padding so the header spans the full width at the very top
    headerBleed: { marginHorizontal: -16, marginTop: -18, marginBottom: 18 },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 18,
    },
    title: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 24,
      lineHeight: 30,
      color: t.text,
      marginBottom: 14,
    },
    segmentWrap: {
      flexDirection: 'row',
      padding: 4,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.7)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.9)',
      marginBottom: 16,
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
    list: { gap: 12 },
    emptyCard: {
      alignItems: 'center',
      gap: 8,
      padding: 24,
      borderRadius: 16,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.82)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.92)',
    },
    emptyIcon: {
      width: 52,
      height: 52,
      borderRadius: 26,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.primaryTint,
    },
    emptyTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 18,
      color: t.text,
    },
    emptyText: {
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
      color: t.textMuted,
    },
    browseBtn: {
      marginTop: 6,
      paddingHorizontal: 22,
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: BrandColors.primary,
    },
    browseText: {
      fontSize: 15,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
  });
