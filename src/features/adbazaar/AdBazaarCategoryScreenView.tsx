import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInRight, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import {
  SwipeBackContainer,
  SwipeBackHandle,
} from '@/components/navigation/SwipeBackContainer';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Shadows } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { ListingBadges } from './ListingBadges';
import { JobListing } from './PopularJobs';
import {
  ADBAZAAR_FEATURED_OPPORTUNITIES,
  ADBAZAAR_LATEST_LISTINGS,
  ADBAZAAR_QUICK_CATEGORIES,
  ADBAZAAR_SORT_OPTIONS,
  AdBazaarOpportunity,
  AdBazaarQuickCategory,
  AdBazaarSortOption,
  toAdBazaarJobListing,
} from './adBazaarData';

interface AdBazaarCategoryScreenViewProps {
  category?: AdBazaarQuickCategory;
  onBack: (source?: 'hardware' | 'button' | 'gesture', slid?: boolean) => void;
  renderPreviousScreen?: () => React.ReactNode;
  onPressJob?: (job: JobListing) => void;
}

/** AdBazaar Browse All / Category Listings Page — clean card layout matching Hire a Freelancer. */
export const AdBazaarCategoryScreenView: React.FC<AdBazaarCategoryScreenViewProps> = ({
  category = ADBAZAAR_QUICK_CATEGORIES[0],
  onBack,
  renderPreviousScreen,
  onPressJob,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const swipeBackRef = useRef<SwipeBackHandle>(null);
  const { width } = useWindowDimensions();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    category.filterKey === 'All' ? 'all' : category.id,
  );
  const [sortBy, setSortBy] = useState<AdBazaarSortOption>('default');
  const [sortSheetOpen, setSortSheetOpen] = useState(false);

  const allListings = useMemo(() => {
    const seen = new Set<string>();
    const combined: AdBazaarOpportunity[] = [];
    // One unified list: featured ads always on top, then the rest.
    const source = [...ADBAZAAR_FEATURED_OPPORTUNITIES, ...ADBAZAAR_LATEST_LISTINGS];
    for (const item of source) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        combined.push(item);
      }
    }
    // Paid promotions first, then featured, then everything else (stable).
    const rank = (i: AdBazaarOpportunity) => (i.promoted ? 0 : i.featured ? 1 : 2);
    return combined.sort((a, b) => rank(a) - rank(b));
  }, []);

  const categoriesList = useMemo<AdBazaarQuickCategory[]>(
    () => [
      { id: 'all', label: 'All', filterKey: 'All', iconName: 'grid-outline' },
      ...ADBAZAAR_QUICK_CATEGORIES,
    ],
    [],
  );

  const selectedCategory = useMemo(
    () => categoriesList.find((c) => c.id === selectedCategoryId) ?? categoriesList[0],
    [categoriesList, selectedCategoryId],
  );

  const numColumns = width >= 640 ? 2 : 1;
  const horizontalPad = 16;
  const columnGap = 14;
  const cardWidth =
    numColumns === 2
      ? Math.floor((width - horizontalPad * 2 - columnGap) / 2)
      : undefined;

  const filteredAndSortedListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const fk = selectedCategory.filterKey.toLowerCase();
    const list = allListings.filter((item) => {
      if (selectedCategory.id !== 'all' && fk !== 'all') {
        const matchesCat =
          item.tag.toLowerCase().includes(fk) ||
          item.title.toLowerCase().includes(fk) ||
          (item.description ?? '').toLowerCase().includes(fk);
        if (!matchesCat) return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'newest') {
      list.sort((a, b) => a.postedDaysAgo - b.postedDaysAgo);
    } else if (sortBy === 'alpha-asc') {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'alpha-desc') {
      list.sort((a, b) => b.title.localeCompare(a.title));
    } else if (sortBy === 'budget-high') {
      list.sort((a, b) => b.budgetMinK - a.budgetMinK);
    } else if (sortBy === 'budget-low') {
      list.sort((a, b) => a.budgetMinK - b.budgetMinK);
    }

    return list;
  }, [allListings, searchQuery, selectedCategory, sortBy]);

  const handleOpenJob = useCallback(
    (item: AdBazaarOpportunity) => {
      onPressJob?.(toAdBazaarJobListing(item));
    },
    [onPressJob],
  );

  return (
    <SwipeBackContainer
      ref={swipeBackRef}
      onBack={onBack}
      backgroundColor={theme.canvas}
      renderPrevious={renderPreviousScreen}
      previousMounted>
      <Animated.View
        entering={reduceMotion ? undefined : FadeInRight.duration(240)}
        style={[styles.root, { backgroundColor: theme.canvas }]}>
        <ScreenStatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />

        <LinearGradient
          colors={[theme.washPink, theme.canvas]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.topWash, { height: insets.top + 140 }]}
          pointerEvents="none"
        />

        {/* Header */}
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
          <TouchableOpacity
            onPress={() => swipeBackRef.current?.goBack()}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Back to AdBazaar"
            style={styles.backBtn}>
            <Ionicons name="chevron-back" size={20} color={theme.text} />
          </TouchableOpacity>
          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {category.label}
            </Text>
            <Text style={styles.headerSubtitle}>
              {filteredAndSortedListings.length} listing
              {filteredAndSortedListings.length === 1 ? '' : 's'} available
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setSortSheetOpen(true)}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Sort listings"
            style={[styles.backBtn, sortBy !== 'default' && styles.sortBtnActive]}>
            <Ionicons
              name="swap-vertical-outline"
              size={18}
              color={sortBy !== 'default' ? '#FFFFFF' : theme.text}
            />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchWrap}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={17} color={BrandColors.primary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search by title, company, or city..."
              placeholderTextColor={theme.textMuted}
              style={styles.searchInput}
              autoCorrect={false}
            />
            {searchQuery.length > 0 ? (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel="Clear search">
                <Ionicons name="close-circle" size={18} color={theme.textMuted} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* Category Filter Pills (same categories & icons as AdBazaar) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
          style={styles.categoriesScroll}>
          {categoriesList.map((cat) => {
            const active = selectedCategoryId === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                activeOpacity={0.75}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setSelectedCategoryId(cat.id);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.categoryChip, active && styles.categoryChipActive]}>
                <Ionicons
                  name={(cat.iconName ?? 'apps-outline') as React.ComponentProps<typeof Ionicons>['name']}
                  size={16}
                  color={BrandColors.primary}
                />
                <Text style={[styles.categoryChipText, active && styles.categoryChipTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Listings */}
        <FlatList
          key={numColumns}
          data={filteredAndSortedListings}
          keyExtractor={(item) => item.id}
          numColumns={numColumns}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          columnWrapperStyle={numColumns > 1 ? styles.gridRow : undefined}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
          ]}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons name="briefcase-outline" size={36} color={theme.textMuted} />
              <Text style={styles.emptyTitle}>No listings found</Text>
              <Text style={styles.emptySub}>Try a different keyword or category.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <HapticPressable
              haptic="light"
              scaleTo={0.985}
              borderRadius={20}
              onPress={() => handleOpenJob(item)}
              accessibilityRole="button"
              accessibilityLabel={`${item.title} by ${item.company}`}
              style={[styles.card, cardWidth ? { width: cardWidth } : undefined]}>
              <ListingBadges featured={item.featured} promoted={item.promoted} />

              {/* Top Row: Avatar + Title + Client + Location */}
              <View style={styles.topRow}>
                <LinearGradient
                  colors={item.avatarColors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.avatar}>
                  <Text style={styles.avatarText}>{item.initials}</Text>
                </LinearGradient>

                <View style={styles.identityCol}>
                  <Text style={styles.title} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={styles.company} numberOfLines={2}>
                    {item.company}
                  </Text>
                  <View style={styles.locationRow}>
                    <Ionicons name="location-outline" size={13} color={theme.textMuted} />
                    <Text style={styles.locationText} numberOfLines={1}>
                      {item.location}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Meta Row: Est. budget • Posted • Tag */}
              <View style={styles.metaRow}>
                <Text style={styles.budgetText}>
                  Est. budget: PKR {item.budgetShort.replace('-', '–')}
                </Text>
                <View style={styles.statItem}>
                  <Ionicons name="time-outline" size={13} color={theme.textMuted} />
                  <Text style={styles.postedText}>{item.posted}</Text>
                </View>
                <View style={[styles.tagPill, { backgroundColor: item.tagBg }]}>
                  <Text style={[styles.tagText, { color: item.tagColor }]} numberOfLines={1}>
                    {item.tag}
                  </Text>
                </View>
              </View>

              {/* Description */}
              {item.description ? (
                <Text style={styles.descText} numberOfLines={2}>
                  {item.description}
                </Text>
              ) : null}
            </HapticPressable>
          )}
        />

        {/* Sorting Sheet */}
        <BottomSheet visible={sortSheetOpen} onClose={() => setSortSheetOpen(false)}>
          <View style={[styles.sheetBody, { backgroundColor: theme.surface }]}>
            <View style={styles.sheetHeaderRow}>
              <Text style={styles.sheetTitle}>Sort Ad Listings</Text>
              <TouchableOpacity
                onPress={() => setSortSheetOpen(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Close sorting">
                <Ionicons name="close" size={22} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>
            {ADBAZAAR_SORT_OPTIONS.map((opt) => {
              const selected = sortBy === opt.id;
              return (
                <HapticPressable
                  key={opt.id}
                  haptic="selection"
                  scaleTo={0.985}
                  borderRadius={14}
                  onPress={() => {
                    setSortBy(opt.id);
                    setSortSheetOpen(false);
                  }}
                  style={[styles.sortOptionRow, selected && styles.sortOptionSelected]}>
                  <Text style={[styles.sortOptionText, selected && styles.sortOptionTextSelected]}>
                    {opt.label}
                  </Text>
                  {selected ? (
                    <Ionicons name="checkmark-circle" size={18} color={BrandColors.primary} />
                  ) : null}
                </HapticPressable>
              );
            })}
          </View>
        </BottomSheet>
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
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingBottom: 14,
      gap: 12,
    },
    backBtn: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.card,
    },
    sortBtnActive: {
      backgroundColor: BrandColors.primary,
      borderColor: BrandColors.primary,
    },
    headerTextWrap: {
      flex: 1,
      alignItems: 'center',
    },
    headerTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 20,
      lineHeight: 26,
      letterSpacing: -0.6,
      color: t.text,
      includeFontPadding: false,
    },
    headerSubtitle: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 12,
      lineHeight: 16,
      color: t.textMuted,
      marginTop: 2,
      includeFontPadding: false,
    },
    searchWrap: {
      paddingHorizontal: 16,
      marginBottom: 12,
    },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 46,
      borderRadius: 999,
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
    },
    categoriesScroll: {
      flexGrow: 0,
      flexShrink: 0,
      minHeight: 42,
      marginBottom: 14,
    },
    categoriesRow: {
      paddingHorizontal: 16,
      gap: 8,
      alignItems: 'center',
    },
    categoryChip: {
      height: 38,
      paddingHorizontal: 14,
      borderRadius: 12,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
    },
    categoryChipActive: {
      borderColor: BrandColors.primary,
      backgroundColor: t.scheme === 'dark' ? t.primaryTint : '#FFF2F2',
    },
    categoryChipText: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      lineHeight: 20,
      letterSpacing: -0.3,
      color: t.text,
      includeFontPadding: false,
    },
    categoryChipTextActive: {
      color: t.text,
    },
    listContent: {
      paddingHorizontal: 16,
      gap: 14,
    },
    gridRow: {
      justifyContent: 'space-between',
      gap: 14,
    },
    card: {
      backgroundColor: t.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: t.border,
      padding: 16,
      gap: 12,
      ...Shadows.card,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    avatar: {
      width: 50,
      height: 50,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      fontFamily: SwitzerFonts.bold,
      fontSize: 16,
      color: '#FFFFFF',
      includeFontPadding: false,
    },
    identityCol: {
      flex: 1,
      gap: 2,
    },
    title: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 17,
      lineHeight: 22,
      letterSpacing: -0.4,
      color: t.text,
      includeFontPadding: false,
    },
    company: {
      fontFamily: SwitzerFonts.medium,
      fontSize: 13.5,
      lineHeight: 18,
      color: t.textSecondary,
      includeFontPadding: false,
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      marginTop: 1,
    },
    locationText: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 12.5,
      lineHeight: 16,
      color: t.textMuted,
      includeFontPadding: false,
    },
    metaRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 10,
    },
    budgetText: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 13.5,
      color: t.text,
      fontVariant: ['tabular-nums'],
      includeFontPadding: false,
    },
    statItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    postedText: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 12.5,
      color: t.textMuted,
      includeFontPadding: false,
    },
    tagPill: {
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    tagText: {
      fontFamily: SwitzerFonts.medium,
      fontSize: 12,
      lineHeight: 15,
      includeFontPadding: false,
    },
    descText: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 13.5,
      lineHeight: 20,
      color: t.textSecondary,
      includeFontPadding: false,
    },
    emptyWrap: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 56,
      gap: 6,
    },
    emptyTitle: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 15,
      color: t.text,
      marginTop: 6,
    },
    emptySub: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 13,
      color: t.textMuted,
    },
    sheetBody: {
      padding: 20,
      gap: 10,
    },
    sheetHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 6,
    },
    sheetTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 18,
      color: t.text,
      includeFontPadding: false,
    },
    sortOptionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 14,
      backgroundColor: t.surfaceAlt,
    },
    sortOptionSelected: {
      backgroundColor: 'rgba(227, 30, 36, 0.08)',
    },
    sortOptionText: {
      fontFamily: SwitzerFonts.medium,
      fontSize: 14.5,
      color: t.text,
      includeFontPadding: false,
    },
    sortOptionTextSelected: {
      fontFamily: SwitzerFonts.semibold,
      color: BrandColors.primary,
    },
  });
