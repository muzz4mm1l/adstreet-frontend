import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Text } from '@/components/ui/AppText';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Radii, Shadows, iosShadow } from '@/constants/theme';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { HomeTopBar } from '@/features/home/HomeTopBar';
import { appToast } from '@/lib/toast';
import {
  markAllNotificationsRead,
  markNotificationRead,
  NotificationCategory,
  NotificationFilter,
  NotificationItem,
  refreshNotificationsFeed,
  useNotifications,
  useUnreadNotificationsCount,
} from '@/store/notifications';
import { AppTheme, withAlpha } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface NotificationsScreenViewProps {
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenWallet?: () => void;
  onNavigateTarget?: (target: NotificationItem['target']) => void;
}

const FILTER_CHIPS: { id: NotificationFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'messages', label: 'Messages' },
  { id: 'ads', label: 'Ads' },
  { id: 'events', label: 'Events' },
  { id: 'wallet', label: 'Wallet' },
];

const CATEGORY_META: Record<
  NotificationCategory,
  { icon: React.ComponentProps<typeof Ionicons>['name']; color: string }
> = {
  ads: { icon: 'briefcase-outline', color: '#0EA5E9' },
  messages: { icon: 'chatbubble-ellipses-outline', color: '#C92F35' },
  events: { icon: 'calendar-outline', color: '#10B981' },
  wallet: { icon: 'wallet-outline', color: '#CFAE2A' },
  creative: { icon: 'wallet-outline', color: '#C92F35' },
};

interface RowProps {
  item: NotificationItem;
  index: number;
  reduceMotion: boolean;
  onPress: (item: NotificationItem) => void;
}

const NotificationCard = memo<RowProps>(({ item, index, reduceMotion, onPress }) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const meta = CATEGORY_META[item.category];
  const shouldAnimate = !reduceMotion && index < 6;

  return (
    <Animated.View
      entering={shouldAnimate ? FadeInDown.delay(index * 40).duration(240) : undefined}>
      <HapticPressable
        haptic="light"
        scaleTo={0.985}
        borderRadius={12}
        onPress={() => onPress(item)}
        accessibilityRole="button"
        accessibilityLabel={`${item.leadBold ?? ''}${item.body}${item.highlightMid ?? ''}${item.tail ?? ''}`}
        style={[
          styles.card,
          !item.read && styles.cardUnread,
        ]}>
        <View style={styles.cardRow}>
          <View
            style={[
              styles.iconBox,
              { backgroundColor: theme.scheme === 'dark' ? theme.surfaceAlt : 'rgba(255,255,255,0.85)' },
            ]}>
            <Ionicons name={meta.icon} size={18} color={BrandColors.primary} />
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.cardText} numberOfLines={3}>
              {item.leadBold ? <Text style={styles.cardTextBold}>{item.leadBold}</Text> : null}
              {item.body}
              {item.highlightMid ? (
                <Text style={styles.cardTextBold}>{item.highlightMid}</Text>
              ) : null}
              {item.tail ?? ''}
            </Text>

            <View style={styles.cardFooter}>
              <View style={[styles.tagPill, { backgroundColor: withAlpha(meta.color, 0.12) }]}>
                <Text
                  maxFontSizeMultiplier={1.25}
                  style={[styles.tagText, { color: meta.color }]}
                  numberOfLines={1}>
                  {item.tagLabel}
                </Text>
              </View>

              <View style={styles.metaRight}>
                <Text maxFontSizeMultiplier={1.25} style={styles.timeText} numberOfLines={2}>
                  {item.timeLabel}
                </Text>
                {!item.read && <View style={styles.unreadDot} />}
              </View>
            </View>
          </View>
        </View>
      </HapticPressable>
    </Animated.View>
  );
});

