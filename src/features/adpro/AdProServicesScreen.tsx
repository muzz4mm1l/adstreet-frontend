import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeInRight,
  useAnimatedScrollHandler,
  useReducedMotion,
} from 'react-native-reanimated';
import { Text, TextInput } from '@/components/ui/AppText';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { ModuleBannerHeader } from '@/components/ui/ModuleBannerHeader';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import {
  SwipeBackContainer,
  SwipeBackHandle,
} from '@/components/navigation/SwipeBackContainer';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { ADPRO_CATEGORIES, AdProCategory } from '@/constants/adproCategories';
import { BrandColors, Radii, Shadows } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { AppTheme, withAlpha } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';

export interface AdProServicesScreenProps {
  onBack: (source?: 'hardware' | 'button' | 'gesture', slid?: boolean) => void;
  onApply: (category?: AdProCategory) => void;
  onOpenNotifications?: () => void;
  onOpenSearch?: () => void;
  renderPreviousScreen?: () => React.ReactNode;
  backEnabled?: boolean;
}

interface AdProGroup {
  id: string;
  title: string;
  /** Group identity colour: card gradient tint, header dot. */
  color: string;
  /** Light-mode gradient (start → end). */
  gradient: readonly [string, string];
  ids: string[];
}

const ADPRO_GROUPS: AdProGroup[] = [
  {
    id: 'brand',
    title: 'Brand & Strategy',
    color: '#E31E24',
    gradient: ['#FFE4E6', '#FFF7F7'],
    ids: ['brand-development', 'logo-stationery-development', 'campaign-development', 'advertising-and-marketing', 'media-agency-services', 'pitch-agency-selection'],
  },
  {
    id: 'digital',
    title: 'Digital & Technology',
    color: '#2563EB',
    gradient: ['#DBEAFE', '#F5F9FF'],
    ids: ['social-media-management', 'digital-agency-services', 'app-and-website-development', 'technology-interactive-media', 'ecommerce-assistance'],
  },
  {
    id: 'content',
    title: 'Writing & Content',
    color: '#7C3AED',
    gradient: ['#EDE9FE', '#FAF8FF'],
    ids: ['copywriting-and-content', 'copy-content-other-languages', 'writing-story-telling', 'content-creator'],
  },
  {
    id: 'production',
    title: 'Production & Media',
    color: '#0D9488',
    gradient: ['#CCFBF1', '#F4FFFD'],
    ids: ['content-productions', 'line-production', 'documentaries', 'music-sound-production', 'photography'],
  },
  {
    id: 'creative',
    title: 'Creative & Arts',
    color: '#EA580C',
    gradient: ['#FFEDD5', '#FFFAF4'],
    ids: ['digital-artist', 'visual-arts', 'craftsmanship', 'fashion-textile-production', 'education-in-arts'],
  },
  {
    id: 'events',
    title: 'Events, Talent & Outdoor',
    color: '#D97706',
    gradient: ['#FEF3C7', '#FFFCF2'],
    ids: ['event-and-activation', 'entertainment-performance', 'talent', 'talent-management', 'outdoor-advertising'],
  },
];

type AdProRow =
  | { type: 'header'; key: string; group: AdProGroup; count: number }
  | { type: 'card'; key: string; group: AdProGroup; item: AdProCategory };

