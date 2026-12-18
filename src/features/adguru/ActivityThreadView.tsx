import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { useAccountState } from '@/store/account';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADGURU_PALETTE,
  AdGuruItem,
  addThreadComment,
  toggleCommentLike,
  useAdGuruStore,
} from './adGuruData';
import { AdGuruHeader } from './AdGuruHeader';
import {
  ADGURU_COVERS,
  DurationBadge,
  GURU_AVATAR,
  GuruMiniCard,
  LocationMeta,
  PriceBadge,
  TopicTagBadge,
  VERIFIED_BADGE,
} from './AdGuruParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import Animated from 'react-native-reanimated';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface ActivityThreadViewProps {
  item: AdGuruItem;
  onBack: () => void;
  onOpenMyCourses: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 335:2860 — Activity Q&A Thread with verified Guru card, likes & comment composer. */
export const ActivityThreadView: React.FC<ActivityThreadViewProps> = ({
  item,
  onBack,
  onOpenMyCourses,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const account = useAccountState();
  const { comments } = useAdGuruStore();
  const [draft, setDraft] = useState('');

  const threadComments = useMemo(
    () => comments.filter((c) => c.itemId === item.id),
    [comments, item.id],
  );

  const handleSend = () => {
    const clean = draft.trim();
    if (!clean) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    addThreadComment(item.id, account.name, clean);
    setDraft('');
    appToast.success('Comment posted', 'Your question is now visible in the Q&A thread.');
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StickyTopBar logo="adguru" sticky={sticky} title="adguru" onBack={onBack} onOpenMenu={onOpenMenu} />
      <AdGuruHeader
        showBackChevron
        onBack={onBack}
        onOpenMenu={onOpenMenu}
        onPressBrand={onPressBrand}
        onOpenSearch={onOpenSearch}
        onOpenNotifications={onOpenNotifications}
        onPressRightPill={onOpenMyCourses}
        rightPillLabel="My Courses"
      />

      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 24 },
        ]}>
        {/* Featured Activity Summary Card */}
        <View style={styles.summaryCard}>
          <Image
            source={ADGURU_COVERS[item.coverVariant]}
            style={styles.thumb}
            contentFit="cover"
          />

          <View style={styles.cardBody}>
            <View style={styles.pillsRow}>
              <DurationBadge label={item.durationLabel} />
              <PriceBadge label={item.priceLabel} />
            </View>

            <Text style={styles.cardTitle} numberOfLines={2}>
              {item.title}
            </Text>

            <View style={styles.metaRow}>
              <TopicTagBadge label={item.badgeTag} />
              <LocationMeta city={item.city} />
            </View>

            <GuruMiniCard name={item.guruName} />
          </View>
        </View>

        <Text style={styles.threadHeading}>Q&amp;A Thread</Text>

        <View style={styles.threadList}>
          {threadComments.map((comment) => (
            <View key={comment.id} style={styles.commentCard}>
              {/* Author Badge Chip */}
              <View style={styles.authorPill}>
                <Image
                  source={GURU_AVATAR}
                  style={styles.commentAvatar}
                  contentFit="cover"
                />
                <Text style={styles.authorName} numberOfLines={2}>
                  {comment.author}
                </Text>
                {comment.verified && (
                  <Image
                    source={VERIFIED_BADGE}
                    style={styles.verifiedImg}
                    contentFit="contain"
                  />
                )}
              </View>

              <Text style={styles.commentBody}>{comment.text}</Text>

              <View style={styles.hairline} />

              <View style={styles.reactionsRow}>
                <HapticPressable
                  haptic="selection"
                  scaleTo={0.93}
                  borderRadius={10}
                  hitSlop={6}
                  onPress={() => toggleCommentLike(comment.id)}
                  style={styles.reactionBtn}>
                  <Ionicons
                    name={comment.likedByMe ? 'heart' : 'heart-outline'}
                    size={15}
                    color={comment.likedByMe ? BrandColors.primary : theme.text}
                  />
                  <Text style={styles.reactionCount}>{comment.likes}</Text>
                </HapticPressable>

                <View style={styles.reactionBtn}>
                  <Ionicons name="chatbubble-outline" size={14} color={theme.text} />
                  <Text style={styles.reactionCount}>{comment.replies}</Text>
                </View>

                <Text style={styles.timeText}>{comment.timeLabel}</Text>
              </View>
            </View>
          ))}
        </View>
      </Animated.ScrollView>

      {/* Docked Write Comment Composer */}
      <View
        style={[
          styles.composerDock,
          { paddingBottom: Math.max(insets.bottom, 12) + 8 },
        ]}>
        <View style={styles.composerPill}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Write comment.."
            placeholderTextColor={theme.textMuted}
            returnKeyType="send"
            onSubmitEditing={handleSend}
            style={styles.composerInput}
          />
          {draft.trim().length > 0 && (
            <HapticPressable
              haptic="light"
              scaleTo={0.92}
              borderRadius={16}
              onPress={handleSend}
              accessibilityRole="button"
              accessibilityLabel="Send comment"
              style={styles.sendBtn}>
              <Ionicons name="arrow-up" size={16} color="#FFFFFF" />
            </HapticPressable>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADGURU_PALETTE.lightCanvas,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 8,
    },
    summaryCard: {
      flexDirection: 'row',
      padding: 14,
      borderRadius: 20,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.8)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.94)',
      gap: 14,
      ...iosShadow(Shadows.card),
    },
    thumb: {
      width: 132,
      height: 146,
      borderRadius: 16,
      backgroundColor: t.surfaceAlt,
    },
    cardBody: {
      flex: 1,
      gap: 9,
      justifyContent: 'center',
    },
    pillsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    cardTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      lineHeight: 22,
      color: t.text,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
    },
    threadHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 17,
      color: t.text,
      marginTop: 22,
      marginBottom: 12,
    },
    threadList: {
      gap: 12,
    },
    commentCard: {
      padding: 14,
      borderRadius: 14,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.94)',
      gap: 10,
      ...iosShadow(Shadows.card),
    },
    authorPill: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      padding: 5,
      paddingEnd: 10,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : 'rgba(255, 255, 255, 0.65)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 7,
    },
    commentAvatar: {
      width: 24,
      height: 24,
      borderRadius: 6,
    },
    authorName: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 13,
      color: t.text,
    },
    verifiedImg: {
      width: 12,
      height: 12,
    },
    commentBody: {
      fontSize: 14,
      lineHeight: 20,
      color: t.textSecondary,
    },
    hairline: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: t.border,
    },
    reactionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    reactionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    reactionCount: {
      fontSize: 13,
      color: t.text,
      fontFamily: SwitzerFonts.medium,
    },
    timeText: {
      marginStart: 'auto',
      fontSize: 12,
      color: t.textMuted,
    },
    composerDock: {
      paddingHorizontal: 16,
      paddingTop: 12,
      backgroundColor: t.surface,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: t.border,
      ...Shadows.floatingBar,
    },
    composerPill: {
      minHeight: 46,
      borderRadius: Radii.pill,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : 'rgba(255, 238, 238, 0.16)',
      paddingStart: 16,
      paddingEnd: 6,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    composerInput: {
      flex: 1,
      fontSize: 14,
      color: t.text,
    },
    sendBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
