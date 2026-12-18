import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SwipeBackContainer } from '@/components/navigation/SwipeBackContainer';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { JOBPOST_PALETTE, PostJobHeader } from '@/features/jobpost/PostJobHeader';
import {
  Proposal,
  ProposalStatus,
  setProposalStatus,
  updateProviderProfile,
  useProposals,
  useProviderProfile,
} from '@/store/freelancer';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const ACCENT = JOBPOST_PALETTE.accent;

type FreelancerTab = 'proposals' | 'profile';

interface Props {
  onClose: () => void;
  /** What shows underneath while this page slides away (default: the Home screen already mounted below). */
  renderPreviousScreen?: () => React.ReactNode;
  onOpenMenu: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  /** Takes the freelancer to AdBazaar to find work and send a proposal. */
  onBrowseJobs?: () => void;
}

const STAGES: { id: ProposalStatus; label: string }[] = [
  { id: 'sent', label: 'Proposal sent' },
  { id: 'reviewing', label: 'Work checked' },
  { id: 'hired', label: 'Hired' },
];

/**
 * Job Provider (Freelancer) home: My Proposals (Give Proposal -> seeker checks your work -> Hire &
 * Start Work) and My Profile (Job Provider Registration: details, skills, experience, projects).
 */
export const FreelancerFlow: React.FC<Props> = ({
  onClose,
  renderPreviousScreen,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
  onBrowseJobs,
}) => {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const sticky = useStickyBar(200);

  // Back returns to Home, which is mounted underneath this overlay.
  return (
    <SwipeBackContainer
      onBack={onClose}
      backgroundColor={theme.canvas}
      previousMounted={!renderPreviousScreen}
      renderPrevious={renderPreviousScreen ?? (() => null)}>
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Animated.ScrollView keyboardDismissMode="on-drag"
        ref={sticky.scrollRef}
          onScroll={sticky.onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE }}>
          <PostJobHeader
            onMenuOrBack={onOpenMenu}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
            showAdBazaarBadge>
            <View style={styles.titleRow}>
              <Text style={styles.screenTitle} accessibilityRole="header">
                My Proposals
              </Text>
            </View>
          </PostJobHeader>

          <ProposalsSection onBrowseJobs={onBrowseJobs} />
          <PoweredBy />
        </Animated.ScrollView>
        <StickyTopBar logo="adbazaar" sticky={sticky} title="My Proposals" onOpenMenu={onOpenMenu} onOpenSearch={onOpenSearch} />
      </KeyboardAvoidingView>
    </SwipeBackContainer>
  );
};

/* ------------------------------------------------------------------ proposals */

