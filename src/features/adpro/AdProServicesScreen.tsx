import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  TouchableOpacity,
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

const CategoryCard = React.memo<{
  item: AdProCategory;
  index: number;
  onPressApply: (category: AdProCategory) => void;
}>(({ item, onPressApply }) => {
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
      {item.featured ? (
        <LinearGradient
          colors={[theme.washPink, theme.surface, theme.washBlue]}
          locations={[0, 0.5, 1]}
          start={{ x: 0, y: 0.1 }}
          end={{ x: 1, y: 0.9 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}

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

        <HapticPressable
          haptic="light"
          scaleTo={0.95}
          borderRadius={999}
          onPress={() => onPressApply(item)}
          hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
          accessibilityRole="button"
          accessibilityLabel={`Apply now for ${item.title}`}
          style={styles.cardApplyBtn}>
          <Text style={styles.cardApplyText}>Apply Now</Text>
        </HapticPressable>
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
  const listRef = useRef<FlatList<AdProCategory>>(null);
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

  const handleApplyCategory = useCallback(
    (category: AdProCategory) => {
      onApply(category);
    },
    [onApply],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: AdProCategory; index: number }) => (
      <View style={styles.cardPad}>
        <CategoryCard item={item} index={index} onPressApply={handleApplyCategory} />
      </View>
    ),
    [handleApplyCategory, styles.cardPad],
  );

  const keyExtractor = useCallback((item: AdProCategory) => item.id, []);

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
              placeholder="Search 30 service categories..."
              placeholderTextColor={theme.textMuted}
              style={styles.searchInput}
              autoCorrect={false}
              returnKeyType="search"
            />
            {rawQuery.length > 0 ? (
              <TouchableOpacity
                onPress={() => setRawQuery('')}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Clear search">
                <Ionicons name="close-circle" size={18} color={theme.textMuted} />
              </TouchableOpacity>
            ) : null}
          </View>
        </ModuleBannerHeader>

        {/* Directory Count Row */}
        <View style={styles.countRow}>
          <Text style={styles.sectionTitle}>Service Categories</Text>
          <Text style={styles.countBadge}>
            {filteredCategories.length} of {ADPRO_CATEGORIES.length}
          </Text>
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
          ref={listRef as React.RefObject<Animated.FlatList<AdProCategory>>}
          data={filteredCategories}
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
    cardPad: {
      paddingHorizontal: 16,
    },
    searchBox: {
      marginTop: 0,
      flexDirection: 'row',
      alignItems: 'center',
      height: 46,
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
      height: 32,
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
      height: 38,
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
