import React, { memo, useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { HomeTopBar } from '@/features/home/HomeTopBar';
import { openGlobalSearch } from '@/store/navActions';
import { BrandColors, iosShadow, Radii, Shadows } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { CHAT_PALETTE, ChatConversation, useChatStore } from './chatData';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const CHAT_AVATAR = require('@/assets/images/chat/chat-avatar.png');
const BRAND_EMBLEM = require('@/assets/images/splash-logo-clean.png');

const ChatRowCard = memo<{
  conversation: ChatConversation;
  index: number;
  reduceMotion: boolean;
  onPress: (c: ChatConversation) => void;
}>(({ conversation, index, reduceMotion, onPress }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <Animated.View
      entering={
        reduceMotion
          ? undefined
          : FadeInDown.delay(Math.min(index * 40, 220)).duration(240)
      }>
      <HapticPressable
        haptic="light"
        scaleTo={0.985}
        borderRadius={16}
        onPress={() => onPress(conversation)}
        accessibilityRole="button"
        accessibilityLabel={`Open chat with ${conversation.title}`}
        style={styles.chatRowCard}>
        <Image
          source={
            conversation.customAvatarUri
              ? { uri: conversation.customAvatarUri }
              : CHAT_AVATAR
          }
          style={styles.avatar}
          contentFit="cover"
        />

        <View style={styles.rowCenter}>
          <View style={styles.rowTopLine}>
            <Text
              maxFontSizeMultiplier={1.2}
              style={styles.senderName}
              numberOfLines={2}>
              {conversation.title}
            </Text>
            <View style={styles.timeUnreadGroup}>
              <Text maxFontSizeMultiplier={1.15} style={styles.timeText}>
                {conversation.timeLabel}
              </Text>
              {conversation.unread && <View style={styles.unreadDot} />}
            </View>
          </View>

          <Text
            maxFontSizeMultiplier={1.25}
            style={styles.previewText}
            numberOfLines={1}>
            {conversation.lastMessagePreview}
          </Text>
        </View>
      </HapticPressable>
    </Animated.View>
  );
});

interface ChatInboxViewProps {
  onSelectConversation: (c: ChatConversation) => void;
  onPressNewChat: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenNotifications?: () => void;
  onOpenWallet?: () => void;
}