const ProposalsSection: React.FC<{ onBrowseJobs?: () => void }> = ({ onBrowseJobs }) => {
  const styles = useThemedStyles(createStyles);
  const proposals = useProposals();
  const reduceMotion = useReducedMotion();

  if (proposals.length === 0) {
    return (
      <View style={styles.emptyCard}>
        <View style={styles.emptyIcon}>
          <Ionicons name="paper-plane-outline" size={26} color={ACCENT} />
        </View>
        <Text style={styles.emptyTitle}>No proposals yet</Text>
        <Text style={styles.emptyText}>
          Find an ad on AdBazaar that fits your skills and send your first proposal. Job Seekers
          review your profile and past work, then hire the best match.
        </Text>
        <HapticPressable
          haptic="medium"
          borderRadius={14}
          onPress={onBrowseJobs}
          accessibilityRole="button"
          accessibilityLabel="Browse jobs"
          style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>Browse jobs</Text>
        </HapticPressable>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {proposals.map((p, i) => (
        <Animated.View
          key={p.id}
          entering={reduceMotion || i > 3 ? undefined : FadeInDown.duration(280).delay(i * 40)}>
          <ProposalCard proposal={p} />
        </Animated.View>
      ))}
    </View>
  );
};

const ProposalCard: React.FC<{ proposal: Proposal }> = ({ proposal }) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const stageIndex =
    proposal.status === 'completed'
      ? STAGES.length - 1
      : STAGES.findIndex((s) => s.id === proposal.status);
  const company = proposal.job.postedBy?.name ?? proposal.job.subCategory;

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.flex}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {proposal.job.title}
          </Text>
          <Text style={styles.cardMeta} numberOfLines={2}>
            {company} · {proposal.sentLabel}
          </Text>
        </View>
        <View style={styles.ratePill}>
          <Text style={styles.ratePillText} numberOfLines={1}>
            PKR {Number(proposal.budget).toLocaleString('en-US')}
          </Text>
        </View>
      </View>

      {/* Workflow: Give Proposal -> Check Provider's Work -> Hire & Start Work */}
      <View style={styles.stepper} accessibilityLabel={`Status: ${STAGES[stageIndex]?.label}`}>
        {STAGES.map((stage, i) => {
          const done = i <= stageIndex;
          return (
            <React.Fragment key={stage.id}>
              {i > 0 ? <View style={[styles.stepLine, i <= stageIndex && styles.stepLineDone]} /> : null}
              <View style={styles.stepItem}>
                <View style={[styles.stepDot, done && styles.stepDotDone]}>
                  {done ? <Ionicons name="checkmark" size={11} color="#FFFFFF" /> : null}
                </View>
                <Text style={[styles.stepLabel, done && styles.stepLabelDone]} numberOfLines={2}>
                  {stage.label}
                </Text>
              </View>
            </React.Fragment>
          );
        })}
      </View>

      {proposal.status === 'completed' ? (
        <View style={styles.hiredBanner}>
          <Ionicons name="ribbon-outline" size={16} color="#16A34A" />
          <Text style={styles.hiredText}>Project completed.</Text>
        </View>
      ) : null}

      {proposal.status === 'hired' ? (
        <View style={styles.hiredBanner}>
          <Ionicons name="checkmark-done-circle-outline" size={16} color="#16A34A" />
          <Text style={styles.hiredText}>You are hired. Start the work!</Text>
        </View>
      ) : null}

      {__DEV__ && proposal.status !== 'hired' && proposal.status !== 'completed' ? (
        <HapticPressable
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setProposalStatus(proposal.id, proposal.status === 'sent' ? 'reviewing' : 'hired');
          }}
          accessibilityRole="button"
          accessibilityLabel="Advance proposal (demo)"
          style={styles.demoBtn}>
          <Text style={[styles.demoText, { color: theme.textMuted }]}>Advance stage (demo)</Text>
        </HapticPressable>
      ) : null}
    </View>
  );
};


