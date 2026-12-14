import React, { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, iosShadow, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { useAccountState } from '@/store/account';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  CHAT_PALETTE,
  ChatConversation,
  ChatReplyRef,
  appendIncomingChatReply,
  markConversationRead,
  sendChatMessage,
} from './chatData';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const CHAT_AVATAR = require('@/assets/images/chat/chat-avatar.png');
const BRAND_EMBLEM = require('@/assets/images/splash-logo-clean.png');

interface ChatThreadViewProps {
  conversation: ChatConversation;
  onBack: () => void;
  onPressBrand: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 273:1383 — Deep Crimson Chat Header + Quoted & Grouped Bubbles + Typing Indicator + Docked Composer. */
export const ChatThreadView: React.FC<ChatThreadViewProps> = ({
  conversation,
  onBack,
  onPressBrand,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;
  const account = useAccountState();
  const isDark = theme.scheme === 'dark';

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const restRootHRef = useRef(0);
  const rootHRef = useRef(0);
  const kbHeightRef = useRef(0);
  const [androidKbLift, setAndroidKbLift] = useState(0);
  const [draft, setDraft] = useState('');
  const [replyingTo, setReplyingTo] = useState<ChatReplyRef | null>(null);
  const [isTyping, setIsTyping] = useState(conversation.id === 'ch-zain');

  const baseComposerPad = Math.max(insets.bottom, 14);

  const syncAndroidKeyboardLift = (kbHeight: number) => {
    kbHeightRef.current = kbHeight;
    if (Platform.OS !== 'android' || kbHeight <= 0) {
      setAndroidKbLift(0);
      return;
    }
    const osShrunk =
      restRootHRef.current > 0 && rootHRef.current > 0
        ? Math.max(0, restRootHRef.current - rootHRef.current)
        : 0;
    const uncovered = Math.max(0, kbHeight - osShrunk);
    // Only add padding for the portion of the keyboard the OS did not already resize around.
    setAndroidKbLift(uncovered > 24 ? Math.max(0, uncovered + 10 - baseComposerPad) : 0);
  };

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      syncAndroidKeyboardLift(e.endCoordinates.height);
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 60);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      syncAndroidKeyboardLift(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [baseComposerPad]);

  useEffect(() => {
    markConversationRead(conversation.id);
  }, [conversation.id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 60);
    return () => clearTimeout(timer);
  }, [conversation.messages.length, isTyping]);