const CategoryCard = React.memo<{
  item: AdProCategory;
  group: AdProGroup;
  onPressApply: (category: AdProCategory) => void;
}>(({ item, group, onPressApply }) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();

  return (
    <HapticPressable
      haptic="light"
      scaleTo={0.985}
      borderRadius={18}
      onPress={() => onPressApply(item)}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}. ${item.description}. Apply Now`}
      style={styles.card}>
      <LinearGradient
        colors={
          theme.scheme === 'dark'
            ? [withAlpha(group.color, 0.22), theme.surface]
            : [group.gradient[0], group.gradient[1]]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.cardTopRow}>
        <View
          style={[
            styles.iconBadge,
            { backgroundColor: withAlpha(item.accentColor, theme.scheme === 'dark' ? 0.2 : 0.1) },
          ]}>
          <Ionicons name={item.icon} size={20} color={item.accentColor} />
        </View>

        <View style={styles.cardTitleCol}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.serviceCountText}>
            {item.services.length} specialized services
          </Text>
        </View>

        <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
      </View>

      <Text style={styles.cardDescription} numberOfLines={2}>
        {item.description}
      </Text>
    </HapticPressable>
  );
});
CategoryCard.displayName = 'AdProCategoryCard';

export const AdProServicesScreen: React.FC<AdProServicesScreenProps> = ({
  onBack,
  onApply,
  onOpenNotifications,
  onOpenSearch,
  renderPreviousScreen,
  backEnabled = true,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const swipeBackRef = useRef<SwipeBackHandle>(null);
  const listRef = useRef<FlatList<AdProRow>>(null);
  const sticky = useStickyBar(200);
  const stickyScrollY = sticky.scrollY;
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      stickyScrollY.value = e.contentOffset.y;
    },
  });

  const [rawQuery, setRawQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(rawQuery.trim().toLowerCase());
    }, 250);
    return () => clearTimeout(timer);
  }, [rawQuery]);

  const filteredCategories = useMemo(() => {
    if (!debouncedQuery) return ADPRO_CATEGORIES;
    return ADPRO_CATEGORIES.filter(
      (cat) =>
        cat.title.toLowerCase().includes(debouncedQuery) ||
        cat.description.toLowerCase().includes(debouncedQuery) ||
        cat.services.some((s) => s.toLowerCase().includes(debouncedQuery)),
    );
  }, [debouncedQuery]);

  const rows = useMemo<AdProRow[]>(() => {
    const out: AdProRow[] = [];
    for (const group of ADPRO_GROUPS) {
      const items = group.ids
        .map((id) => filteredCategories.find((c) => c.id === id))
        .filter((c): c is AdProCategory => !!c);
      if (items.length === 0) continue;
      out.push({ type: 'header', key: `h-${group.id}`, group, count: items.length });
      for (const item of items) out.push({ type: 'card', key: item.id, group, item });
    }
    return out;
  }, [filteredCategories]);

  const handleApplyCategory = useCallback(
    (category: AdProCategory) => {
      onApply(category);
    },
    [onApply],
  );

  const renderItem = useCallback(
    ({ item }: { item: AdProRow }) =>
      item.type === 'header' ? (
        <View style={styles.groupHeader}>
          <View style={[styles.groupDot, { backgroundColor: item.group.color }]} />
          <Text style={styles.groupTitle}>{item.group.title}</Text>
          <Text style={styles.groupCount}>{item.count}</Text>
        </View>
      ) : (
        <View style={styles.cardPad}>
          <CategoryCard item={item.item} group={item.group} onPressApply={handleApplyCategory} />
        </View>
      ),
    [handleApplyCategory, styles.cardPad, styles.groupHeader, styles.groupDot, styles.groupTitle, styles.groupCount],
  );

  const keyExtractor = useCallback((item: AdProRow) => item.key, []);

  const listHeader = useMemo(
    () => (
      <View>
        <ModuleBannerHeader
          art={require('@/assets/images/categories/adpro-banner.jpg')}
          bg="#141414"
          artTop="100%"
          accessibilityLabel="AdPro Services"
          onBack={() => swipeBackRef.current?.goBack()}
          onOpenNotifications={onOpenNotifications}>
          {/* Search Bar */}
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={17} color={BrandColors.primary} />
            <TextInput
              value={rawQuery}
              onChangeText={setRawQuery}
              placeholder="Search"
              placeholderTextColor={theme.textMuted}
              style={styles.searchInput}
              autoCorrect={false}
              returnKeyType="search"
            />
            {rawQuery.length > 0 ? (
              <HapticPressable
                onPress={() => setRawQuery('')}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Clear search">
                <Ionicons name="close-circle" size={18} color={theme.textMuted} />
              </HapticPressable>
            ) : null}
          </View>
        </ModuleBannerHeader>

        {/* Directory Section Header */}
        <View style={styles.countRow}>
          <Text style={styles.sectionTitle}>Service Categories</Text>
        </View>
      </View>
    ),
    [styles, onApply, onOpenNotifications, rawQuery, theme.textMuted, filteredCategories.length],
  );

  return (
    <SwipeBackContainer
      ref={swipeBackRef}
      onBack={onBack}
      enabled={backEnabled}
      backgroundColor={theme.canvas}
      renderPrevious={renderPreviousScreen}
      previousMounted>
      <Animated.View
        entering={reduceMotion ? undefined : FadeInRight.duration(240)}
        style={[styles.root, { backgroundColor: theme.canvas }]}>
        <ScreenStatusBar style="light" />

        {/* 60fps Memoized 30-Category Directory */}
        <Animated.FlatList
          ref={listRef as React.RefObject<Animated.FlatList<AdProRow>>}
          data={rows}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          ListHeaderComponent={listHeader}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          removeClippedSubviews
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={5}
          ListFooterComponent={<PoweredBy />}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
          ]}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="search-outline" size={26} color={BrandColors.primary} />
              </View>
              <Text style={styles.emptyTitle}>No matching categories</Text>
              <Text style={styles.emptySubtitle}>
                Try searching for branding, video, events, digital, or copywriting.
              </Text>
              <HapticPressable
                haptic="selection"
                borderRadius={999}
                onPress={() => setRawQuery('')}
                style={styles.clearBtn}>
                <Text style={styles.clearBtnText}>Reset Search</Text>
              </HapticPressable>
            </View>
          }
        />

        <StickyTopBar
          logo="adpro"
          sticky={sticky}
          title="AdPro Services"
          onBack={() => swipeBackRef.current?.goBack()}
          onScrollToTop={() => listRef.current?.scrollToOffset({ offset: 0, animated: true })}
          minimal
          onOpenNotifications={onOpenNotifications}
        />
      </Animated.View>
    </SwipeBackContainer>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
    },
    topWash: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
    },
    topBarWrap: {
      paddingHorizontal: 16,
      paddingBottom: 4,
    },
    listContent: {
      gap: 12,
    },
    groupHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 20,
      marginTop: 14,
    },
    groupDot: { width: 8, height: 8, borderRadius: 4 },
    groupTitle: {
      flex: 1,
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      letterSpacing: -0.3,
      color: t.text,
      includeFontPadding: false,
    },
    groupCount: {
      fontFamily: SwitzerFonts.medium,
      fontSize: 12,
      color: t.textMuted,
      includeFontPadding: false,
    },
    cardPad: {
      paddingHorizontal: 16,
    },
    searchBox: {
      marginTop: 0,
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 46,
      borderRadius: Radii.pill,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 16,
      gap: 10,
      ...Shadows.card,
    },
    searchInput: {
      flex: 1,
      fontFamily: SwitzerFonts.regular,
      fontSize: 14,
      color: t.text,
      paddingVertical: 0,
      includeFontPadding: false,
    },
    countRow: {
      marginTop: 18,
      marginBottom: 2,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 18,
      lineHeight: 24,
      letterSpacing: -0.5,
      color: t.text,
      includeFontPadding: false,
    },
    countBadge: {
      fontFamily: SwitzerFonts.medium,
      fontSize: 12.5,
      color: t.textMuted,
      fontVariant: ['tabular-nums'],
      includeFontPadding: false,
    },
    card: {
      backgroundColor: t.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: t.border,
      padding: 15,
      gap: 10,
      overflow: 'hidden',
      ...Shadows.card,
    },
    cardTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
    },
    iconBadge: {
      width: 42,
      height: 42,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    cardTitleCol: {
      flex: 1,
      gap: 2,
    },
    cardTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      lineHeight: 21,
      letterSpacing: -0.4,
      color: t.text,
      includeFontPadding: false,
    },
    serviceCountText: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 11.5,
      color: t.textMuted,
      includeFontPadding: false,
    },
    cardApplyBtn: {
      minHeight: 32,
      paddingHorizontal: 13,
      borderRadius: Radii.pill,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    cardApplyText: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 12,
      color: '#FFFFFF',
      includeFontPadding: false,
    },
    cardDescription: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 13.5,
      lineHeight: 19,
      color: t.textSecondary,
      includeFontPadding: false,
    },
    emptyWrap: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 48,
      paddingHorizontal: 24,
      gap: 8,
    },
    emptyIconCircle: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: t.scheme === 'dark' ? t.primaryTint : '#FFF1F2',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 4,
    },
    emptyTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 18,
      color: t.text,
      includeFontPadding: false,
    },
    emptySubtitle: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 13.5,
      lineHeight: 19,
      color: t.textMuted,
      textAlign: 'center',
      includeFontPadding: false,
    },
    clearBtn: {
      marginTop: 8,
      minHeight: 38,
      paddingHorizontal: 18,
      borderRadius: 999,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    clearBtnText: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 13,
      color: '#FFFFFF',
      includeFontPadding: false,
    },
  });
