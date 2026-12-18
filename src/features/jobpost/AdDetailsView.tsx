import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { Shadows, iosShadow } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';
import { withAlpha } from '@/theme/colors';
import { proposalStatusColor } from './ProposalDetailsView';
import { AdProposal, getProposalsForAd, ProposalStatus, JobListingStatus, PostedJobItem } from './jobPostData';
import { JOBPOST_PALETTE, PostJobHeader } from './PostJobHeader';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface AdDetailsViewProps {
  job: PostedJobItem;
  onBack: () => void;
  onEdit: (job: PostedJobItem) => void;
  statusOverrides: Record<string, ProposalStatus>;
  onOpenProposal: (proposal: AdProposal) => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

const statusColor = (s: JobListingStatus) =>
  s === 'Active'
    ? JOBPOST_PALETTE.statusActive
    : s === 'Filled'
      ? JOBPOST_PALETTE.statusFilled
      : s === 'Expired'
        ? JOBPOST_PALETTE.statusExpired
        : JOBPOST_PALETTE.statusClosed;

/** Info page for one published ad (My Listings -> tap an ad) with the proposals it received. */
export const AdDetailsView: React.FC<AdDetailsViewProps> = ({
  job,
  onBack,
  onEdit,
  statusOverrides,
  onOpenProposal,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const sticky = useStickyBar(200);
  const proposals = getProposalsForAd(job).map((p) => ({
    ...p,
    status: statusOverrides[p.id] ?? p.status,
  }));

  const facts: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; value: string }[] = [
    { icon: 'cash-outline', label: 'Budget', value: job.budget },
    { icon: 'calendar-outline', label: 'Last day to apply', value: job.validTillDate },
    { icon: 'pricetag-outline', label: 'Category', value: job.category },
  ];

  return (
    <View style={styles.root}>
      <Animated.ScrollView keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        ref={sticky.scrollRef}
        onScroll={sticky.onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}>
        <PostJobHeader
          onMenuOrBack={onBack}
          showBackInTopNav
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          showAdBazaarBadge={false}>
          <View style={styles.identityRow}>
            <LinearGradient
              colors={job.avatarColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatar}>
              <Text style={styles.avatarText}>{job.initials}</Text>
            </LinearGradient>
            <View style={styles.identityText}>
              <Text style={styles.title} numberOfLines={2} accessibilityRole="header">
                {job.title}
              </Text>
              <Text style={styles.company} numberOfLines={2}>
                {job.company} · {job.postedLabel}
              </Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={[styles.statusText, { color: statusColor(job.status) }]}>
                {job.status}
              </Text>
            </View>
          </View>
        </PostJobHeader>

        <View style={styles.body}>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>About this ad</Text>
            <Text style={styles.description}>{job.description}</Text>
            <View style={styles.factsGrid}>
              {facts.map((f) => (
                <View key={f.label} style={styles.fact}>
                  <Ionicons name={f.icon} size={16} color={JOBPOST_PALETTE.accent} />
                  <View style={styles.factText}>
                    <Text style={styles.factLabel}>{f.label}</Text>
                    <Text style={styles.factValue} numberOfLines={2}>
                      {f.value}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
            <HapticPressable
              haptic="light"
              scaleTo={0.97}
              borderRadius={12}
              onPress={() => onEdit(job)}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${job.title}`}
              style={styles.editBtn}>
              <Ionicons name="create-outline" size={16} color={JOBPOST_PALETTE.accent} />
              <Text style={styles.editText}>Edit ad</Text>
            </HapticPressable>
          </View>

          <View style={styles.proposalsHead}>
            <Text style={styles.proposalsTitle}>Proposals</Text>
            <View style={styles.countPill}>
              <Text style={styles.countText}>{proposals.length}</Text>
            </View>
          </View>

          {proposals.length === 0 ? (
            <View style={[styles.card, styles.emptyCard]}>
              <Ionicons name="mail-open-outline" size={28} color={JOBPOST_PALETTE.muted} />
              <Text style={styles.emptyTitle}>No proposals yet</Text>
              <Text style={styles.emptyBody}>
                Freelancers who apply to this ad will show up here.
              </Text>
            </View>
          ) : (
            proposals.map((p, i) => (
              <Animated.View
                key={p.id}
                entering={reduceMotion ? undefined : FadeInDown.duration(260).delay(i * 50)}>
                <ProposalCard proposal={p} onPress={() => onOpenProposal(p)} />
              </Animated.View>
            ))
          )}
        </View>
      </Animated.ScrollView>
      <StickyTopBar logo="adbazaar" sticky={sticky} title="Ad Details" onBack={onBack} onOpenSearch={onOpenSearch} />
    </View>
  );
};

const Field: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.pField}>
      <Text style={styles.pFieldLabel}>{label}</Text>
      <Text style={styles.pFieldValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
};

const ProposalCard: React.FC<{ proposal: AdProposal; onPress: () => void }> = ({
  proposal,
  onPress,
}) => {
  const styles = useThemedStyles(createStyles);
  return (
    <HapticPressable
      haptic="light"
      scaleTo={0.985}
      borderRadius={20}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open proposal from ${proposal.name}`}
      style={[styles.card, styles.proposalCard]}>
      <View style={styles.proposalTop}>
        <LinearGradient
          colors={proposal.avatarColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.pAvatar}>
          <Text style={styles.pAvatarText}>{proposal.initials}</Text>
        </LinearGradient>
        <View style={styles.identityText}>
          <Text style={styles.pName} numberOfLines={2}>
            {proposal.name}
          </Text>
          <View style={styles.pMeta}>
            <Text style={styles.pRole} numberOfLines={2}>
              {proposal.role}
            </Text>
            <Ionicons name="star" size={11} color="#F59E0B" />
            <Text style={styles.pRating}>{proposal.rating.toFixed(1)}</Text>
          </View>
        </View>
        <Text style={styles.pTime}>{proposal.timeAgo}</Text>
      </View>
      <View style={styles.pFields}>
        <Field label="Ad Name" value={proposal.adName} />
        <Field label="Budget (PKR)" value={proposal.budgetPkr} />
        <View style={styles.pField}>
          <Text style={styles.pFieldLabel}>Status</Text>
          <View style={[styles.statusChip, { backgroundColor: withAlpha(proposalStatusColor(proposal.status), 0.14) }]}>
            <Text style={[styles.statusChipText, { color: proposalStatusColor(proposal.status) }]}>
              {proposal.status}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.pContentBox}>
        <Text style={styles.pFieldLabel}>Proposal Content</Text>
        <Text style={styles.pMessage}>{proposal.content}</Text>
      </View>
    </HapticPressable>
  );
};

const createStyles = (t: AppTheme) => {
  const isDark = t.scheme === 'dark';
  const ink = isDark ? t.text : JOBPOST_PALETTE.ink;
  const muted = isDark ? t.textMuted : JOBPOST_PALETTE.muted;
  const cardFill = isDark ? t.surface : 'rgba(255, 255, 255, 0.9)';
  const border = isDark ? t.border : 'rgba(255, 255, 255, 0.92)';

  return StyleSheet.create({
    root: { flex: 1, backgroundColor: isDark ? t.canvas : JOBPOST_PALETTE.lightCanvas },
    identityRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    identityText: { flex: 1, gap: 3 },
    avatar: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: '#FFFFFF', fontSize: 18, fontFamily: SwitzerFonts.black },
    title: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.6,
      includeFontPadding: false,
      color: ink,
    },
    company: { fontSize: 13, color: muted },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 10,
      backgroundColor: isDark ? t.surfaceAlt : 'rgba(255, 255, 255, 0.8)',
      borderWidth: 1,
      borderColor: border,
    },
    statusText: { fontSize: 12, fontFamily: SwitzerFonts.semibold },
    body: { paddingHorizontal: 16, paddingTop: 16, gap: 12 },
    card: {
      borderRadius: 20,
      backgroundColor: cardFill,
      borderWidth: 1,
      borderColor: border,
      padding: 16,
      gap: 12,
      ...iosShadow(Shadows.card),
    },
    sectionTitle: { fontSize: 15, fontFamily: SwitzerFonts.bold, color: ink },
    description: { fontSize: 14, lineHeight: 20, color: isDark ? t.textSecondary : muted },
    factsGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 },
    fact: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 8 },
    factText: { flex: 1 },
    factLabel: { fontSize: 11, color: muted },
    factValue: { fontSize: 13, fontFamily: SwitzerFonts.semibold, color: ink },
    editBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: 40,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: JOBPOST_PALETTE.accent,
    },
    editText: { fontSize: 13, fontFamily: SwitzerFonts.semibold, color: ink },
    proposalsHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
    proposalsTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 20,
      letterSpacing: -0.4,
      includeFontPadding: false,
      color: ink,
    },
    countPill: {
      minWidth: 24,
      minHeight: 22,
      paddingHorizontal: 7,
      borderRadius: 11,
      backgroundColor: JOBPOST_PALETTE.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    countText: { color: '#FFFFFF', fontSize: 12, fontFamily: SwitzerFonts.bold },
    emptyCard: { alignItems: 'center', paddingVertical: 28, gap: 6 },
    emptyTitle: { fontSize: 15, fontFamily: SwitzerFonts.bold, color: ink },
    emptyBody: { fontSize: 13, color: muted, textAlign: 'center' },
    proposalCard: { gap: 10 },
    proposalTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    pAvatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
    pAvatarText: { color: '#FFFFFF', fontSize: 14, fontFamily: SwitzerFonts.black },
    pName: {
      fontSize: 16,
      lineHeight: 21,
      letterSpacing: -0.3,
      fontFamily: SuisseFonts.worksMedium,
      color: ink,
      includeFontPadding: false,
    },
    pMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    pRole: { flexShrink: 1, fontSize: 12, color: muted },
    pRating: { fontSize: 12, fontFamily: SwitzerFonts.semibold, color: ink },
    pTime: { fontSize: 11, color: muted },
    pMessage: { fontSize: 13, lineHeight: 19, color: isDark ? t.textSecondary : muted },
    pFields: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10 },
    pField: { width: '50%', gap: 3, paddingEnd: 8 },
    pFieldLabel: { fontSize: 11, color: muted },
    pFieldValue: { fontSize: 13, fontFamily: SwitzerFonts.semibold, color: ink },
    statusChip: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 8 },
    statusChipText: { fontSize: 12, fontFamily: SwitzerFonts.bold },
    pContentBox: { gap: 4 },
    pFooter: { flexDirection: 'row', alignItems: 'center' },
    ratePill: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 10,
      backgroundColor: isDark ? t.surfaceAlt : 'rgba(236, 32, 41, 0.08)',
    },
    rateLabel: { fontSize: 11, color: muted },
    rateValue: { fontSize: 12, fontFamily: SwitzerFonts.bold, color: ink },
  });
};
