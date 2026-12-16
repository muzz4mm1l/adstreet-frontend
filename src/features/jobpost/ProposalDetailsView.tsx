import React, { useState } from 'react';
import { playSound } from '@/store/sound';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn,
  FadeInDown,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { AnimationPresets, Shadows, iosShadow } from '@/constants/theme';
import { AppTheme, withAlpha } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { AdProposal, ProposalStatus } from './jobPostData';
import { JOBPOST_PALETTE, PostJobHeader } from './PostJobHeader';
import { TalentProfileView } from './TalentProfileView';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

type DetailsTab = 'proposal' | 'profile';

interface Props {
  proposal: AdProposal;
  status: ProposalStatus;
  onSetStatus: (id: string, status: ProposalStatus) => void;
  onBack: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

export const proposalStatusColor = (s: ProposalStatus) =>
  s === 'Accepted'
    ? JOBPOST_PALETTE.statusActive
    : s === 'Shortlisted'
      ? JOBPOST_PALETTE.statusFilled
      : s === 'Rejected'
        ? JOBPOST_PALETTE.statusExpired
        : JOBPOST_PALETTE.statusClosed;

const SWITCH_ITEMS: { id: DetailsTab; label: string }[] = [
  { id: 'proposal', label: 'Proposal' },
  { id: 'profile', label: 'Provider Profile' },
];

/**
 * Two-way switch shown at the top of both tabs. The pill position lives in the parent's shared
 * values, so it keeps sliding even though each tab renders its own copy of the switch.
 */
const TabSwitch: React.FC<{
  active: DetailsTab;
  onChange: (t: DetailsTab) => void;
  pos: SharedValue<number>;
  pillW: SharedValue<number>;
}> = ({ active, onChange, pos, pillW }) => {
  const styles = useThemedStyles(createStyles);
  const pillStyle = useAnimatedStyle(() => ({
    width: pillW.value,
    transform: [{ translateX: pos.value * pillW.value }],
  }));
  return (
    <View
      style={styles.switchTrack}
      onLayout={(e) => {
        pillW.value = (e.nativeEvent.layout.width - 8) / SWITCH_ITEMS.length;
      }}>
      <Animated.View style={[styles.switchPill, pillStyle]} />
      {SWITCH_ITEMS.map((it) => {
        const on = it.id === active;
        return (
          <HapticPressable
            key={it.id}
            haptic="selection"
            scaleTo={0.97}
            borderRadius={50}
            onPress={() => onChange(it.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={styles.switchBtn}>
            <Text maxFontSizeMultiplier={1.2} style={[styles.switchText, on && styles.switchTextOn]}>
              {it.label}
            </Text>
          </HapticPressable>
        );
      })}
    </View>
  );
};

/** One received proposal: full details with Accept / Reject / Add message, plus the provider's profile. */
export const ProposalDetailsView: React.FC<Props> = ({
  proposal,
  status,
  onSetStatus,
  onBack,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const isDark = theme.scheme === 'dark';

  const sticky = useStickyBar(220);
  const [tab, setTab] = useState<DetailsTab>('proposal');
  const pos = useSharedValue(0);
  const pillW = useSharedValue(0);
  const changeTab = (next: DetailsTab) => {
    if (next === tab) return;
    setTab(next);
    const target = next === 'proposal' ? 0 : 1;
    pos.value = reduceMotion ? target : withSpring(target, AnimationPresets.spring);
  };
  const [messageOpen, setMessageOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [sentMessages, setSentMessages] = useState<string[]>([]);

  const decided = status === 'Accepted' || status === 'Rejected';
  const color = proposalStatusColor(status);

  const decide = (next: ProposalStatus) => {
    Haptics.notificationAsync(
      next === 'Accepted'
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Warning,
    ).catch(() => {});
    if (next === 'Accepted') playSound('success');
    onSetStatus(proposal.id, next);
  };

  const sendMessage = () => {
    const text = message.trim();
    if (!text) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setSentMessages((prev) => [...prev, text]);
    setMessage('');
    setMessageOpen(false);
  };

  const switcher = <TabSwitch active={tab} onChange={changeTab} pos={pos} pillW={pillW} />;

  if (tab === 'profile') {
    return (
      <Animated.View
        key="tab-profile"
        entering={reduceMotion ? undefined : FadeIn.duration(220)}
        style={styles.fill}>
        <TalentProfileView
          onBack={onBack}
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          headerExtra={switcher}
          providerName={proposal.name}
        />
      </Animated.View>
    );
  }

  const fields: { label: string; value: string }[] = [
    { label: 'Ad Name', value: proposal.adName },
    { label: 'Budget (PKR)', value: proposal.budgetPkr },
  ];

  return (
    <Animated.View
      key="tab-proposal"
      entering={reduceMotion ? undefined : FadeIn.duration(220)}
      style={styles.root}>
      <Animated.ScrollView keyboardDismissMode="on-drag"
        ref={sticky.scrollRef}
        onScroll={sticky.onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}>
        <PostJobHeader
          onMenuOrBack={onBack}
          showBackInTopNav
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          showAdBazaarBadge={false}>
          {switcher}
          <View style={styles.senderRow}>
            <LinearGradient
              colors={proposal.avatarColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatar}>
              <Text style={styles.avatarText}>{proposal.initials}</Text>
            </LinearGradient>
            <View style={styles.senderText}>
              <Text style={styles.senderName} numberOfLines={2} accessibilityRole="header">
                {proposal.name}
              </Text>
              <View style={styles.senderMeta}>
                <Text style={styles.senderRole} numberOfLines={1}>
                  {proposal.role}
                </Text>
                <Ionicons name="star" size={11} color="#F59E0B" />
                <Text style={styles.senderRating}>{proposal.rating.toFixed(1)}</Text>
              </View>
            </View>
            <Text style={styles.timeAgo}>{proposal.timeAgo}</Text>
          </View>
        </PostJobHeader>

        <Animated.View
          entering={reduceMotion ? undefined : FadeInDown.duration(260)}
          style={styles.body}>
          <View style={styles.card}>
            <View style={styles.fieldsGrid}>
              {fields.map((f) => (
                <View key={f.label} style={styles.field}>
                  <Text style={styles.fieldLabel}>{f.label}</Text>
                  <Text style={styles.fieldValue} numberOfLines={2}>
                    {f.value}
                  </Text>
                </View>
              ))}
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Status</Text>
                <View style={[styles.statusChip, { backgroundColor: withAlpha(color, 0.14) }]}>
                  <Text style={[styles.statusChipText, { color }]}>{status}</Text>
                </View>
              </View>
            </View>
            <View style={styles.contentBox}>
              <Text style={styles.fieldLabel}>Proposal Content</Text>
              <Text style={styles.contentText}>{proposal.content}</Text>
            </View>
          </View>

          {sentMessages.length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Your messages</Text>
              {sentMessages.map((m, i) => (
                <View key={`${i}-${m}`} style={styles.bubble}>
                  <Text style={styles.bubbleText}>{m}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <View style={styles.actions}>
            <HapticPressable
              haptic="none"
              scaleTo={0.97}
              borderRadius={14}
              disabled={status === 'Rejected'}
              onPress={() => decide('Rejected')}
              accessibilityRole="button"
              accessibilityLabel="Reject proposal"
              style={[styles.rejectBtn, status === 'Rejected' && styles.btnOff]}>
              <Ionicons name="close" size={17} color={JOBPOST_PALETTE.accent} />
              <Text style={styles.rejectText}>{status === 'Rejected' ? 'Rejected' : 'Reject'}</Text>
            </HapticPressable>
            <HapticPressable
              haptic="none"
              scaleTo={0.97}
              borderRadius={14}
              disabled={status === 'Accepted'}
              onPress={() => decide('Accepted')}
              accessibilityRole="button"
              accessibilityLabel="Accept proposal"
              style={[styles.acceptBtn, status === 'Accepted' && styles.acceptBtnDone]}>
              <Ionicons name="checkmark" size={17} color="#FFFFFF" />
              <Text style={styles.acceptText}>{status === 'Accepted' ? 'Accepted' : 'Accept'}</Text>
            </HapticPressable>
          </View>
          <HapticPressable
            haptic="light"
            scaleTo={0.97}
            borderRadius={14}
            onPress={() => setMessageOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Add message for ${proposal.name}`}
            style={styles.messageBtn}>
            <Ionicons name="chatbubble-ellipses-outline" size={17} color={JOBPOST_PALETTE.accent} />
            <Text style={styles.messageBtnText}>Add message</Text>
          </HapticPressable>
          {decided ? (
            <Text style={styles.hint}>
              You can change your decision any time before work starts.
            </Text>
          ) : null}
        </Animated.View>
      </Animated.ScrollView>
      <StickyTopBar logo="adbazaar" sticky={sticky} title="Proposal" onBack={onBack} onOpenSearch={onOpenSearch} />

      <BottomSheet visible={messageOpen} onClose={() => setMessageOpen(false)}>
        <View style={[styles.sheetBody, { backgroundColor: theme.surface }]}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Message {proposal.name}</Text>
            <TouchableOpacity
              onPress={() => setMessageOpen(false)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Close">
              <Ionicons name="close" size={22} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Write a message about this proposal"
            placeholderTextColor={theme.textMuted}
            multiline
            textAlignVertical="top"
            underlineColorAndroid="transparent"
            selectionColor={JOBPOST_PALETTE.accent}
            cursorColor={JOBPOST_PALETTE.accent}
            style={styles.sheetInput}
            accessibilityLabel="Message"
          />
          <HapticPressable
            haptic="medium"
            borderRadius={14}
            disabled={!message.trim()}
            onPress={sendMessage}
            accessibilityRole="button"
            style={[styles.acceptBtn, styles.sheetSendBtn, !message.trim() && styles.btnOff]}>
            <Text style={styles.acceptText}>Send message</Text>
          </HapticPressable>
        </View>
      </BottomSheet>
    </Animated.View>
  );
};

const createStyles = (t: AppTheme) => {
  const isDark = t.scheme === 'dark';
  const ink = isDark ? t.text : JOBPOST_PALETTE.ink;
  const muted = isDark ? t.textMuted : JOBPOST_PALETTE.muted;
  const cardFill = isDark ? t.surface : 'rgba(255, 255, 255, 0.9)';
  const border = isDark ? t.border : 'rgba(255, 255, 255, 0.92)';

  return StyleSheet.create({
    fill: { flex: 1 },
    switchPill: {
      position: 'absolute',
      top: 4,
      bottom: 4,
      start: 4,
      borderRadius: 50,
      backgroundColor: JOBPOST_PALETTE.accent,
    },
    root: { flex: 1, backgroundColor: isDark ? t.canvas : JOBPOST_PALETTE.lightCanvas },
    switchTrack: {
      flexDirection: 'row',
      padding: 4,
      borderRadius: 50,
      backgroundColor: isDark ? t.surfaceAlt : 'rgba(255, 255, 255, 0.6)',
      borderWidth: 1,
      borderColor: border,
      marginBottom: 14,
    },
    switchBtn: { flex: 1, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 50 },
    switchText: { fontSize: 14, fontFamily: SwitzerFonts.medium, color: ink },
    switchTextOn: { color: '#FFFFFF', fontFamily: SwitzerFonts.semibold },
    senderRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: '#FFFFFF', fontSize: 16, fontFamily: SwitzerFonts.black },
    senderText: { flex: 1, gap: 3 },
    senderName: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.5,
      includeFontPadding: false,
      color: ink,
    },
    senderMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    senderRole: { flexShrink: 1, fontSize: 13, color: muted },
    senderRating: { fontSize: 12, fontFamily: SwitzerFonts.semibold, color: ink },
    timeAgo: { fontSize: 11, color: muted },
    body: { paddingHorizontal: 16, paddingTop: 16, gap: 12 },
    card: {
      borderRadius: 20,
      backgroundColor: cardFill,
      borderWidth: 1,
      borderColor: border,
      padding: 16,
      gap: 14,
      ...iosShadow(Shadows.card),
    },
    fieldsGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
    field: { width: '50%', gap: 4, paddingEnd: 8 },
    fieldLabel: { fontSize: 12, color: muted },
    fieldValue: { fontSize: 14, fontFamily: SwitzerFonts.semibold, color: ink },
    statusChip: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    statusChipText: { fontSize: 13, fontFamily: SwitzerFonts.bold },
    contentBox: { gap: 6 },
    contentText: { fontSize: 14, lineHeight: 21, color: isDark ? t.textSecondary : ink },
    sectionTitle: { fontSize: 14, fontFamily: SwitzerFonts.bold, color: ink },
    bubble: {
      alignSelf: 'flex-end',
      maxWidth: '88%',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 14,
      backgroundColor: withAlpha(JOBPOST_PALETTE.accent, 0.12),
    },
    bubbleText: { fontSize: 14, color: ink },
    actions: { flexDirection: 'row', gap: 10 },
    rejectBtn: {
      flex: 1,
      height: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: JOBPOST_PALETTE.accent,
      backgroundColor: isDark ? t.surface : 'rgba(255, 255, 255, 0.8)',
    },
    rejectText: { fontSize: 15, fontFamily: SwitzerFonts.semibold, color: JOBPOST_PALETTE.accent },
    acceptBtn: {
      flex: 1,
      height: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      borderRadius: 14,
      backgroundColor: JOBPOST_PALETTE.accent,
    },
    acceptBtnDone: { backgroundColor: JOBPOST_PALETTE.statusActive },
    acceptText: { fontSize: 15, fontFamily: SwitzerFonts.semibold, color: '#FFFFFF' },
    btnOff: { opacity: 0.5 },
    messageBtn: {
      height: 46,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      borderRadius: 14,
      backgroundColor: isDark ? t.surface : 'rgba(255, 255, 255, 0.8)',
      borderWidth: 1,
      borderColor: border,
    },
    messageBtnText: { fontSize: 15, fontFamily: SwitzerFonts.semibold, color: ink },
    hint: { fontSize: 12, color: muted, textAlign: 'center' },
    sheetBody: { paddingHorizontal: 4, paddingTop: 4, paddingBottom: 8, gap: 14 },
    sheetSendBtn: { flex: 0, width: '100%' },
    sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    sheetTitle: { fontSize: 18, fontFamily: SwitzerFonts.bold, color: ink },
    sheetInput: {
      height: 110,
      borderRadius: 16,
      padding: 14,
      fontSize: 15,
      color: ink,
      borderWidth: 1,
      borderColor: isDark ? t.border : JOBPOST_PALETTE.inputBorder,
      backgroundColor: isDark ? t.surfaceAlt : '#FFFFFF',
    },
  });
};
