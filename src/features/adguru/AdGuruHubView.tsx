import React, { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  Extrapolation,
  FadeInDown,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADGURU_CATEGORY_CHIPS,
  ADGURU_PALETTE,
  AdGuruItem,
  AdGuruTab,
  useAdGuruStore,
} from './adGuruData';
import { ModuleBannerHeader } from '@/components/ui/ModuleBannerHeader';
import {
  ADGURU_CHIP_ICONS,
  ADGURU_COVERS,
  DurationBadge,
  GuruMiniCard,
  LocationMeta,
  PriceBadge,
  TopicTagBadge,
} from './AdGuruParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const TABS: { id: AdGuruTab; label: string }[] = [
  { id: 'trainings', label: 'Trainings' },
  { id: 'courses', label: 'Courses' },
  { id: 'activities', label: 'Activities' },
];

interface AdGuruHubViewProps {
  activeTab: AdGuruTab;
  onChangeTab: (tab: AdGuruTab) => void;
  onSelectItem: (item: AdGuruItem) => void;
  onOpenMyCourses: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  onBack?: () => void;
}

/** Figma 243:1321 — AdGuru Hub (Trainings | Courses | Activities, Category chips, Search + View toggle). */
export const AdGuruHubView: React.FC<AdGuruHubViewProps> = ({
  activeTab,
  onChangeTab,
  onSelectItem,
  onOpenMyCourses,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
  onBack,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(200);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;
  const { items } = useAdGuruStore();

  const [query, setQuery] = useState('');
  const [selectedChip, setSelectedChip] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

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
      { translateX: interpolate(searchExpand.value, [0, 1], [50, 0]) },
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

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (item.kind !== activeTab) return false;
      if (selectedChip && item.categoryChipId !== selectedChip) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.guruName.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q)
      );
    });
  }, [items, activeTab, selectedChip, query]);

  const sectionTitle =
    activeTab === 'trainings'
      ? 'Trainings'
      : activeTab === 'courses'
        ? 'Courses'
        : 'Activities & Threads';

  const listHeader = (
    <>
    <View style={styles.bannerBleed}>
      <ModuleBannerHeader
        art={require('@/assets/images/adguru/adguru-banner.jpg')}
        bg="#45474A"
        accessibilityLabel="AdGuru"
        onBack={onBack}
        onOpenNotifications={onOpenNotifications}
      />
    </View>
    <View style={styles.headerBelow}>
      {/* Search icon + categories (same UI/animation as AdBazaar) */}
      <Animated.View
        style={[styles.searchSection, sectionAnim]}
        onLayout={(e) => {
          searchFullW.value = e.nativeEvent.layout.width;
        }}>
        <Animated.View style={[styles.chipsLayer, chipsAnim]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.catRow}>
            <Animated.View style={chipsSpacerAnim} />
            {ADGURU_CATEGORY_CHIPS.map((chip) => {
              const active = selectedChip === chip.id;
              return (
                <HapticPressable
                  key={chip.id}
                  haptic="selection"
                  scaleTo={0.95}
                  borderRadius={14}
                  onPress={() => setSelectedChip(active ? null : chip.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={chip.label}
                  style={[styles.catChipNew, active && styles.catChipNewSelected]}>
                  <Image source={ADGURU_CHIP_ICONS[chip.assetKey]} style={styles.catChipIcon} contentFit="contain" />
                  <Text maxFontSizeMultiplier={1.3} style={styles.catLabelNew}>
                    {chip.label}
                  </Text>
                </HapticPressable>
              );
            })}
          </ScrollView>
        </Animated.View>

        <Animated.View style={[styles.searchBoxNew, styles.searchBoxFixed, searchBoxAnim]}>
          <Ionicons name="search-outline" size={17} color={BrandColors.primary} />
          <Animated.View
            style={[{ flex: 1, marginLeft: 12 }, searchInputAnim]}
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
              placeholder="Search courses or gurus"
              placeholderTextColor={theme.textMuted}
              style={styles.searchInputNew}
              autoCorrect={false}
              autoComplete="off"
              returnKeyType="search"
              underlineColorAndroid="transparent"
              selectionColor={BrandColors.primary}
              cursorColor={BrandColors.primary}
              accessibilityLabel="Search courses or gurus"
            />
          </Animated.View>
          {query.length > 0 ? (
            <HapticPressable
              onPress={() => setQuery('')}
              hitSlop={8}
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
              accessibilityLabel="Search courses or gurus"
            />
          )}
        </Animated.View>
      </Animated.View>

      <View style={styles.segmentWrap}>
        {TABS.map((tItem) => {
          const active = activeTab === tItem.id;
          return (
            <HapticPressable
              key={tItem.id}
              haptic="selection"
              scaleTo={0.96}
              borderRadius={10}
              onPress={() => onChangeTab(tItem.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.segmentBtn, active && styles.segmentBtnActive]}>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.segmentText, active && styles.segmentTextActive]}
                numberOfLines={1}>
                {tItem.label}
              </Text>
            </HapticPressable>
          );
        })}
        <HapticPressable
          haptic="selection"
          scaleTo={0.96}
          borderRadius={10}
          onPress={onOpenMyCourses}
          accessibilityRole="tab"
          accessibilityLabel="My Courses"
          style={styles.segmentBtn}>
          <Text
            maxFontSizeMultiplier={1.2}
            style={styles.segmentText}
            numberOfLines={1}>
            My Courses
          </Text>
        </HapticPressable>
      </View>

      <View style={styles.headingRow}>
        <Text style={[styles.sectionHeading, { flex: 1 }]}>{sectionTitle}</Text>
        <View style={styles.viewToggleWrap}>
          {(['list', 'grid'] as const).map((m) => (
            <HapticPressable
              key={m}
              haptic="selection"
              scaleTo={0.92}
              borderRadius={10}
              onPress={() => setViewMode(m)}
              accessibilityRole="button"
              accessibilityLabel={m === 'list' ? 'List view' : 'Grid view'}
              style={[styles.viewToggleBtn, viewMode === m && styles.viewToggleBtnActive]}>
              <Ionicons
                name={m === 'list' ? 'list' : 'grid-outline'}
                size={m === 'list' ? 17 : 15}
                color={viewMode === m ? '#FFFFFF' : theme.text}
              />
            </HapticPressable>
          ))}
        </View>
      </View>
    </View>
    </>
  );

  return (
    <View style={styles.root}>
      <StickyTopBar logo="adguru" sticky={sticky} title="adguru" minimal onBack={onBack} onOpenNotifications={onOpenNotifications} />
      <Animated.FlatList ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        key={viewMode}
        data={visibleItems}
        numColumns={viewMode === 'grid' ? 2 : 1}
        columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={listHeader}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={Platform.OS === 'android'}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        ListFooterComponent={<PoweredBy />}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
        ]}
        ItemSeparatorComponent={() => <View style={styles.itemGap} />}
        renderItem={({ item, index }) => {
          const shouldAnimate = !reduceMotion && index < 6;
          if (viewMode === 'grid') {
            return (
              <Animated.View
                entering={shouldAnimate ? FadeInDown.delay(index * 45).duration(240) : undefined}
                style={styles.gridCell}>
                <HapticPressable
                  haptic="light"
                  scaleTo={0.97}
                  borderRadius={20}
                  onPress={() => onSelectItem(item)}
                  style={styles.gridCard}>
                  <Image
                    source={ADGURU_COVERS[item.coverVariant]}
                    style={styles.gridThumb}
                    contentFit="cover"
                  />
                  <DurationBadge label={item.durationLabel} />
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={styles.gridGuru} numberOfLines={2}>
                    {item.guruName} · {item.priceLabel}
                  </Text>
                </HapticPressable>
              </Animated.View>
            );
          }

          return (
            <Animated.View
              entering={shouldAnimate ? FadeInDown.delay(index * 45).duration(240) : undefined}>
              <HapticPressable
                haptic="light"
                scaleTo={0.985}
                borderRadius={20}
                onPress={() => onSelectItem(item)}
                accessibilityRole="button"
                accessibilityLabel={item.title}
                style={styles.courseCard}>
                <Image
                  source={ADGURU_COVERS[item.coverVariant]}
                  style={styles.courseThumb}
                  contentFit="cover"
                />

                <View style={styles.cardBody}>
                  <View style={styles.pillsRow}>
                    <DurationBadge label={item.durationLabel} />
                    <PriceBadge label={item.priceLabel} />
                  </View>

                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {item.title}
                  </Text>

                  <View style={styles.metaRow}>
                    <TopicTagBadge label={item.badgeTag} />
                    <LocationMeta city={item.city} />
                  </View>

                  <GuruMiniCard name={item.guruName} />
                </View>
              </HapticPressable>
            </Animated.View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="school-outline" size={32} color={BrandColors.primary} />
            <Text style={styles.emptyTitle}>No sessions match that filter</Text>
            <Text style={styles.emptySub}>
              Clear the search query or category filter to view all AdGuru offerings.
            </Text>
          </View>
        }
      />
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADGURU_PALETTE.lightCanvas,
    },
    listContent: {
      paddingHorizontal: 16,
    },
    bannerBleed: {
      marginHorizontal: -16,
    },
    headerBelow: {
      paddingTop: 14,
      gap: 14,
      marginBottom: 14,
    },
    searchBoxNew: {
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
    searchInputNew: {
      flex: 1,
      fontFamily: SwitzerFonts.regular,
      fontSize: 14,
      color: t.text,
      paddingVertical: 0,
      includeFontPadding: false,
    },
    searchSection: { marginTop: 0 },
    chipsLayer: { position: 'absolute', top: 0, left: 0, right: 0 },
    searchBoxFixed: { position: 'absolute', top: 1, left: 0, paddingHorizontal: 14.5, overflow: 'hidden' },
    catRow: { paddingEnd: 16 + 50, paddingVertical: 4, gap: 8 },
    catChipNew: {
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
    catChipNewSelected: {
      borderColor: BrandColors.primary,
      backgroundColor: t.scheme === 'dark' ? t.primaryTint : '#FFF2F2',
    },
    catLabelNew: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      lineHeight: 22,
      letterSpacing: -0.4,
      includeFontPadding: false,
      color: t.text,
    },
    headingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 0 },
    heroTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.6,
      color: t.text,
    },
    segmentWrap: {
      flexDirection: 'row',
      padding: 4,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.7)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.9)',
      ...iosShadow(Shadows.card),
    },
    segmentBtn: {
      flex: 1,
      paddingVertical: 9,
      paddingHorizontal: 4,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segmentBtnActive: {
      backgroundColor: BrandColors.primary,
      ...Shadows.buttonGlow,
    },
    segmentText: {
      fontSize: 13,
      color: t.text,
      fontFamily: SwitzerFonts.regular,
    },
    segmentTextActive: {
      color: '#FFFFFF',
      fontFamily: SwitzerFonts.semibold,
    },
    searchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    searchBox: {
      flex: 1,
      minHeight: 45,
      borderRadius: 16,
      paddingHorizontal: 14,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.72)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.9)',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      ...iosShadow(Shadows.card),
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      color: t.text,
    },
    viewToggleWrap: {
      width: 92,
      height: 45,
      padding: 4,
      borderRadius: 16,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.72)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.9)',
      flexDirection: 'row',
      ...iosShadow(Shadows.card),
    },
    viewToggleBtn: {
      flex: 1,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
    },
    viewToggleBtnActive: {
      backgroundColor: BrandColors.primary,
    },
    chipsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    catChip: {
      width: '48.5%',
      minHeight: 42,
      paddingHorizontal: 10,
      borderRadius: 14,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.72)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.9)',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      ...iosShadow(Shadows.card),
    },
    catChipActive: {
      borderColor: BrandColors.primary,
      backgroundColor: t.primaryTint,
    },
    catChipIcon: {
      width: 26,
      height: 26,
    },
    catChipLabel: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      color: t.text,
      flexShrink: 1,
    },
    catChipLabelActive: {
      color: BrandColors.primary,
    },
    sectionHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      lineHeight: 28,
      color: t.text,
      marginTop: 4,
    },
    itemGap: {
      height: 12,
    },
    courseCard: {
      flexDirection: 'row',
      padding: 14,
      borderRadius: 20,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.8)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.94)',
      gap: 14,
      ...iosShadow(Shadows.card),
    },
    courseThumb: {
      width: 132,
      height: 146,
      borderRadius: 16,
      backgroundColor: t.surfaceAlt,
    },
    cardBody: {
      flex: 1,
      gap: 9,
      justifyContent: 'center',
    },
    pillsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    cardTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      lineHeight: 22,
      color: t.text,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
    },
    gridRow: {
      gap: 10,
    },
    gridCell: {
      flex: 1,
    },
    gridCard: {
      padding: 12,
      borderRadius: 20,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.82)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.94)',
      gap: 8,
      ...iosShadow(Shadows.card),
    },
    gridThumb: {
      width: '100%',
      height: 112,
      borderRadius: 14,
      backgroundColor: t.surfaceAlt,
    },
    gridGuru: {
      fontSize: 12,
      color: t.textMuted,
    },
    emptyWrap: {
      alignItems: 'center',
      paddingVertical: 48,
      paddingHorizontal: 24,
      gap: 8,
    },
    emptyTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 18,
      color: t.text,
    },
    emptySub: {
      fontSize: 14,
      color: t.textMuted,
      textAlign: 'center',
      lineHeight: 20,
    },
  });
