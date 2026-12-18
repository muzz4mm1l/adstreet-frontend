import React, { useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { ListingBadges } from '@/features/adbazaar/ListingBadges';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  Easing,
  Extrapolation,
  FadeIn,
  FadeInDown,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { Shadows, iosShadow } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADLEAKS_CATEGORIES,
  ADLEAKS_PALETTE,
  AdLeaksArticle,
  AdLeaksCategoryId,
} from './adLeaksData';
import { ModuleBannerHeader } from '@/components/ui/ModuleBannerHeader';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface AdLeaksFeedViewProps {
  articles: AdLeaksArticle[];
  justSubmittedTitle?: string | null;
  onSelectArticle: (article: AdLeaksArticle) => void;
  onOpenSubmitArticle: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  onBack?: () => void;
  onPressBrand?: () => void;
}

const StoryCard = React.memo<{
  article: AdLeaksArticle;
  index: number;
  highlightWarmWash?: boolean;
  reduceMotion: boolean;
  onPress: () => void;
}>(({ article, index, highlightWarmWash, reduceMotion, onPress }) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const isDark = theme.scheme === 'dark';

  const cardInner = (
    <HapticPressable
      haptic="light"
      scaleTo={0.985}
      borderRadius={20}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Read article: ${article.title}`}
      style={styles.storyCard}>
      {highlightWarmWash ? (
        <LinearGradient
          colors={
            isDark
              ? [theme.washPink, theme.surface]
              : ['rgba(255, 255, 255, 0.92)', 'rgba(250, 217, 195, 0.48)']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}

      {article.featured ? <ListingBadges featured /> : null}

      {article.image ? (
        <Image source={article.image} style={[styles.storyImage, article.featured && { marginTop: 0 }]} contentFit="cover" transition={200} />
      ) : null}

      <Text style={styles.storyCardTitle} numberOfLines={3}>
        {article.title}
      </Text>

      <View style={styles.storyFooterRow}>
        <View style={styles.storyFooterMeta}>
          <View style={styles.storyTagPair}>
            <View style={[styles.tagPill, { backgroundColor: article.tagBg }]}>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.tagPillText, { color: article.tagColor }]}>
                {article.tagLabel}
              </Text>
            </View>
            <Text maxFontSizeMultiplier={1.2} style={styles.timeText}>
              {article.timeAgo}
            </Text>
          </View>
          <Text maxFontSizeMultiplier={1.2} style={styles.authorText} numberOfLines={2}>
            {article.author}
          </Text>
        </View>

        <View style={styles.readMoreBtn}>
          <Ionicons name="chevron-forward" size={24} color={ADLEAKS_PALETTE.accent} style={styles.readMoreIcon} />
        </View>
      </View>
    </HapticPressable>
  );

  if (reduceMotion || index >= 6) {
    return <View style={styles.cardPad}>{cardInner}</View>;
  }

  return (
    <View style={styles.cardPad}>
      <Animated.View entering={FadeInDown.duration(260).delay(index * 45)}>
        {cardInner}
      </Animated.View>
    </View>
  );
});

/** AdLeaks Global Feed screen (Figma 07 - AdLeaks - 01 / node 228:2348). */
export const AdLeaksFeedView: React.FC<AdLeaksFeedViewProps> = ({
  articles,
  justSubmittedTitle,
  onSelectArticle,
  onOpenSubmitArticle,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
  onBack,
  onPressBrand,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const sticky = useStickyBar(200);
  const isDark = theme.scheme === 'dark';

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AdLeaksCategoryId | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const searchFocus = useSharedValue(0);
  const searchBorderStyle = useAnimatedStyle(() => ({
    borderColor:
      searchFocus.value > 0.5
        ? ADLEAKS_PALETTE.accent
        : theme.scheme === 'dark'
          ? 'rgba(255, 255, 255, 0.14)'
          : 'rgba(255, 255, 255, 0.92)',
  }));

  // Search starts as a round icon button and grows to the full bar when tapped (matching AdBazaar).
  const [searchOpen, setSearchOpen] = useState(false);
  const searchExpand = useSharedValue(0);
  const searchFullW = useSharedValue(0);
  const searchBoxAnim = useAnimatedStyle(() => ({
    width: searchFullW.value > 0 ? interpolate(searchExpand.value, [0, 1], [46, searchFullW.value]) : 46,
  }));
  const searchInputAnim = useAnimatedStyle(() => ({
    opacity: interpolate(searchExpand.value, [0.35, 1], [0, 1], Extrapolation.CLAMP),
  }));
  const sectionAnim = useAnimatedStyle(() => ({
    height: interpolate(searchExpand.value, [0, 1], [48, 108]),
  }));
  const chipsAnim = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(searchExpand.value, [0, 1], [62, 0]) },
      { translateY: interpolate(searchExpand.value, [0, 1], [0, 60]) },
    ],
  }));
  const chipsSpacerAnim = useAnimatedStyle(() => ({
    width: interpolate(searchExpand.value, [0, 1], [0, 8]),
  }));
  const openSearch = () => {
    setSearchOpen(true);
    searchExpand.value = withTiming(1, { duration: 320, easing: Easing.out(Easing.quad) });
    setTimeout(() => searchInputRef.current?.focus(), 140);
  };
  const closeSearchIfEmpty = () => {
    if (query.length > 0) return;
    searchExpand.value = withTiming(0, { duration: 280, easing: Easing.out(Easing.quad) });
    setSearchOpen(false);
  };

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((item) => {
      // Match on the article's own category only. (Matching on tag labels too made chips bleed
      // into each other: 'Industry News' and 'Technology' belong to two chips each.)
      if (selectedCategory && item.categoryId !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.tagLabel.toLowerCase().includes(q)
      );
    });
  }, [articles, query, selectedCategory]);

  const topStory = useMemo(() => {
    if (filteredArticles.length === 0) return null;
    return filteredArticles.find((a) => a.featured) ?? filteredArticles[0];
  }, [filteredArticles]);

  const listArticles = useMemo(() => {
    // Every story uses the same card; featured stories come first.
    return [...filteredArticles].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  }, [filteredArticles]);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 500);
  };

  const resetFilters = () => {
    Haptics.selectionAsync().catch(() => {});
    setQuery('');
    setSelectedCategory(null);
  };

  const listHeader = (
    <>
      <ModuleBannerHeader
        art={require('@/assets/images/categories/adleaks.png')}
        bg="#F1771E"
        artTop="100%"
        accessibilityLabel="AdLeaks"
        onBack={onBack}
        onOpenNotifications={onOpenNotifications}
      />

      {/* Search + Horizontal Category Chips matching AdBazaar */}
      <Animated.View
        style={[styles.searchSection, sectionAnim]}
        onLayout={(e) => {
          searchFullW.value = e.nativeEvent.layout.width - 32;
        }}>
        <Animated.View style={[styles.chipsLayer, chipsAnim]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.quickCategoriesContentInline}>
            <Animated.View style={chipsSpacerAnim} />
            {ADLEAKS_CATEGORIES.map((chip) => {
              const active = selectedCategory === chip.id;
              return (
                <HapticPressable
                  key={chip.id}
                  haptic="selection"
                  scaleTo={0.95}
                  borderRadius={14}
                  onPress={() =>
                    setSelectedCategory((prev) => (prev === chip.id ? null : chip.id))
                  }
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Filter by ${chip.label}`}
                  style={[styles.categoryChip, active && styles.categoryChipActive]}>
                  <Image
                    source={chip.icon}
                    style={styles.chipIcon}
                    contentFit="contain"
                  />
                  <Text
                    maxFontSizeMultiplier={1.3}
                    style={[styles.chipLabel, active && styles.chipLabelActive]}>
                    {chip.label}
                  </Text>
                </HapticPressable>
              );
            })}
          </ScrollView>
        </Animated.View>

        <Animated.View
          style={[styles.searchBox, styles.searchBoxFixed, searchBorderStyle, searchBoxAnim]}>
          <Ionicons name="search-outline" size={17} color={ADLEAKS_PALETTE.accent} />
          <Animated.View
            style={[{ flex: 1, marginStart: 12 }, searchInputAnim]}
            pointerEvents={searchOpen ? 'auto' : 'none'}>
            <TextInput
              ref={searchInputRef}
              value={query}
              onChangeText={setQuery}
              onFocus={() => {
                searchFocus.value = withTiming(1, { duration: 180 });
              }}
              onBlur={() => {
                searchFocus.value = withTiming(0, { duration: 180 });
                closeSearchIfEmpty();
              }}
              placeholder="Name or Keyword"
              placeholderTextColor={isDark ? theme.textMuted : ADLEAKS_PALETTE.muted}
              returnKeyType="search"
              autoComplete="off"
              autoCorrect={false}
              underlineColorAndroid="transparent"
              selectionColor={ADLEAKS_PALETTE.accent}
              cursorColor={ADLEAKS_PALETTE.accent}
              style={styles.searchInput}
              accessibilityLabel="Search articles by name or keyword"
            />
          </Animated.View>
          {query.length > 0 ? (
            <HapticPressable
              onPress={() => setQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Ionicons
                name="close-circle"
                size={17}
                color={isDark ? theme.textMuted : ADLEAKS_PALETTE.muted}
              />
            </HapticPressable>
          ) : null}
          {searchOpen ? null : (
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={openSearch}
              accessibilityRole="button"
              accessibilityLabel="Search articles"
            />
          )}
        </Animated.View>
      </Animated.View>

      <View style={styles.controlsWrap}>

        {justSubmittedTitle ? (
          <Animated.View
            entering={reduceMotion ? undefined : FadeIn.duration(200)}
            style={styles.submittedBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#0EB92E" />
            <Text style={styles.submittedBannerText} numberOfLines={2}>
              Published &quot;{justSubmittedTitle}&quot; to AdLeaks.
            </Text>
          </Animated.View>
        ) : null}

        {/* Top Story Section Header */}
        {topStory ? (
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeading} accessibilityRole="header">
              <Text>Top </Text>
              <Text style={styles.sectionHeadingAccent}>Stories</Text>
            </Text>
            {selectedCategory || query.trim() ? (
              <HapticPressable
                onPress={resetFilters}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel="Reset filters">
                <Text maxFontSizeMultiplier={1.25} style={styles.resetText}>
                  Reset
                </Text>
              </HapticPressable>
            ) : null}
          </View>
        ) : null}
      </View>
    </>
  );

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: isDark ? theme.canvas : ADLEAKS_PALETTE.lightCanvas },
      ]}>
      <Animated.FlatList keyboardDismissMode="on-drag"
        ref={sticky.scrollRef}
        data={listArticles}
        onScroll={sticky.onScroll}
        scrollEventThrottle={16}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={Platform.OS === 'android'}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        ListHeaderComponent={listHeader}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={ADLEAKS_PALETTE.accent}
            colors={[ADLEAKS_PALETTE.accent]}
          />
        }
        ListEmptyComponent={
          !topStory ? (
            <View style={styles.emptyCard}>
              <Ionicons name="newspaper-outline" size={34} color={ADLEAKS_PALETTE.accent} />
              <Text style={styles.emptyTitle}>No matching AdLeaks stories</Text>
              <Text style={styles.emptySub}>
                Try another keyword or clear your selected category filter.
              </Text>
              <HapticPressable
                haptic="light"
                scaleTo={0.96}
                borderRadius={12}
                onPress={resetFilters}
                accessibilityRole="button"
                accessibilityLabel="Clear filters"
                style={styles.emptyResetBtn}>
                <Text maxFontSizeMultiplier={1.25} style={styles.readMoreBtnText}>
                  Clear Filters
                </Text>
              </HapticPressable>
            </View>
          ) : undefined
        }
        ListFooterComponent={<PoweredBy />}
        contentContainerStyle={{
          paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE,
          gap: 12,
        }}
        renderItem={({ item, index }) => (
          <StoryCard
            article={item}
            index={index}
            highlightWarmWash={index === listArticles.length - 1}
            reduceMotion={reduceMotion}
            onPress={() => onSelectArticle(item)}
          />
        )}
      />
      <StickyTopBar logo="adleaks" sticky={sticky} title="AdLeaks" minimal onBack={onBack} onOpenNotifications={onOpenNotifications} />

      {/* Editorial Contributor Profile Quick Sheet */}
      <BottomSheet visible={profileOpen} onClose={() => setProfileOpen(false)}>
        <View style={styles.sheetBody}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>AdLeaks Contributor</Text>
            <HapticPressable
              onPress={() => setProfileOpen(false)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Close contributor profile">
              <Ionicons name="close" size={22} color={theme.textSecondary} />
            </HapticPressable>
          </View>
          <Text style={styles.sheetSub}>
            Share verified campaign spotlights, industry leaks, and agency updates directly with Pakistan&apos;s advertising community.
          </Text>
          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={14}
            onPress={() => {
              setProfileOpen(false);
              onOpenSubmitArticle();
            }}
            accessibilityRole="button"
            accessibilityLabel="Submit a new article"
            style={styles.sheetCta}>
            <Text maxFontSizeMultiplier={1.25} style={styles.sheetCtaText}>
              Submit Article
            </Text>
          </HapticPressable>
        </View>
      </BottomSheet>
    </View>
  );
};