  const handleSend = () => {
    const clean = draft.trim();
    if (!clean) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    sendChatMessage(
      conversation.id,
      account.name || 'Imran Sidat',
      clean,
      replyingTo ?? undefined,
    );
    setDraft('');
    setReplyingTo(null);
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      appendIncomingChatReply(
        conversation.id,
        'Got it! Let me align the copy and share the updated draft shortly.',
      );
    }, 1500);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      onLayout={(e) => {
        const nextH = e.nativeEvent.layout.height;
        rootHRef.current = nextH;
        if (kbHeightRef.current <= 0) {
          restRootHRef.current = nextH;
        } else {
          syncAndroidKeyboardLift(kbHeightRef.current);
        }
      }}>
      <StickyTopBar sticky={sticky} title="ADSTREET" onBack={onBack} onScrollToTop={() => scrollRef.current?.scrollTo({ y: 0, animated: true })} />
      {/* Deep Crimson Luxury Header */}
      <LinearGradient
        colors={BrandColors.crimsonGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.crimsonHeader,
          { paddingTop: Math.max(insets.top, 12) + 4 },
        ]}>
        {/* TopNav Row */}
        <View style={styles.topBar}>
          <View style={styles.topLeftGroup}>
            <HapticPressable
              haptic="light"
              scaleTo={0.93}
              borderRadius={18}
              onPress={onBack}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Back to chats"
              style={styles.glassCircleBtn}>
              <Ionicons name="chevron-back" size={18} color="#FFFFFF" />
            </HapticPressable>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onPressBrand}
              accessibilityRole="button"
              accessibilityLabel="AdStreet Home"
              style={styles.brandBadge}>
              <View style={styles.brandPill}>
                <Text maxFontSizeMultiplier={1.2} style={styles.brandText}>
                  <Text style={styles.brandTextAd}>AD</Text>
                  <Text style={styles.brandTextStreet}>STREET</Text>
                </Text>
              </View>
              <Image
                source={BRAND_EMBLEM}
                style={styles.brandEmblem}
                contentFit="contain"
              />
            </TouchableOpacity>
          </View>

          <HapticPressable
            haptic="light"
            scaleTo={0.93}
            borderRadius={18}
            onPress={onOpenNotifications}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            style={styles.glassCircleBtn}>
            <Ionicons name="notifications-outline" size={18} color="#FFFFFF" />
            <View style={styles.whiteBellDot} />
          </HapticPressable>
        </View>

        {/* Contact Info + Video / Call / More Actions */}
        <View style={styles.contactRow}>
          <View style={styles.contactLeft}>
            <Image
              source={
                conversation.customAvatarUri
                  ? { uri: conversation.customAvatarUri }
                  : CHAT_AVATAR
              }
              style={styles.contactAvatar}
              contentFit="cover"
            />
            <View style={styles.contactTextCol}>
              <Text
                maxFontSizeMultiplier={1.2}
                style={styles.contactName}
                numberOfLines={1}>
                {conversation.title}
              </Text>
              <View style={styles.activeStatusRow}>
                <View
                  style={[
                    styles.statusDot,
                    !conversation.activeNow && { backgroundColor: '#D1D5DB' },
                  ]}
                />
                <Text maxFontSizeMultiplier={1.15} style={styles.activeStatusText}>
                  {conversation.isGroup
                    ? `${conversation.members.length} members`
                    : conversation.activeNow
                      ? 'Active now'
                      : `Last seen ${conversation.timeLabel}`}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.callActions}>
            <HapticPressable
              haptic="light"
              scaleTo={0.92}
              borderRadius={18}
              onPress={() =>
                appToast.info('Video call', `Starting video session with ${conversation.title}.`)
              }
              accessibilityRole="button"
              accessibilityLabel="Video call"
              style={styles.glassCircleBtn}>
              <Ionicons name="videocam-outline" size={18} color="#FFFFFF" />
            </HapticPressable>

            <HapticPressable
              haptic="light"
              scaleTo={0.92}
              borderRadius={18}
              onPress={() =>
                appToast.info('Voice call', `Calling ${conversation.title}...`)
              }
              accessibilityRole="button"
              accessibilityLabel="Voice call"
              style={styles.glassCircleBtn}>
              <Ionicons name="call-outline" size={17} color="#FFFFFF" />
            </HapticPressable>

            <HapticPressable
              haptic="light"
              scaleTo={0.92}
              borderRadius={18}
              onPress={() =>
                appToast.info('Long press a message', 'Tap and hold any message bubble to quote-reply.')
              }
              accessibilityRole="button"
              accessibilityLabel="Chat options"
              style={styles.glassCircleBtn}>
              <Ionicons name="ellipsis-vertical" size={17} color="#FFFFFF" />
            </HapticPressable>
          </View>
        </View>
      </LinearGradient>

      {/* Scrollable Message Thread */}
      <Animated.ScrollView keyboardDismissMode="on-drag"
        ref={scrollRef}
        onScroll={sticky.onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.messagesScroll}>
        <View style={styles.datePill}>
          <Text maxFontSizeMultiplier={1.15} style={styles.datePillText}>
            Today
          </Text>
        </View>

        {conversation.messages.map((msg) => {
          const isMe = msg.sender === 'me';
          return (
            <TouchableOpacity
              key={msg.id}
              activeOpacity={0.88}
              onLongPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setReplyingTo({
                  senderName: msg.senderName,
                  snippet: msg.text.slice(0, 72),
                });
                inputRef.current?.focus();
              }}
              style={[styles.bubbleRow, isMe ? styles.rowRight : styles.rowLeft]}>
              <View
                style={[
                  styles.bubble,
                  isMe ? styles.bubbleOutgoing : styles.bubbleIncoming,
                ]}>
                {msg.replyTo && (
                  <View
                    style={[
                      styles.quoteBox,
                      isMe
                        ? { backgroundColor: 'rgba(255,255,255,0.16)' }
                        : {
                            backgroundColor: isDark
                              ? CHAT_PALETTE.incomingQuoteDark
                              : CHAT_PALETTE.incomingQuoteLight,
                          },
                    ]}>
                    <Text
                      maxFontSizeMultiplier={1.15}
                      style={[
                        styles.quoteSender,
                        isMe && { color: '#FFFFFF' },
                      ]}>
                      {msg.replyTo.senderName}
                    </Text>
                    <Text
                      maxFontSizeMultiplier={1.15}
                      style={[
                        styles.quoteSnippet,
                        isMe && { color: 'rgba(255,255,255,0.88)' },
                      ]}
                      numberOfLines={2}>
                      {msg.replyTo.snippet}
                    </Text>
                  </View>
                )}

                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[
                    styles.bubbleText,
                    isMe ? styles.textOutgoing : styles.textIncoming,
                  ]}>
                  {msg.text}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}

        {isTyping && (
          <Animated.View
            entering={reduceMotion ? undefined : FadeInDown.duration(180)}
            style={[styles.bubbleRow, styles.rowLeft]}>
            <View style={styles.typingPill}>
              <Text maxFontSizeMultiplier={1.15} style={styles.typingText}>
                Typing...
              </Text>
            </View>
          </Animated.View>
        )}
      </Animated.ScrollView>

      {/* Quote Reply Banner */}
      {replyingTo && (
        <View style={styles.replyBanner}>
          <View style={styles.replyBarAccent} />
          <View style={styles.replyBannerCol}>
            <Text maxFontSizeMultiplier={1.15} style={styles.replyBannerName}>
              Replying to {replyingTo.senderName}
            </Text>
            <Text
              maxFontSizeMultiplier={1.15}
              style={styles.replyBannerSnippet}
              numberOfLines={1}>
              {replyingTo.snippet}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setReplyingTo(null)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Cancel reply">
            <Ionicons name="close" size={18} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>
      )}

      {/* Docked Bottom Composer */}
      <View
        style={[
          styles.composerBar,
          { paddingBottom: baseComposerPad + androidKbLift },
        ]}>
        <HapticPressable
          haptic="light"
          scaleTo={0.92}
          borderRadius={20}
          onPress={() =>
            appToast.info('Attach media', 'Share briefs, rate cards, or media decks here.')
          }
          accessibilityRole="button"
          accessibilityLabel="Add attachment"
          style={styles.iconCircle}>
          <Ionicons name="add" size={20} color={theme.text} />
        </HapticPressable>

        <View style={styles.inputPill}>
          <TextInput
            ref={inputRef}
            value={draft}
            onChangeText={setDraft}
            placeholder="Message"
            placeholderTextColor={theme.textMuted}
            returnKeyType="send"
            onSubmitEditing={handleSend}
            style={styles.messageInput}
          />
        </View>

        {draft.trim().length > 0 ? (
          <HapticPressable
            haptic="light"
            scaleTo={0.92}
            borderRadius={20}
            onPress={handleSend}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            style={styles.sendCircleBtn}>
            <Ionicons name="arrow-up" size={19} color="#FFFFFF" />
          </HapticPressable>
        ) : (
          <HapticPressable
            haptic="light"
            scaleTo={0.92}
            borderRadius={20}
            onPress={() =>
              appToast.info('Voice note ready', 'Hold to record an audio reply.')
            }
            accessibilityRole="button"
            accessibilityLabel="Record voice message"
            style={styles.iconCircle}>
            <Ionicons name="mic-outline" size={19} color={theme.text} />
          </HapticPressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : CHAT_PALETTE.lightCanvas,
    },
    crimsonHeader: {
      paddingHorizontal: 16,
      paddingBottom: 16,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
      gap: 14,
      shadowColor: '#8B0000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.2,
      shadowRadius: 12,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    topLeftGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    glassCircleBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: 'rgba(255, 255, 255, 0.16)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.25)',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    whiteBellDot: {
      position: 'absolute',
      top: 5,
      end: 6,
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: '#FFFFFF',
    },
    brandBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 28,
      paddingStart: 20,
    },
    brandEmblem: {
      position: 'absolute',
      start: 0,
      width: 24,
      height: 24,
      zIndex: 2,
    },
    brandPill: {
      backgroundColor: '#FFFFFF',
      borderRadius: 4,
      paddingStart: 10,
      paddingEnd: 8,
      height: 22,
      justifyContent: 'center',
    },
    brandText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.black,
      letterSpacing: 1.4,
    },
    brandTextAd: {
      color: '#111827',
    },
    brandTextStreet: {
      color: BrandColors.primary,
    },
    contactRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    contactLeft: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    contactAvatar: {
      width: 44,
      height: 44,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.4)',
    },
    contactTextCol: {
      flex: 1,
      gap: 2,
    },
    contactName: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 18,
      color: '#FFFFFF',
    },
    activeStatusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    statusDot: {
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: CHAT_PALETTE.onlineGreen,
    },
    activeStatusText: {
      fontSize: 12,
      color: 'rgba(255,255,255,0.9)',
      fontFamily: SwitzerFonts.medium,
    },
    callActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    messagesScroll: {
      paddingHorizontal: 16,
      paddingTop: 14,
      paddingBottom: 20,
      gap: 10,
    },
    datePill: {
      alignSelf: 'center',
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.85)',
      borderWidth: 1,
      borderColor: t.border,
      marginBottom: 4,
      ...iosShadow(Shadows.card),
    },
    datePillText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.medium,
      color: t.text,
    },
    bubbleRow: {
      flexDirection: 'row',
      width: '100%',
    },
    rowRight: {
      justifyContent: 'flex-end',
    },
    rowLeft: {
      justifyContent: 'flex-start',
    },
    bubble: {
      maxWidth: '78%',
      paddingHorizontal: 13,
      paddingVertical: 11,
      gap: 8,
    },
    bubbleOutgoing: {
      backgroundColor: CHAT_PALETTE.accentRed,
      borderTopLeftRadius: 12,
      borderTopRightRadius: 12,
      borderBottomLeftRadius: 12,
      borderBottomRightRadius: 3,
    },
    bubbleIncoming: {
      backgroundColor:
        t.scheme === 'dark'
          ? CHAT_PALETTE.incomingBubbleDark
          : CHAT_PALETTE.incomingBubbleLight,
      borderTopLeftRadius: 3,
      borderTopRightRadius: 12,
      borderBottomLeftRadius: 12,
      borderBottomRightRadius: 12,
    },
    quoteBox: {
      borderStartWidth: 2.5,
      borderStartColor: CHAT_PALETTE.accentRed,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 6,
      gap: 2,
    },
    quoteSender: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 13,
      color: t.text,
    },
    quoteSnippet: {
      fontSize: 12,
      color: t.textSecondary,
    },
    bubbleText: {
      fontSize: 14,
      lineHeight: 19,
    },
    textOutgoing: {
      color: '#FFFFFF',
    },
    textIncoming: {
      color: t.text,
    },
    typingPill: {
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderRadius: 12,
      backgroundColor:
        t.scheme === 'dark'
          ? CHAT_PALETTE.incomingBubbleDark
          : CHAT_PALETTE.incomingBubbleLight,
    },
    typingText: {
      fontSize: 13,
      color: t.textSecondary,
    },
    replyBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 16,
      paddingVertical: 8,
      backgroundColor: t.surface,
      borderTopWidth: 1,
      borderTopColor: t.border,
    },
    replyBarAccent: {
      width: 3,
      height: 28,
      borderRadius: 2,
      backgroundColor: CHAT_PALETTE.accentRed,
    },
    replyBannerCol: {
      flex: 1,
      gap: 1,
    },
    replyBannerName: {
      fontSize: 12,
      fontFamily: SwitzerFonts.bold,
      color: BrandColors.primary,
    },
    replyBannerSnippet: {
      fontSize: 13,
      color: t.textSecondary,
    },
    composerBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingTop: 10,
      gap: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.92)',
      borderTopWidth: 1,
      borderTopColor: t.border,
    },
    iconCircle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : '#FFFFFF',
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
      ...iosShadow(Shadows.card),
    },
    sendCircleBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: CHAT_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
    },
    inputPill: {
      flex: 1,
      height: 44,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : '#FFFFFF',
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 16,
      justifyContent: 'center',
    },
    messageInput: {
      fontSize: 14,
      color: t.text,
      paddingVertical: 0,
    },
  });
