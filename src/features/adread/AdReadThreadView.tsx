import React, { memo, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { useAccountState } from '@/store/account';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADREAD_PALETTE,
  AdReadComment,
  AdReadEpisode,
  addReadComment,
  toggleReadCommentLike,
  useAdReadStore,
} from './adReadData';
import { AdReadHeader } from './AdReadHeader';
import {
  ADREAD_COVERS,
  AgeBadge,
  HOST_AVATAR,
  HostOverlayCard,
  VERIFIED_BADGE,
} from './AdReadParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SuisseFonts } from '@/constants/typography';

interface CommentCardProps {
  comment: AdReadComment;
  index: number;
  reduceMotion: boolean;
  onReplyPress: (authorName: string) => void;
}

const ThreadCommentCard = memo<CommentCardProps>(
  ({ comment, index, reduceMotion, onReplyPress }) => {
    const styles = useThemedStyles(createStyles);
    const theme = useAppTheme();
    return (
      <Animated.View
        entering={
          reduceMotion
            ? undefined
            : FadeInDown.delay(Math.min(index * 45, 220)).duration(260)
        }
        style={styles.commentCard}>
        <View style={styles.authorPill}>
          <Image
            source={HOST_AVATAR}
            style={styles.authorAvatar}
            contentFit="cover"
          />
          <Text maxFontSizeMultiplier={1.2} style={styles.authorName}>
            {comment.authorName}
          </Text>
          {comment.isVerified && (
            <Image
              source={VERIFIED_BADGE}
              style={styles.verifiedIcon}
              contentFit="contain"
              accessibilityLabel="Verified Host"
            />
          )}
        </View>

        <Text maxFontSizeMultiplier={1.3} style={styles.commentBody}>
          {comment.text}
        </Text>

        <View style={styles.divider} />

        <View style={styles.actionsRow}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              toggleReadCommentLike(comment.id);
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Like comment, ${comment.likes} likes`}
            style={styles.actionMetric}>
            <Ionicons
              name={comment.likedByMe ? 'heart' : 'heart-outline'}
              size={15}
              color={comment.likedByMe ? BrandColors.primary : theme.text}
            />
            <Text
              maxFontSizeMultiplier={1.2}
              style={[
                styles.metricText,
                comment.likedByMe && { color: BrandColors.primary },
              ]}>
              {comment.likes}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              onReplyPress(comment.authorName);
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Reply to ${comment.authorName}`}
            style={styles.actionMetric}>
            <Ionicons
              name="chatbox-ellipses-outline"
              size={15}
              color={theme.text}
            />
            <Text maxFontSizeMultiplier={1.2} style={styles.metricText}>
              {comment.replies}
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  },
);

interface AdReadThreadViewProps {
  episode: AdReadEpisode;
  onBack: () => void;
  onOpenPlayer: () => void;
  onOpenAddCompany: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
}

