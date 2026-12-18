import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  Extrapolation,
  FadeInRight,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Text, TextInput } from '@/components/ui/AppText';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { ModuleBannerHeader } from '@/components/ui/ModuleBannerHeader';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import { SwipeBackContainer, SwipeBackHandle } from '@/components/navigation/SwipeBackContainer';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { BrandColors, Radii, Shadows } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { ADBAZAAR_QUICK_CATEGORIES } from '@/features/adbazaar/adBazaarData';
import { AdTalentJobCard } from './AdTalentJobCard';
import {
  ADTALENT_BLUE,
  ADTALENT_JOBS,
  ADTALENT_LOCATIONS,
  AdTalentJob,
  AdTalentLocation,
} from './adTalentData';

type Tab = 'find' | 'saved' | 'applied';

interface Props {
  onBack: (source?: 'hardware' | 'button' | 'gesture', slid?: boolean) => void;
  onOpenJob: (job: AdTalentJob) => void;
  savedIds: ReadonlySet<string>;
  appliedIds: ReadonlySet<string>;
  onToggleSave: (id: string) => void;
  onOpenNotifications?: () => void;
  renderPreviousScreen?: () => React.ReactNode;
  backEnabled?: boolean;
}

/** AdTalent landing page: search jobs, filter by city, and see saved / applied jobs. */
export const AdTalentHubView: React.FC<Props> = ({
  onBack,
  onOpenJob,
  savedIds,
  appliedIds,
  onToggleSave,
  onOpenNotifications,
  renderPreviousScreen,
  backEnabled = true,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const swipeBackRef = useRef<SwipeBackHandle>(null);
  const listRef = useRef<FlatList<AdTalentJob>>(null);
  const sticky = useStickyBar(200);
  const stickyScrollY = sticky.scrollY;
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      stickyScrollY.value = e.contentOffset.y;
    },
  });

  // Search starts as a round icon beside the category chips and grows into the full bar when tapped
  // (same animation as AdBazaar: only width / opacity / transforms change, no relayout per frame).
  const searchInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchExpand = useSharedValue(0);
  const searchFullW = useSharedValue(0);
  const searchFocus = useSharedValue(0);
  const searchBoxAnim = useAnimatedStyle(() => ({
    width: searchFullW.value > 0 ? interpolate(searchExpand.value, [0, 1], [46, searchFullW.value]) : 46,
    borderColor: searchFocus.value > 0.5 ? 'rgba(236, 32, 41, 0.45)' : theme.border,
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
    if (rawQuery.length > 0) return;
    searchExpand.value = withTiming(0, { duration: 280, easing: Easing.out(Easing.quad) });
    setSearchOpen(false);
  };

  const [tab, setTab] = useState<Tab>('find');
  const [location, setLocation] = useState<AdTalentLocation>('All');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [rawQuery, setRawQuery] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setQuery(rawQuery.trim().toLowerCase()), 250);
    return () => clearTimeout(t);
  }, [rawQuery]);

  const jobs = useMemo(() => {
    let list = ADTALENT_JOBS;
    if (tab === 'saved') list = list.filter((j) => savedIds.has(j.id));
    if (tab === 'applied') list = list.filter((j) => appliedIds.has(j.id));
    if (categoryId) list = list.filter((j) => j.categoryId === categoryId);
    if (location !== 'All') {
      list = list.filter((j) =>
        location === 'Remote' ? j.workMode === 'Remote' : j.location === location,
      );
    }
    if (query) {
      list = list.filter(
        (j) =>
          j.title.toLowerCase().includes(query) ||
          j.company.toLowerCase().includes(query) ||
          j.category.toLowerCase().includes(query),
      );
    }
    const rank = (j: AdTalentJob) => (j.promoted ? 0 : j.featured ? 1 : 2);
    return [...list].sort((a, b) => rank(a) - rank(b) || a.postedDaysAgo - b.postedDaysAgo);
  }, [tab, location, categoryId, query, savedIds, appliedIds]);

  const renderItem = useCallback(
    ({ item }: { item: AdTalentJob }) => (
      <View style={styles.cardPad}>
        <AdTalentJobCard
          job={item}
          saved={savedIds.has(item.id)}
          applied={appliedIds.has(item.id)}
          onPress={() => onOpenJob(item)}
          onToggleSave={() => onToggleSave(item.id)}
        />
      </View>
    ),
    [savedIds, appliedIds, onOpenJob, onToggleSave, styles.cardPad],
  );

  const tabs: { id: Tab; label: string }[] = [
    { id: 'find', label: 'Find Jobs' },
    { id: 'saved', label: `Saved (${savedIds.size})` },
    { id: 'applied', label: `Applied (${appliedIds.size})` },
  ];

  const header = (
    <View>
      <ModuleBannerHeader
        gradient={ADTALENT_BLUE}
        bg={ADTALENT_BLUE[1]}
        accessibilityLabel="AdTalent"
        onBack={() => swipeBackRef.current?.goBack()}
        onOpenNotifications={onOpenNotifications}
        overlay={
          <View>
            <Text maxFontSizeMultiplier={1.2} style={styles.wordmark}>
              ADTALENT
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.tagline}>
              Find your next role in advertising
            </Text>
          </View>
        }>
      </ModuleBannerHeader>

      {/* Search icon + the same categories and chip UI as AdBazaar */}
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
            contentContainerStyle={styles.catRow}>
            <Animated.View style={chipsSpacerAnim} />
            {ADBAZAAR_QUICK_CATEGORIES.map((cat) => {
              const selected = categoryId === cat.id;
              return (
                <HapticPressable
                  key={cat.id}
                  haptic="selection"
                  scaleTo={0.95}
                  borderRadius={14}
                  onPress={() => setCategoryId(selected ? null : cat.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={cat.label}
                  style={[styles.catChip, selected && styles.catChipSelected]}>
                  <Ionicons
                    name={(cat.iconName ?? 'apps-outline') as React.ComponentProps<typeof Ionicons>['name']}
                    size={22}
                    color={BrandColors.primary}
                  />
                  <Text maxFontSizeMultiplier={1.3} style={styles.catLabel}>
                    {cat.label}
                  </Text>
                </HapticPressable>
              );
            })}
          </ScrollView>
        </Animated.View>

        <Animated.View style={[styles.searchBox, styles.searchBoxFixed, searchBoxAnim]}>
          <Ionicons name="search-outline" size={17} color={BrandColors.primary} />
          <Animated.View
            style={[{ flex: 1, marginLeft: 12 }, searchInputAnim]}
            pointerEvents={searchOpen ? 'auto' : 'none'}>
            <TextInput
              ref={searchInputRef}
              value={rawQuery}
              onChangeText={setRawQuery}
              onFocus={() => {
                searchFocus.value = withTiming(1, { duration: 180 });
              }}
              onBlur={() => {
                searchFocus.value = withTiming(0, { duration: 180 });
                closeSearchIfEmpty();
              }}
              placeholder="Job title, company or skill"
              placeholderTextColor={theme.textMuted}
              style={styles.searchInput}
              autoCorrect={false}
              autoComplete="off"
              returnKeyType="search"
              underlineColorAndroid="transparent"
              selectionColor={BrandColors.primary}
              cursorColor={BrandColors.primary}
              accessibilityLabel="Search jobs"
            />
          </Animated.View>
          {rawQuery.length > 0 ? (
            <HapticPressable
              onPress={() => setRawQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={17} color={theme.textMuted} />
            </HapticPressable>
          ) : null}
          {searchOpen ? null : (
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={openSearch}
              accessibilityRole="button"
              accessibilityLabel="Search jobs"
            />
          )}
        </Animated.View>
      </Animated.View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
        style={styles.chipsScroll}>
        {ADTALENT_LOCATIONS.map((loc) => {
          const active = loc === location;
          return (
            <HapticPressable
              key={loc}
              haptic="selection"
              scaleTo={0.96}
              borderRadius={999}
              onPress={() => setLocation(loc)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[styles.chip, active && styles.chipActive]}>
              <Ionicons
                name={loc === 'Remote' ? 'home-outline' : loc === 'All' ? 'apps-outline' : 'location-outline'}
                size={14}
                color={active ? '#FFFFFF' : BrandColors.primary}
              />
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{loc}</Text>
            </HapticPressable>
          );
        })}
      </ScrollView>

      <View style={styles.tabsRow}>
        {tabs.map((t) => {
          const active = t.id === tab;
          return (
            <HapticPressable
              key={t.id}
              haptic="selection"
              scaleTo={0.97}
              borderRadius={12}
              onPress={() => setTab(t.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={styles.tabBtn}>
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
              <View style={[styles.tabLine, active && styles.tabLineActive]} />
            </HapticPressable>
          );
        })}
      </View>

      <View style={styles.countRow}>
        <Text style={styles.sectionTitle}>
          {tab === 'find' ? 'Latest Jobs' : tab === 'saved' ? 'Saved Jobs' : 'Applied Jobs'}
        </Text>
        <Text style={styles.countText}>
          {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'}
        </Text>
      </View>
    </View>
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
        <Animated.FlatList
          ref={listRef as React.RefObject<Animated.FlatList<AdTalentJob>>}
          data={jobs}
          renderItem={renderItem}
          keyExtractor={(j) => j.id}
          ListHeaderComponent={header}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE }]}
          ListFooterComponent={<PoweredBy />}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name={tab === 'saved' ? 'bookmark-outline' : tab === 'applied' ? 'paper-plane-outline' : 'search-outline'}
                  size={26}
                  color={BrandColors.primary}
                />
              </View>
              <Text style={styles.emptyTitle}>
                {tab === 'saved' ? 'No saved jobs yet' : tab === 'applied' ? 'No applications yet' : 'No matching jobs'}
              </Text>
              <Text style={styles.emptySub}>
                {tab === 'find'
                  ? 'Try a different title, company or city.'
                  : 'Jobs you ' + (tab === 'saved' ? 'save' : 'apply to') + ' will show up here.'}
              </Text>
            </View>
          }
        />
        <StickyTopBar
          logo="adtalent"
          sticky={sticky}
          title="AdTalent"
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
    root: { flex: 1 },
    listContent: { gap: 12 },
    cardPad: { paddingHorizontal: 16 },
    wordmark: {
      fontFamily: SwitzerFonts.black,
      fontSize: 28,
      letterSpacing: 4,
      color: '#FFFFFF',
    },
    tagline: { marginTop: 4, fontSize: 14, color: 'rgba(255,255,255,0.85)', fontFamily: SwitzerFonts.medium },
    searchBox: {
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
    searchSection: { paddingHorizontal: 16, marginTop: 14 },
    chipsLayer: { position: 'absolute', top: 0, left: 0, right: 0 },
    searchBoxFixed: {
      position: 'absolute',
      top: 1,
      left: 16,
      paddingHorizontal: 14.5,
      overflow: 'hidden',
    },
    catRow: { paddingEnd: 16 + 62, paddingVertical: 4, gap: 8 },
    catChip: {
      minHeight: 40,
      borderRadius: 14,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 11,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      ...Shadows.card,
    },
    catChipSelected: {
      borderColor: BrandColors.primary,
      backgroundColor: t.scheme === 'dark' ? t.primaryTint : '#FFF2F2',
    },
    catLabel: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      lineHeight: 20,
      letterSpacing: -0.4,
      includeFontPadding: false,
      color: t.text,
    },
    chipsScroll: { marginTop: 8, flexGrow: 0 },
    chipsRow: { paddingHorizontal: 16, gap: 8 },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      minHeight: 36, paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
    },
    chipActive: { backgroundColor: BrandColors.primary, borderColor: BrandColors.primary },
    chipText: { fontSize: 13, fontFamily: SwitzerFonts.medium, color: t.text },
    chipTextActive: { color: '#FFFFFF' },
    tabsRow: {
      flexDirection: 'row',
      marginTop: 12,
      paddingHorizontal: 16,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: t.border,
    },
    tabBtn: { flex: 1, alignItems: 'center', paddingTop: 8 },
    tabText: { fontSize: 13, fontFamily: SwitzerFonts.medium, color: t.textMuted, paddingBottom: 8 },
    tabTextActive: { color: BrandColors.primary },
    tabLine: { height: 2, alignSelf: 'stretch', backgroundColor: 'transparent' },
    tabLineActive: { backgroundColor: BrandColors.primary },
    countRow: {
      marginTop: 16,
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
    countText: { fontSize: 12, color: t.textMuted },
    emptyWrap: { alignItems: 'center', paddingHorizontal: 32, paddingTop: 36, gap: 8 },
    emptyIcon: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: t.primaryTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyTitle: { fontFamily: SuisseFonts.worksMedium, fontSize: 18, color: t.text, textAlign: 'center' },
    emptySub: { fontSize: 13, color: t.textMuted, textAlign: 'center' },
  });