/** Figma 270:954 — Chats Inbox (Hamburger + Bell, Chats + New Chat CTA, Search bar, Conversation rows). */
export const ChatInboxView: React.FC<ChatInboxViewProps> = ({
  onSelectConversation,
  onPressNewChat,
  onOpenMenu,
  onPressBrand,
  onOpenNotifications,
  onOpenWallet,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;
  const { conversations } = useChatStore();

  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.lastMessagePreview.toLowerCase().includes(q),
    );
  }, [conversations, query]);

  const isDark = theme.scheme === 'dark';
  const headerWashColors: readonly [string, string] = isDark
    ? ['#2D1417', theme.canvas]
    : ['#F5DFDF', '#F9F2F2'];

  return (
    <View style={styles.root}>
      <StickyTopBar sticky={sticky} title="ADSTREET" onOpenMenu={onOpenMenu} />
      <Animated.FlatList ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag"
        data={filtered}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={Platform.OS === 'android'}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        contentContainerStyle={{
          paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE,
        }}
        ListFooterComponent={<PoweredBy />}
        ListHeaderComponent={
          <LinearGradient
            colors={headerWashColors}
            locations={[0, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[styles.headerWash, { paddingTop: Math.max(insets.top, 16) }]}>
            {/* Same header row as Home and Global Search */}
            <View style={styles.topBar}>
              <HomeTopBar
                tone="onLight"
                onOpenMenu={onOpenMenu}
                onOpenSearch={openGlobalSearch}
                onOpenNotifications={onOpenNotifications}
                onOpenWallet={onOpenWallet}
              />
            </View>

            {/* Title + New Chat Red Pill */}
            <View style={styles.titleRow}>
              <Text maxFontSizeMultiplier={1.2} style={styles.pageTitle}>
                Chats
              </Text>

              <HapticPressable
                haptic="light"
                scaleTo={0.96}
                borderRadius={14}
                onPress={onPressNewChat}
                accessibilityRole="button"
                accessibilityLabel="New Chat"
                style={styles.newChatBtn}>
                <Text maxFontSizeMultiplier={1.2} style={styles.newChatText}>
                  New Chat
                </Text>
              </HapticPressable>
            </View>

            {/* Search Pill */}
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={18} color={BrandColors.primary} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search"
                placeholderTextColor={theme.textMuted}
                returnKeyType="search"
                style={styles.searchInput}
              />
              {query.length > 0 && (
                <HapticPressable
                  onPress={() => setQuery('')}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Clear search">
                  <Ionicons name="close-circle" size={18} color={theme.textMuted} />
                </HapticPressable>
              )}
            </View>
          </LinearGradient>
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Ionicons name="chatbubbles-outline" size={28} color={theme.textMuted} />
            <Text maxFontSizeMultiplier={1.2} style={styles.emptyTitle}>
              No matching conversations
            </Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <View style={styles.cardPad}>
            <ChatRowCard
              conversation={item}
              index={index}
              reduceMotion={reduceMotion}
              onPress={onSelectConversation}
            />
          </View>
        )}
      />
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : CHAT_PALETTE.lightCanvas,
    },
    headerWash: {
      paddingHorizontal: 20,
      paddingBottom: 16,
      marginBottom: 12,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
    },
    topBar: {
      marginBottom: 14,
    },
    topLeftGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    topCircleBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: t.scheme === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.75)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.92)',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      ...iosShadow(Shadows.card),
    },
    bellUnreadDot: {
      position: 'absolute',
      top: 5,
      end: 6,
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: CHAT_PALETTE.accentRed,
    },
    hamburgerIcon: {
      width: 14,
      height: 11,
      justifyContent: 'space-between',
    },
    hamburgerBar: {
      height: 1.8,
      borderRadius: 1,
      backgroundColor: t.text,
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
      backgroundColor: t.surface,
      borderRadius: 4,
      paddingStart: 10,
      paddingEnd: 8,
      minHeight: 22,
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: 'rgba(227, 30, 36, 0.25)',
    },
    brandText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.black,
      letterSpacing: 1.4,
    },
    brandTextAd: {
      color: t.text,
    },
    brandTextStreet: {
      color: BrandColors.primary,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
    },
    pageTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 25,
      color: t.text,
    },
    newChatBtn: {
      minHeight: 34,
      paddingHorizontal: 14,
      borderRadius: 14,
      backgroundColor: CHAT_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: CHAT_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 6,
      elevation: 4,
    },
    newChatText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 45,
      borderRadius: Radii.lg,
      paddingHorizontal: 14,
      gap: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      marginBottom: 4,
      ...iosShadow(Shadows.card),
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      color: t.text,
      paddingVertical: 0,
    },
    cardPad: {
      paddingHorizontal: 16,
      marginBottom: 10,
    },
    chatRowCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 10,
      paddingEnd: 14,
      borderRadius: 16,
      gap: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      ...iosShadow(Shadows.card),
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 10,
    },
    rowCenter: {
      flex: 1,
      gap: 4,
    },
    rowTopLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    senderName: {
      flex: 1,
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      color: t.text,
    },
    timeUnreadGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    timeText: {
      fontSize: 12,
      color: t.textMuted,
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: CHAT_PALETTE.accentRed,
    },
    previewText: {
      fontSize: 13,
      color: t.textSecondary,
    },
    emptyCard: {
      marginHorizontal: 16,
      marginTop: 14,
      padding: 24,
      borderRadius: 18,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      gap: 8,
    },
    emptyTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      color: t.text,
    },
  });
