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
import { useProposals, type ProposalStatus } from '@/store/freelancer';
import { BrandColors, Shadows, iosShadow } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { AccountProfileHeader } from './AccountProfileHeader';

type ProjectsTab = 'current' | 'past';

const STATUS: Record<ProposalStatus, { label: string; color: string }> = {
  sent: { label: 'Applied', color: '#2557D6' },
  reviewing: { label: 'In review', color: '#F59E0B' },
  hired: { label: 'Working', color: '#10B981' },
  completed: { label: 'Completed', color: '#6B7280' },
};

interface MyProjectsViewProps {
  onBack: () => void;
  onEditProfile: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  /** Opens the proposal tracker. */
  onOpenProject?: () => void;
  /** Opens AdBazaar. */
  onBrowseJobs?: () => void;
}

/** My AdBazaar Projects: current (applied, in review, working) and past (completed) work. */
export const MyProjectsView: React.FC<MyProjectsViewProps> = ({
  onBack,
  onEditProfile,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
  onOpenProject,
  onBrowseJobs,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const sticky = useStickyBar(160);
  const proposals = useProposals();
  const [tab, setTab] = useState<ProjectsTab>('current');

  const current = proposals.filter((p) => p.status !== 'completed');
  const past = proposals.filter((p) => p.status === 'completed');
  const list = tab === 'current' ? current : past;

  const tabs: { id: ProjectsTab; label: string }[] = [
    { id: 'current', label: `Current (${current.length})` },
    { id: 'past', label: `Past (${past.length})` },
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
          My AdBazaar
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
                name={tab === 'current' ? 'briefcase-outline' : 'checkmark-done-outline'}
                size={26}
                color={BrandColors.primary}
              />
            </View>
            <Text style={styles.emptyTitle}>
              {tab === 'current' ? 'No current projects' : 'No past projects'}
            </Text>
            <Text style={styles.emptyText}>
              {tab === 'current'
                ? 'Listings you apply to or work on in AdBazaar will show up here.'
                : 'Projects you have finished will show up here.'}
            </Text>
            <HapticPressable
              haptic="medium"
              scaleTo={0.97}
              borderRadius={14}
              onPress={onBrowseJobs}
              accessibilityRole="button"
              accessibilityLabel="Browse listings"
              style={styles.browseBtn}>
              <Text style={styles.browseText}>Browse listings</Text>
            </HapticPressable>
          </View>
        ) : (
          <View style={styles.list}>
            {list.map((p) => {
              const st = STATUS[p.status];
              return (
                <HapticPressable
                  key={p.id}
                  haptic="light"
                  scaleTo={0.98}
                  borderRadius={16}
                  onPress={onOpenProject}
                  accessibilityRole="button"
                  accessibilityLabel={p.job.title}
                  style={styles.projectCard}>
                  <View style={styles.projectTop}>
                    <Text numberOfLines={2} style={styles.projectTitle}>
                      {p.job.title}
                    </Text>
                    <View style={[styles.pill, { backgroundColor: st.color + '1F' }]}>
                      <Text style={[styles.pillText, { color: st.color }]}>{st.label}</Text>
                    </View>
                  </View>
                  <Text numberOfLines={1} style={styles.projectMeta}>
                    {p.job.postedBy?.name ?? p.job.category} · PKR{' '}
                    {Number(p.budget || 0).toLocaleString('en-US')}
                  </Text>
                  <Text style={styles.projectDate}>{p.sentLabel}</Text>
                </HapticPressable>
              );
            })}
          </View>
        )}
        <PoweredBy />
      </Animated.ScrollView>
      <StickyTopBar sticky={sticky} title="My AdBazaar" logo="adstreet" onBack={onBack} />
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
    projectCard: {
      padding: 16,
      gap: 6,
      borderRadius: 16,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.82)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.92)',
    },
    projectTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    projectTitle: {
      flex: 1,
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      lineHeight: 22,
      color: t.text,
    },
    pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
    pillText: { fontSize: 12, fontFamily: SwitzerFonts.semibold },
    projectMeta: { fontSize: 14, color: t.textMuted },
    projectDate: { fontSize: 12, color: t.textMuted },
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