export const NotificationsScreenView: React.FC<NotificationsScreenViewProps> = ({
  onOpenMenu,
  onOpenSearch,
  onOpenWallet,
  onNavigateTarget,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;
  const items = useNotifications();
  const unreadCount = useUnreadNotificationsCount();

  const [filter, setFilter] = useState<NotificationFilter>('all');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    if (filter === 'all') return items;
    if (filter === 'wallet') {
      return items.filter((n) => n.category === 'wallet' || n.category === 'creative');
    }
    return items.filter((n) => n.category === filter);
  }, [items, filter]);

  const handleMarkAllRead = () => {
    if (unreadCount === 0) return;
    markAllNotificationsRead();
    appToast.success('All caught up', 'Every notification has been marked as read.');
  };

  const handlePressItem = useCallback(
    (item: NotificationItem) => {
      markNotificationRead(item.id);
      if (item.target) {
        onNavigateTarget?.(item.target);
      }
    },
    [onNavigateTarget],
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    refreshNotificationsFeed();
    setTimeout(() => setRefreshing(false), 450);
  }, []);

  const sticky = useStickyBar(160);

  const bgGradient: readonly [string, string] =
    theme.scheme === 'dark' ? theme.topWash : ['#F9F2F2', '#FAFAFA'];

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={bgGradient}
        locations={[0, 0.45]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.headerWrap, { paddingTop: Math.max(insets.top, 16) }]}>
        <HomeTopBar
          tone="onLight"
          onOpenMenu={onOpenMenu}
          onOpenSearch={onOpenSearch}
          onOpenWallet={onOpenWallet}
        />

        <View style={styles.titleRow}>
          <Text
            maxFontSizeMultiplier={1.3}
            accessibilityRole="header"
            style={styles.pageTitle}
            numberOfLines={2}>
            Notifications
          </Text>

          <HapticPressable
            haptic="light"
            scaleTo={0.96}
            borderRadius={14}
            disabled={unreadCount === 0}
            onPress={handleMarkAllRead}
            accessibilityRole="button"
            accessibilityLabel="Mark all as Read"
            style={[
              styles.markReadBtn,
              unreadCount === 0 && styles.markReadBtnDisabled,
            ]}>
            <Text
              maxFontSizeMultiplier={1.25}
              style={[
                styles.markReadText,
                unreadCount === 0 && styles.markReadTextDisabled,
              ]}
              numberOfLines={1}>
              {unreadCount === 0 ? 'All Read' : 'Mark all as Read'}
            </Text>
          </HapticPressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}>
          {FILTER_CHIPS.map((chip) => {
            const active = filter === chip.id;
            return (
              <HapticPressable
                key={chip.id}
                haptic="selection"
                scaleTo={0.95}
                borderRadius={Radii.pill}
                onPress={() => setFilter(chip.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.chip, active ? styles.chipActive : styles.chipIdle]}>
                <Text
                  maxFontSizeMultiplier={1.25}
                  style={[styles.chipLabel, active ? styles.chipLabelActive : styles.chipLabelIdle]}
                  numberOfLines={1}>
                  {chip.label}
                </Text>
              </HapticPressable>
            );
          })}
        </ScrollView>
      </View>

      <Animated.FlatList keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        ref={sticky.scrollRef}
        onScroll={sticky.onScroll}
        scrollEventThrottle={16}
        data={filtered}
        keyExtractor={(item) => item.id}
        removeClippedSubviews={Platform.OS === 'android'}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        renderItem={({ item, index }) => (
          <NotificationCard
            item={item}
            index={index}
            reduceMotion={reduceMotion}
            onPress={handlePressItem}
          />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
        ]}
        ListFooterComponent={<PoweredBy />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={BrandColors.primary}
            colors={[BrandColors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconWrap}>
              <Ionicons name="notifications-off-outline" size={28} color={BrandColors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptySub}>
              Updates about messages, ads, events, and AdCoin activity will appear here.
            </Text>
          </View>
        }
      />
      <StickyTopBar sticky={sticky} title="Notifications" logo="adstreet" onOpenMenu={onOpenMenu} />
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.canvas,
    },
    headerWrap: {
      paddingHorizontal: 20,
      paddingBottom: 10,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 12,
      marginBottom: 14,
      gap: 12,
    },
    pageTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 26,
      lineHeight: 32,
      letterSpacing: -0.6,
      color: t.text,
      flexShrink: 1,
    },
    markReadBtn: {
      minHeight: 34,
      paddingHorizontal: 14,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: BrandColors.primary,
      backgroundColor: t.scheme === 'dark' ? t.surface : '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.card,
    },
    markReadBtnDisabled: {
      borderColor: t.border,
      opacity: 0.6,
    },
    markReadText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    markReadTextDisabled: {
      color: t.textMuted,
    },
    chipsScroll: {
      gap: 6,
      paddingEnd: 16,
      paddingVertical: 2,
    },
    chip: {
      height: 34,
      paddingHorizontal: 14,
      borderRadius: Radii.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    chipActive: {
      backgroundColor: BrandColors.primary,
      ...Shadows.buttonGlow,
    },
    chipIdle: {
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.72)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.9)',
      ...iosShadow(Shadows.card),
    },
    chipLabel: {
      fontSize: 14,
      lineHeight: 18,
    },
    chipLabelActive: {
      color: '#FFFFFF',
      fontFamily: SwitzerFonts.semibold,
    },
    chipLabelIdle: {
      color: t.text,
      fontFamily: SwitzerFonts.regular,
    },
    listContent: {
      paddingHorizontal: 16,
      paddingTop: 6,
    },
    separator: {
      height: 10,
    },
    card: {
      borderRadius: 12,
      padding: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.92)',
      ...iosShadow(Shadows.card),
    },
    cardUnread: {
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.94)',
    },
    cardRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    iconBox: {
      width: 40,
      height: 40,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.9)',
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.card,
    },
    cardContent: {
      flex: 1,
      gap: 8,
      paddingTop: 2,
    },
    cardText: {
      fontSize: 14,
      lineHeight: 19,
      color: t.text,
    },
    cardTextBold: {
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    cardFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    tagPill: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 14,
    },
    tagText: {
      fontSize: 11,
      fontFamily: SwitzerFonts.semibold,
    },
    metaRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    timeText: {
      fontSize: 12,
      color: t.textSecondary,
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: BrandColors.primary,
    },
    emptyWrap: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 64,
      paddingHorizontal: 28,
      gap: 10,
    },
    emptyIconWrap: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: t.primaryTint,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 4,
    },
    emptyTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 19,
      color: t.text,
    },
    emptySub: {
      fontSize: 14,
      lineHeight: 20,
      color: t.textMuted,
      textAlign: 'center',
    },
  });
