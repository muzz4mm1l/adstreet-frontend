import React, { useMemo, useState } from 'react';
import {
  Platform,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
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

      <Text style={styles.storyCardTitle} numberOfLines={3}>
        {article.title}
      </Text>

      <View style={styles.storyFooterRow}>
        <View style={styles.readMoreBtn}>
          <Text maxFontSizeMultiplier={1.25} style={styles.readMoreBtnText}>
            Read More
          </Text>
        </View>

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
          <Text maxFontSizeMultiplier={1.2} style={styles.authorText} numberOfLines={1}>
            {article.author}
          </Text>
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
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<AdLeaksCategoryId | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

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
    if (!topStory) return [];
    return filteredArticles.filter((a) => a.id !== topStory.id);
  }, [filteredArticles, topStory]);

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
        onOpenNotifications={onOpenNotifications}>
        <Text style={styles.heroHeading} accessibilityRole="header">
          {"News, campaign spotlights, opinions, and trends - curated for Pakistan's ad community."}
        </Text>
      </ModuleBannerHeader>

      <View style={styles.controlsWrap}>
        {/* Search Input */}
        <View style={[styles.searchBar, searchFocused && styles.searchBarFocused]}>
          <Ionicons name="search-outline" size={17} color={ADLEAKS_PALETTE.accent} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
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
          {query.length > 0 ? (
            <TouchableOpacity
              onPress={() => setQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Ionicons
                name="close-circle"
                size={17}
                color={isDark ? theme.textMuted : ADLEAKS_PALETTE.muted}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Category Filter Chips (2-row wrap matching Figma 228:2542) */}
        <View style={styles.chipsWrap}>
          {ADLEAKS_CATEGORIES.map((chip) => {
            const active = selectedCategory === chip.id;
            return (
              <HapticPressable
                key={chip.id}
                haptic="selection"
                scaleTo={0.96}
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
                  maxFontSizeMultiplier={1.25}
                  style={[styles.chipLabel, active && styles.chipLabelActive]}>
                  {chip.label}
                </Text>
              </HapticPressable>
            );
          })}
        </View>

        {justSubmittedTitle ? (
          <Animated.View
            entering={reduceMotion ? undefined : FadeIn.duration(200)}
            style={styles.submittedBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#0EB92E" />
            <Text style={styles.submittedBannerText} numberOfLines={1}>
              Published &quot;{justSubmittedTitle}&quot; to AdLeaks.
            </Text>
          </Animated.View>
        ) : null}

        {/* Top Story Section Header */}
        {topStory ? (
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeading} accessibilityRole="header">
              <Text>Top </Text>
              <Text style={styles.sectionHeadingAccent}>Story</Text>
            </Text>
            {selectedCategory || query.trim() ? (
              <TouchableOpacity
                onPress={resetFilters}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel="Reset filters">
                <Text maxFontSizeMultiplier={1.25} style={styles.resetText}>
                  Reset
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        {/* Featured Top Story Card */}
        {topStory ? (
          <Animated.View entering={reduceMotion ? undefined : FadeInDown.duration(280)}>
            <HapticPressable
              haptic="light"
              scaleTo={0.988}
              borderRadius={20}
              onPress={() => onSelectArticle(topStory)}
              accessibilityRole="button"
              accessibilityLabel={`Read top story: ${topStory.title}`}
              style={styles.topStoryCard}>
              <LinearGradient
                colors={
                  isDark
                    ? [theme.washPink, theme.surface]
                    : ['rgba(255, 255, 255, 0.94)', 'rgba(250, 217, 195, 0.35)']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />

              <View style={styles.topStoryImageFrame}>
                {topStory.image ? (
                  <Image
                    source={topStory.image}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                    transition={200}
                  />
                ) : (
                  <View style={[StyleSheet.absoluteFill, styles.coverFallback]}>
                    <Ionicons name="newspaper-outline" size={38} color={ADLEAKS_PALETTE.accent} />
                  </View>
                )}
              </View>

              <View style={styles.topStoryMetaRow}>
                <View style={styles.storyTagPair}>
                  <View style={[styles.tagPill, { backgroundColor: topStory.tagBg }]}>
                    <Text
                      maxFontSizeMultiplier={1.25}
                      style={[styles.tagPillText, { color: topStory.tagColor }]}>
                      {topStory.tagLabel}
                    </Text>
                  </View>
                  <Text maxFontSizeMultiplier={1.2} style={styles.timeText}>
                    {topStory.timeAgo}
                  </Text>
                </View>
                <Text maxFontSizeMultiplier={1.2} style={styles.authorText} numberOfLines={1}>
                  {topStory.author}
                </Text>
              </View>

              <Text style={styles.topStoryTitle}>{topStory.title}</Text>
              <Text style={styles.topStorySummary} numberOfLines={4}>
                {topStory.summary}
              </Text>

              <View style={styles.topStoryActionRow}>
                <View style={styles.readMoreBtn}>
                  <Text maxFontSizeMultiplier={1.25} style={styles.readMoreBtnText}>
                    Read More
                  </Text>
                </View>
              </View>
            </HapticPressable>
          </Animated.View>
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
            <TouchableOpacity
              onPress={() => setProfileOpen(false)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Close contributor profile">
              <Ionicons name="close" size={22} color={theme.textSecondary} />
            </TouchableOpacity>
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
    controlsWrap: {
      paddingHorizontal: 16,
      gap: 14,
      marginTop: 4,
    },
    searchBar: {
      height: 46,
      borderRadius: 20,
      backgroundColor: isDark ? t.surface : 'rgba(255, 255, 255, 0.78)',
      borderWidth: 1,
      borderColor: glassBorder,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      ...iosShadow(Shadows.card),
    },
    searchBarFocused: {
      borderColor: ADLEAKS_PALETTE.accent,
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      color: ink,
      paddingVertical: 0,
    },
    chipsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    categoryChip: {
      height: 40,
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
      fontSize: 15,
      lineHeight: 20,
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
    readMoreBtn: {
      height: 30,
      paddingHorizontal: 12,
      borderRadius: 10,
      backgroundColor: ADLEAKS_PALETTE.accent,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: ADLEAKS_PALETTE.accent,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
      elevation: 3,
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
      height: 36,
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
      height: 48,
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