const createStyles = (t: AppTheme) => {
  const isDark = t.scheme === 'dark';
  const ink = isDark ? t.text : ADLEAKS_PALETTE.ink;
  const muted = isDark ? t.textMuted : ADLEAKS_PALETTE.muted;
  const glassFill = isDark ? t.surface : 'rgba(255, 255, 255, 0.72)';
  const glassBorder = isDark ? t.border : 'rgba(255, 255, 255, 0.9)';

  return StyleSheet.create({
    root: {
      flex: 1,
    },
    heroHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.7,
      includeFontPadding: false,
      color: ink,
      maxWidth: 345,
    },
    searchSection: {
      paddingHorizontal: 16,
      marginTop: 14,
    },
    searchBox: {
      minHeight: 46,
      borderRadius: 23,
      backgroundColor: glassFill,
      borderWidth: 1,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    searchBoxFixed: {
      position: 'absolute',
      top: 1,
      left: 16,
      paddingHorizontal: 14.5,
      overflow: 'hidden',
    },
    chipsLayer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
    },
    quickCategoriesContentInline: {
      paddingEnd: 16 + 62,
      paddingVertical: 4,
      gap: 8,
    },
    controlsWrap: {
      paddingHorizontal: 16,
      gap: 14,
      marginTop: 14,
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      color: ink,
      paddingVertical: 0,
    },
    categoryChip: {
      minHeight: 40,
      paddingHorizontal: 11,
      borderRadius: 14,
      backgroundColor: glassFill,
      borderWidth: 1,
      borderColor: glassBorder,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      ...iosShadow(Shadows.card),
    },
    categoryChipActive: {
      backgroundColor: isDark ? t.primaryTint : '#FFF1F2',
      borderColor: ADLEAKS_PALETTE.accent,
    },
    chipIcon: {
      width: 24,
      height: 24,
    },
    chipLabel: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      lineHeight: 22,
      letterSpacing: -0.4,
      includeFontPadding: false,
      color: ink,
    },
    chipLabelActive: {
      color: ADLEAKS_PALETTE.accent,
    },
    submittedBanner: {
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 10,
      backgroundColor: isDark ? t.surface : 'rgba(255, 255, 255, 0.9)',
      borderWidth: 1,
      borderColor: 'rgba(14, 185, 46, 0.35)',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      ...iosShadow(Shadows.card),
    },
    submittedBannerText: {
      flex: 1,
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: ink,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 4,
    },
    sectionHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.5,
      includeFontPadding: false,
      color: ink,
    },
    sectionHeadingAccent: {
      color: ADLEAKS_PALETTE.accent,
    },
    resetText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: ADLEAKS_PALETTE.accent,
    },
    topStoryCard: {
      borderRadius: 20,
      backgroundColor: isDark ? t.surface : 'rgba(255, 255, 255, 0.88)',
      borderWidth: 1,
      borderColor: glassBorder,
      padding: 16,
      gap: 12,
      overflow: 'hidden',
      ...iosShadow(Shadows.card),
    },
    topStoryImageFrame: {
      height: 161,
      borderRadius: 10,
      overflow: 'hidden',
      backgroundColor: t.surfaceAlt,
    },
    coverFallback: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    topStoryMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      marginTop: 2,
    },
    topStoryTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 19,
      lineHeight: 26,
      letterSpacing: -0.4,
      includeFontPadding: false,
      color: ink,
    },
    topStorySummary: {
      fontSize: 14,
      lineHeight: 19,
      color: isDark ? t.textSecondary : muted,
    },
    topStoryActionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      marginTop: 4,
    },
    cardPad: {
      paddingHorizontal: 16,
    },
    storyCard: {
      borderRadius: 20,
      backgroundColor: isDark ? t.surface : 'rgba(255, 255, 255, 0.86)',
      borderWidth: 1,
      borderColor: glassBorder,
      padding: 16,
      gap: 16,
      overflow: 'hidden',
      ...iosShadow(Shadows.card),
    },
    storyCardTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 18,
      lineHeight: 26,
      letterSpacing: -0.4,
      includeFontPadding: false,
      color: ink,
    },
    storyFooterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    storyImage: {
      height: 150,
      marginTop: -16,
      marginHorizontal: -16,
    },
    readMoreBtn: {
      width: 34,
      height: 34,
      alignItems: 'center',
      justifyContent: 'center',
    },
    readMoreIcon: {
      textShadowColor: 'rgba(236, 32, 41, 0.45)',
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: 8,
    },
    readMoreBtnText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
    },
    storyFooterMeta: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    storyTagPair: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    tagPill: {
      borderRadius: 15,
      paddingHorizontal: 9,
      paddingVertical: 5,
    },
    tagPillText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.medium,
    },
    timeText: {
      fontSize: 11,
      color: muted,
    },
    authorText: {
      fontSize: 12,
      color: muted,
      flexShrink: 1,
    },
    emptyCard: {
      marginHorizontal: 16,
      borderRadius: 20,
      padding: 24,
      backgroundColor: isDark ? t.surface : '#FFFFFF',
      borderWidth: 1,
      borderColor: glassBorder,
      alignItems: 'center',
      gap: 10,
      ...Shadows.card,
    },
    emptyTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 17,
      color: ink,
    },
    emptySub: {
      fontSize: 14,
      color: muted,
      textAlign: 'center',
      lineHeight: 19,
    },
    emptyResetBtn: {
      marginTop: 4,
      minHeight: 36,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: ADLEAKS_PALETTE.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sheetBody: {
      gap: 14,
      paddingBottom: 8,
    },
    sheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sheetTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 19,
      color: t.text,
    },
    sheetSub: {
      fontSize: 14,
      lineHeight: 20,
      color: t.textSecondary,
    },
    sheetCta: {
      minHeight: 48,
      borderRadius: 14,
      backgroundColor: ADLEAKS_PALETTE.accent,
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.buttonGlow,
    },
    sheetCtaText: {
      color: '#FFFFFF',
      fontSize: 15,
      fontFamily: SwitzerFonts.semibold,
    },
  });
};