/** Figma 338:3109 — AdRead Q&A Thread with Summary Hero Card + Comment Cards + Docked Composer. */
export const AdReadThreadView: React.FC<AdReadThreadViewProps> = ({
  episode,
  onBack,
  onOpenPlayer,
  onOpenAddCompany,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;
  const account = useAccountState();
  const { comments } = useAdReadStore();

  const [draft, setDraft] = useState('');
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const threadComments = useMemo(
    () => comments.filter((c) => c.episodeId === episode.id),
    [comments, episode.id],
  );

  const handleSend = () => {
    const clean = draft.trim();
    if (!clean) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    addReadComment(episode.id, account.name, clean);
    setDraft('');
    appToast.success('Comment posted', 'Added your note to the Q&A thread.');
  };

  const handleReplyFocus = (author: string) => {
    setDraft((prev) =>
      prev.trim().length === 0 ? `@${author} ` : prev,
    );
    inputRef.current?.focus();
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StickyTopBar logo="adread" sticky={sticky} title="adread" onBack={onBack} onOpenMenu={onOpenMenu} />
      <Animated.FlatList ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag"
        data={threadComments}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <AdReadHeader
              showBackChevron
              onBack={onBack}
              onOpenMenu={onOpenMenu}
              onPressBrand={onPressBrand}
              onOpenSearch={onOpenSearch}
              onPressAddCompany={onOpenAddCompany}>
              {/* Episode Summary Card */}
              <HapticPressable
                haptic="light"
                scaleTo={0.985}
                borderRadius={20}
                onPress={onOpenPlayer}
                accessibilityRole="button"
                accessibilityLabel={`Open player for ${episode.title}`}
                style={styles.featuredCard}>
                <View style={styles.coverBox}>
                  <Image
                    source={ADREAD_COVERS[episode.coverVariant]}
                    style={styles.coverImage}
                    contentFit="cover"
                  />
                  <View style={styles.hostBadgePos}>
                    <HostOverlayCard
                      role={episode.hostRole}
                      name={episode.hostName}
                    />
                  </View>
                </View>

                <View style={styles.featuredHeaderRow}>
                  <Text
                    maxFontSizeMultiplier={1.25}
                    style={styles.featuredTitle}
                    numberOfLines={2}>
                    {episode.title}
                  </Text>
                  <AgeBadge label={episode.durationLabel} />
                </View>

                <Text
                  maxFontSizeMultiplier={1.3}
                  style={styles.featuredSummary}
                  numberOfLines={2}>
                  {episode.summary}
                </Text>
              </HapticPressable>
            </AdReadHeader>

            <Text maxFontSizeMultiplier={1.25} style={styles.threadHeading}>
              Q&A Thread
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text maxFontSizeMultiplier={1.3} style={styles.emptyText}>
              No comments yet. Start the conversation below.
            </Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <View style={styles.cardPad}>
            <ThreadCommentCard
              comment={item}
              index={index}
              reduceMotion={reduceMotion}
              onReplyPress={handleReplyFocus}
            />
          </View>
        )}
      />

      {/* Docked Bottom Comment Composer */}
      <View
        style={[
          styles.composerDock,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}>
        <View style={styles.composerPill}>
          <TextInput
            ref={inputRef}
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
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADREAD_PALETTE.lightCanvas,
    },
    listContent: {
      paddingBottom: 20,
    },
    featuredCard: {
      marginTop: 14,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.72)',
      borderRadius: 20,
      padding: 14,
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      gap: 10,
      ...iosShadow(Shadows.card),
    },
    coverBox: {
      height: 150,
      borderRadius: 16,
      overflow: 'hidden',
      position: 'relative',
    },
    coverImage: {
      width: '100%',
      height: '100%',
    },
    hostBadgePos: {
      position: 'absolute',
      start: 10,
      bottom: 10,
    },
    featuredHeaderRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 8,
    },
    featuredTitle: {
      flex: 1,
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 18,
      lineHeight: 24,
      letterSpacing: -0.4,
      color: t.text,
    },
    featuredSummary: {
      fontSize: 14,
      lineHeight: 19,
      color: t.textSecondary,
    },
    threadHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 17,
      color: t.text,
      paddingHorizontal: 16,
      marginTop: 6,
      marginBottom: 12,
    },
    cardPad: {
      paddingHorizontal: 16,
      marginBottom: 12,
    },
    commentCard: {
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderRadius: 14,
      padding: 14,
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      gap: 10,
      ...iosShadow(Shadows.card),
    },
    authorPill: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      height: 34,
      paddingHorizontal: 6,
      paddingEnd: 10,
      borderRadius: 10,
      gap: 8,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : 'rgba(255,255,255,0.75)',
      borderWidth: 1,
      borderColor: t.border,
    },
    authorAvatar: {
      width: 24,
      height: 24,
      borderRadius: 6,
    },
    authorName: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 13,
      color: t.text,
    },
    verifiedIcon: {
      width: 12,
      height: 12,
    },
    commentBody: {
      fontSize: 14,
      lineHeight: 20,
      color: t.text,
    },
    divider: {
      height: 1,
      backgroundColor: t.border,
    },
    actionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 18,
    },
    actionMetric: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    metricText: {
      fontSize: 13,
      color: t.text,
    },
    emptyWrap: {
      paddingHorizontal: 16,
      paddingVertical: 20,
    },
    emptyText: {
      fontSize: 14,
      color: t.textSecondary,
    },
    composerDock: {
      backgroundColor: t.surface,
      paddingTop: 14,
      paddingHorizontal: 16,
      borderTopWidth: 1,
      borderTopColor: t.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 8,
    },
    composerPill: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 46,
      borderRadius: Radii.pill,
      backgroundColor:
        t.scheme === 'dark' ? t.surfaceAlt : 'rgba(255, 238, 238, 0.25)',
      borderWidth: 1,
      borderColor: t.border,
      paddingStart: 16,
      paddingEnd: 6,
      gap: 8,
    },
    composerInput: {
      flex: 1,
      fontSize: 14,
      color: t.text,
      paddingVertical: 0,
    },
    sendBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: ADREAD_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