const createStyles = (t: AppTheme) => {
  const isDark = t.scheme === 'dark';
  const ink = isDark ? t.text : '#2A2A2E';
  const muted = isDark ? t.textMuted : '#6B6B73';
  const cardFill = isDark ? t.surface : '#FFFFFF';
  const line = isDark ? t.border : '#F0E3E4';
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: isDark ? t.canvas : JOBPOST_PALETTE.lightCanvas },
    flex: { flex: 1 },
    titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    screenTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 26,
      lineHeight: 32,
      letterSpacing: -0.6,
      includeFontPadding: false,
      color: ink,
    },
    segment: {
      flexDirection: 'row',
      padding: 3,
      borderRadius: 50,
      backgroundColor: isDark ? t.surfaceAlt : '#FBF4F4',
      borderWidth: 1,
      borderColor: line,
    },
    segmentBtn: { paddingHorizontal: 14, height: 30, borderRadius: 50, alignItems: 'center', justifyContent: 'center' },
    segmentBtnActive: { backgroundColor: ACCENT },
    segmentText: { fontSize: 13, fontFamily: SwitzerFonts.semibold, color: muted },
    segmentTextActive: { color: '#FFFFFF' },
    list: { paddingHorizontal: 20, paddingTop: 16, gap: 12 },
    card: {
      marginHorizontal: 0,
      borderRadius: 20,
      padding: 16,
      gap: 12,
      backgroundColor: cardFill,
      borderWidth: 1,
      borderColor: line,
    },
    cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    cardTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 18,
      lineHeight: 23,
      includeFontPadding: false,
      color: ink,
    },
    cardMeta: { fontSize: 12, color: muted },
    ratePill: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 12,
      maxWidth: 180,
      backgroundColor: isDark ? t.primaryTint : '#F9DCDD',
    },
    ratePillText: { fontSize: 11, fontFamily: SwitzerFonts.semibold, color: isDark ? t.text : '#C92F35' },
    stepper: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 2 },
    stepItem: { alignItems: 'center', gap: 6, width: 78 },
    stepDot: {
      width: 20,
      height: 20,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isDark ? t.surfaceAlt : '#EFE6E7',
    },
    stepDotDone: { backgroundColor: ACCENT },
    stepLine: { flex: 1, height: 2, marginTop: 9, backgroundColor: isDark ? t.border : '#EFE6E7' },
    stepLineDone: { backgroundColor: ACCENT },
    stepLabel: { fontSize: 11, color: muted, textAlign: 'center' },
    stepLabelDone: { color: ink, fontFamily: SwitzerFonts.semibold },
    hiredBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 10,
      borderRadius: 12,
      backgroundColor: isDark ? t.surfaceAlt : '#E8F7EE',
    },
    hiredText: { fontSize: 13, fontFamily: SwitzerFonts.semibold, color: '#16A34A' },
    demoBtn: { alignSelf: 'flex-start', paddingVertical: 4 },
    demoText: { fontSize: 11, textDecorationLine: 'underline' },
    emptyCard: {
      margin: 20,
      borderRadius: 22,
      padding: 24,
      alignItems: 'center',
      gap: 10,
      backgroundColor: cardFill,
      borderWidth: 1,
      borderColor: line,
    },
    emptyIcon: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isDark ? t.primaryTint : '#F9DCDD',
    },
    emptyTitle: { fontFamily: SuisseFonts.worksMedium, fontSize: 20, color: ink },
    emptyText: { fontSize: 13, lineHeight: 19, color: muted, textAlign: 'center' },
    primaryBtn: {
      minHeight: 48,
      borderRadius: 14,
      paddingHorizontal: 28,
      backgroundColor: ACCENT,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'stretch',
      marginTop: 6,
    },
    primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontFamily: SwitzerFonts.semibold },
    secondaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: 44,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: ACCENT,
    },
    secondaryBtnText: { color: ACCENT, fontSize: 14, fontFamily: SwitzerFonts.semibold },
    form: { paddingHorizontal: 20, paddingTop: 16, gap: 10 },
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 20,
      lineHeight: 26,
      includeFontPadding: false,
      color: ink,
    },
    sectionGap: { marginTop: 10 },
    input: {
      minHeight: 48,
      borderRadius: 18,
      paddingHorizontal: 16,
      fontSize: 15,
      color: ink,
      backgroundColor: cardFill,
      borderWidth: 1,
      borderColor: line,
    },
    inputMulti: { minHeight: 96, paddingTop: 14, paddingBottom: 12 },
    addRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    addBtn: {
      width: 48,
      height: 48,
      backgroundColor: ACCENT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: isDark ? t.primaryTint : '#F9DCDD',
    },
    chipText: { fontSize: 13, fontFamily: SwitzerFonts.medium, color: isDark ? t.text : '#C92F35' },
    projectRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 14,
      borderRadius: 16,
      backgroundColor: cardFill,
      borderWidth: 1,
      borderColor: line,
    },
    projectTitle: { fontSize: 15, fontFamily: SwitzerFonts.semibold, color: ink },
    strengthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    strengthValue: { fontSize: 14, fontFamily: SwitzerFonts.bold, color: ACCENT },
    meterTrack: { height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: isDark ? t.surfaceAlt : '#F1E6E7' },
    meterFill: { height: '100%', borderRadius: 4, backgroundColor: ACCENT },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  });
};
