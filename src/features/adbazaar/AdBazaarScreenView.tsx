import React, { useMemo, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  Pressable,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeInDown,
  FadeInRight,
  LinearTransition,
  Easing,
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { PagerDot, usePagerScroll } from '@/components/ui/PagerDots';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import {
  SwipeBackContainer,
  SwipeBackHandle,
  useIsPeek,
} from '@/components/navigation/SwipeBackContainer';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Radii, Shadows, iosShadow } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { ExploreCloud } from './ExploreCloud';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { HomeTopBar } from '@/features/home/HomeTopBar';
import { ListingBadges } from './ListingBadges';
import { JobListing } from './PopularJobs';
import { AllFreelancersView } from './AllFreelancersView';
import { TalentProfileView } from '@/features/jobpost/TalentProfileView';
import {
  ADBAZAAR_CATEGORY_CLOUD,
  ADBAZAAR_FEATURED_OPPORTUNITIES,
  ADBAZAAR_FREELANCERS,
  ADBAZAAR_LATEST_LISTINGS,
  ADBAZAAR_QUICK_CATEGORIES,
  AdBazaarCloudCategory,
  AdBazaarFreelancer,
  AdBazaarOpportunity,
  AdBazaarQuickCategory,
  toAdBazaarJobListing,
} from './adBazaarData';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

/** Last vertical scroll offset so the frozen back-preview matches the live scroll position. */
let lastScrollY = 0;

const BAZAAR_PALETTE = {
  lightCanvas: '#F9F2F2',
  lightTopWash: '#F7CFD1',
  darkTopWash: '#3A1418',
  accent: '#EC2029',
  success: '#16A34A',
  ink: '#3A3A3A',
  muted: '#777777',
  brandAd: '#111827',
  brandStreet: '#4B5563',
  rateText: '#C92F35',
  rateTint: 'rgba(201, 47, 53, 0.10)',
  budgetTint: 'rgba(236, 32, 41, 0.10)',
  ctaLightStops: ['#F4A5A8', '#FBE9EA', '#FFFFFF', '#E3F1FA', '#90C9EC'] as const,
  ctaDarkStops: ['#7A2D33', '#3A1D22', '#1A1A1F', '#1B2D3D', '#2C5878'] as const,
} as const;

const FREELANCER_CARD_W = 168;
const FREELANCER_GAP = 12;

export interface ServiceCategory {
  id: string;
  label: string;
}

interface AdBazaarScreenViewProps {
  onBack: () => void;
  /** Screen revealed underneath while this page slides away (swipe / hardware back). */
  renderPreviousScreen?: () => React.ReactNode;
  onSelectCategory?: (category: AdBazaarQuickCategory) => void;
  onPressJob?: (job: JobListing) => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  /** Opens the Add (post an ad) flow, same as the + tab. */
  onPostAd?: () => void;
  /** True while another page is open on top (job details, category, Add flow...): pauses the Explore cloud. */
  paused?: boolean;
}

const SectionHeading: React.FC<{
  prefix: string;
  accent: string;
  center?: boolean;
  action?: string;
  onAction?: () => void;
}> = ({ prefix, accent, center, action, onAction }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={[styles.sectionHeaderRow, center && styles.sectionHeaderCentered]}>
      <Text accessibilityRole="header" style={[styles.sectionTitle, center && styles.centerText]}>
        <Text>{prefix}</Text>
        <Text style={styles.sectionTitleAccent}>{accent}</Text>
      </Text>
      {action ? (
        <HapticPressable
          haptic="selection"
          scaleTo={0.96}
          borderRadius={Radii.sm}
          onPress={onAction}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel={action}>
          <Text maxFontSizeMultiplier={1.35} style={styles.viewAllLink}>
            {action}
          </Text>
        </HapticPressable>
      ) : null}
    </View>
  );
};

const FeaturedOpportunityCard: React.FC<{
  item: AdBazaarOpportunity;
  showPastelWash?: boolean;
  onOpenDetails: () => void;
}> = React.memo(({ item, showPastelWash, onOpenDetails }) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();

  return (
    <HapticPressable
      haptic="light"
      scaleTo={0.985}
      borderRadius={20}
      onPress={onOpenDetails}
      accessibilityRole="button"
      accessibilityLabel={`${item.title} by ${item.company}, Est. budget ${item.budgetShort}`}
      style={styles.jobCard}>
      {showPastelWash ? (
        <LinearGradient
          colors={[theme.washPink, theme.surface, theme.washBlue]}
          locations={[0, 0.48, 1]}
          start={{ x: 0, y: 0.1 }}
          end={{ x: 1, y: 0.9 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}

      <ListingBadges featured promoted={item.promoted} />

      {/* Top Row: Square Avatar + Title/Company */}
      <View style={styles.featuredTopRow}>
        <View style={styles.featuredTitleGroup}>
          <LinearGradient
            colors={item.avatarColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.featuredSquareAvatar}>
            <Text maxFontSizeMultiplier={1.25} style={styles.featuredAvatarText}>
              {item.initials}
            </Text>
          </LinearGradient>
          <View style={styles.featuredTitleTextCol}>
            <Text style={styles.jobTitleFeatured} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.jobCompany} numberOfLines={2}>
              {item.company}
            </Text>
          </View>
        </View>
      </View>

      {item.description ? (
        <Text style={styles.jobDescription} numberOfLines={2}>
          {item.description}
        </Text>
      ) : null}

      {/* Tag + posted time + budget, one row */}
      <View style={styles.jobFooterSplitRow}>
        <View style={styles.jobFooterMeta}>
          <View style={[styles.tagPill, { backgroundColor: item.tagBg }]}>
            <Text maxFontSizeMultiplier={1.3} style={[styles.tagPillText, { color: item.tagColor }]}>
              {item.tag}
            </Text>
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.postedText}>
            {item.posted}
          </Text>
        </View>
        <View style={styles.budgetGlassPill}>
          <Text maxFontSizeMultiplier={1.25} style={styles.budgetValueText}>
            PKR {item.budgetShort.replace('-', '–')}
          </Text>
        </View>
      </View>
    </HapticPressable>
  );
});

const LatestListingCard: React.FC<{
  item: AdBazaarOpportunity;
  showPastelWash?: boolean;
  applied?: boolean;
  onPressCard: () => void;
  onApply: () => void;
}> = React.memo(({ item, showPastelWash, applied, onPressCard, onApply }) => {
  const isProvider = true; // anyone can apply (seeker/provider split removed for now)
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();

  return (
    <View style={styles.jobCard}>
      {showPastelWash ? (
        <LinearGradient
          colors={[theme.washPink, theme.surface, theme.washBlue]}
          locations={[0, 0.48, 1]}
          start={{ x: 0, y: 0.1 }}
          end={{ x: 1, y: 0.9 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}

      <ListingBadges featured={item.featured} promoted={item.promoted} />

      <View style={styles.listingTopRow}>
        <HapticPressable haptic="light" scaleTo={0.985} borderRadius={0} onPress={onPressCard} accessibilityRole="button" accessibilityLabel={`${item.title} by ${item.company}, Est. budget ${item.budgetShort}`} style={styles.listingMainText}>
          <Text style={styles.jobTitleListing} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.jobCompany} numberOfLines={2}>
            {item.company}
          </Text>
        </HapticPressable>

        {isProvider ? (
          <HapticPressable
            haptic={applied ? 'none' : 'medium'}
            scaleTo={0.94}
            borderRadius={10}
            onPress={onApply}
            hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
            accessibilityRole="button"
            accessibilityLabel={applied ? `Proposal sent for ${item.title}` : `Send proposal for ${item.title}`}
            style={[styles.primarySmallBtn, applied && styles.appliedSmallBtn]}>
            <Text maxFontSizeMultiplier={1.3} style={styles.primarySmallBtnText}>
              {applied ? 'Sent' : 'Send proposal'}
            </Text>
          </HapticPressable>
        ) : null}
      </View>

      <View style={styles.jobFooterSplitRow}>
        <View style={styles.jobFooterMeta}>
          <View style={[styles.tagPill, { backgroundColor: item.tagBg }]}>
            <Text maxFontSizeMultiplier={1.3} style={[styles.tagPillText, { color: item.tagColor }]}>
              {item.tag}
            </Text>
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.postedText}>
            {item.posted}
          </Text>
        </View>

        <View style={styles.budgetTintPill}>
          <Text maxFontSizeMultiplier={1.25} style={styles.budgetLabelText}>
            Est. budget:{' '}
          </Text>
          <Text maxFontSizeMultiplier={1.25} style={styles.budgetValueText}>
            {item.budgetShort}
          </Text>
        </View>
      </View>
    </View>
  );
});

        const FreelancerCard: React.FC<{
  item: AdBazaarFreelancer;
        showPastelWash?: boolean;
  onViewProfile: () => void;
}> = React.memo(({item, showPastelWash, onViewProfile}) => {
  const styles = useThemedStyles(createStyles);
        const theme = useAppTheme();

        return (
        <HapticPressable
          haptic="light"
          scaleTo={0.97}
          borderRadius={20}
          onPress={onViewProfile}
          accessibilityRole="button"
          accessibilityLabel={`View profile for ${item.name}`}
          style={[styles.freelancerCard, { width: FREELANCER_CARD_W }]}>
          {showPastelWash ? (
            <LinearGradient
              colors={[theme.washPink, theme.surface, theme.washBlue]}
              locations={[0, 0.5, 1]}
              start={{ x: 0.9, y: 0 }}
              end={{ x: 0.1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          ) : null}

          <LinearGradient
            colors={item.avatarColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.freelancerAvatar, { shadowColor: item.shadowColor }]}>
            <Text maxFontSizeMultiplier={1.2} style={styles.freelancerAvatarText}>
              {item.initials}
            </Text>
          </LinearGradient>

          <View style={styles.freelancerNameBlock}>
            <Text style={styles.freelancerName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.freelancerRole} numberOfLines={1}>
              {item.role}
            </Text>
          </View>

          <View style={styles.freelancerRateRow}>
            <View style={styles.ratePill}>
              <Text maxFontSizeMultiplier={1.2} style={styles.ratePillText} numberOfLines={1}>
                {item.rateLabel}
              </Text>
            </View>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={10} color={BAZAAR_PALETTE.accent} />
              <Text maxFontSizeMultiplier={1.2} style={styles.ratingText}>
                {item.rating}
              </Text>
            </View>
          </View>
        </HapticPressable>
        );
});

        export const AdBazaarScreenView: React.FC<AdBazaarScreenViewProps> = ({
          onBack,
          renderPreviousScreen,
          onSelectCategory,
          onPressJob,
          onOpenSearch,
          onOpenNotifications,
          onPostAd,
          paused = false,
}) => {
  const styles = useThemedStyles(createStyles);
          const theme = useAppTheme();
          const insets = useSafeAreaInsets();
          const inPeek = useIsPeek();
          const reduceMotion = useReducedMotion();
          const {width: windowWidth } = useWindowDimensions();

          const swipeBackRef = useRef<SwipeBackHandle>(null);
  const profileSwipeRef = useRef<SwipeBackHandle>(null);
            const searchInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
              const scrollRef = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  const sticky = useStickyBar(220);

                const [query, setQuery] = useState('');
                const [selectedQuickCatId, setSelectedQuickCatId] = useState<string | null>(null);
                const [selectedCloudFilter, setSelectedCloudFilter] = useState<string | null>(null);
                const [appliedJobIds, setAppliedJobIds] = useState<Record<string, boolean>>({ });
  const freelancerPager = usePagerScroll();
                  const [activeFreelancer, setActiveFreelancer] = useState<AdBazaarFreelancer | null>(null);
  const [showAllFreelancers, setShowAllFreelancers] = useState(false);
                  const [postJobOpen, setPostJobOpen] = useState(false);
                  const [notificationsOpen, setNotificationsOpen] = useState(false);
                  const [postTitle, setPostTitle] = useState('');
                  const [postSubmitted, setPostSubmitted] = useState(false);
                  const [hiredFreelancerIds, setHiredFreelancerIds] = useState<Record<string, boolean>>({ });

                    const searchFocus = useSharedValue(0);
  const searchBorderStyle = useAnimatedStyle(() => ({
                      borderColor:
      searchFocus.value > 0.5
                    ? 'rgba(236, 32, 41, 0.45)'
                    : theme.scheme === 'dark'
                    ? 'rgba(255, 255, 255, 0.14)'
                    : 'rgba(255, 255, 255, 0.92)',
  }));

  // Search starts as a round icon button and grows to the full bar when tapped.
  const [searchOpen, setSearchOpen] = useState(false);
  const searchExpand = useSharedValue(0);
  const searchFullW = useSharedValue(0);
  const searchBoxAnim = useAnimatedStyle(() => ({
    width: searchFullW.value > 0 ? interpolate(searchExpand.value, [0, 1], [46, searchFullW.value]) : 46,
  }));
  const searchInputAnim = useAnimatedStyle(() => ({
    opacity: interpolate(searchExpand.value, [0.35, 1], [0, 1], Extrapolation.CLAMP),
  }));
  // Chips live in one absolutely positioned strip that only translates (no relayout while animating):
  // beside the icon when collapsed, below the full bar when open.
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

                    const [cloudActive, setCloudActive] = useState(false);
  const cloudBox = useRef({ y: 0, h: 0 });
  const scrollYRef = useRef(0);
  const { height: windowHeight } = useWindowDimensions();
  const updateCloud = () => {
    const { y, h } = cloudBox.current;
    if (!h) return;
    const top = scrollYRef.current;
    const onScreen = top + windowHeight * 0.85 > y + 140 && top < y + h - 60;
    setCloudActive((prev) => (prev === onScreen ? prev : onScreen));
  };
  const onCloudLayout = (e: LayoutChangeEvent) => {
    cloudBox.current = { y: e.nativeEvent.layout.y, h: e.nativeEvent.layout.height };
    updateCloud();
  };
  const trackScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    lastScrollY = e.nativeEvent.contentOffset.y;
    scrollYRef.current = lastScrollY;
    updateCloud();
  };
  React.useEffect(() => {
    if (!inPeek) lastScrollY = 0; // a freshly opened page starts at the top
                      if (!inPeek) lastScrollY = 0;
  }, [inPeek]);

  const handleHeaderBack = () => {
    if (swipeBackRef.current) {
                        swipeBackRef.current.goBack();
    } else {
                        onBack();
    }
  };

  const activeQuickCat = ADBAZAAR_QUICK_CATEGORIES.find((c) => c.id === selectedQuickCatId);
                      const effectiveCategoryFilter = selectedCloudFilter ?? activeQuickCat?.filterKey ?? null;
                      const normalizedQuery = query.trim().toLowerCase();

  const matchesItem = (item: AdBazaarOpportunity) => {
    if (
                      effectiveCategoryFilter &&
                      !item.tag.toLowerCase().includes(effectiveCategoryFilter.toLowerCase()) &&
                      !item.title.toLowerCase().includes(effectiveCategoryFilter.toLowerCase())
                      ) {
      return false;
    }
                      if (!normalizedQuery) return true;
                      return (
                      item.title.toLowerCase().includes(normalizedQuery) ||
                      item.company.toLowerCase().includes(normalizedQuery) ||
                      item.location.toLowerCase().includes(normalizedQuery) ||
                      item.tag.toLowerCase().includes(normalizedQuery) ||
                      (item.description ?? '').toLowerCase().includes(normalizedQuery)
                      );
  };

                      const filteredFeatured = useMemo(
    () => ADBAZAAR_FEATURED_OPPORTUNITIES.filter(matchesItem),
                      [normalizedQuery, effectiveCategoryFilter],
                      );

                      const filteredListings = useMemo(
    () => {
      // Paid promotions first, then featured, then the rest (stable).
      const rank = (i: AdBazaarOpportunity) => (i.promoted ? 0 : i.featured ? 1 : 2);
      return ADBAZAAR_LATEST_LISTINGS.filter(matchesItem).sort((a, b) => rank(a) - rank(b));
    },
                      [normalizedQuery, effectiveCategoryFilter],
                      );

  const filteredFreelancers = useMemo(() => {
    if (!normalizedQuery) return ADBAZAAR_FREELANCERS;
                      return ADBAZAAR_FREELANCERS.filter(
      (f) =>
                      f.name.toLowerCase().includes(normalizedQuery) ||
                      f.role.toLowerCase().includes(normalizedQuery) ||
                      f.city.toLowerCase().includes(normalizedQuery),
                      );
  }, [normalizedQuery]);

  const handleQuickCategoryPress = (cat: AdBazaarQuickCategory) => {
    Haptics.selectionAsync().catch(() => { });
    if (onSelectCategory) {
      onSelectCategory(cat);
      return;
    }
    setSelectedCloudFilter(null);
    setSelectedQuickCatId((prev) => (prev === cat.id ? null : cat.id));
  };

  const handleCloudCategoryPress = (bubble: AdBazaarCloudCategory) => {
                        Haptics.selectionAsync().catch(() => { });
                      setSelectedQuickCatId(null);
    setSelectedCloudFilter((prev) =>
                      prev === bubble.filterKey ? null : bubble.filterKey,
                      );
                      scrollRef.current?.scrollTo({y: 420, animated: true });
  };

  const handleOpenJob = (item: AdBazaarOpportunity) => {
                        onPressJob?.(toAdBazaarJobListing(item));
  };

  const handleApplyInline = (item: AdBazaarOpportunity) => {
    // Freelancers send their proposal from the job page ("Apply to this role").
    handleOpenJob(item);
  };

  const clearAllFilters = () => {
                          Haptics.selectionAsync().catch(() => { });
                        setQuery('');
                        setSelectedQuickCatId(null);
                        setSelectedCloudFilter(null);
  };


  const isDark = theme.scheme === 'dark';
  const canvas = isDark ? theme.canvas : BAZAAR_PALETTE.lightCanvas;
  const topWashColors: readonly [string, string] = isDark
    ? [BAZAAR_PALETTE.darkTopWash, theme.canvas]
    : [BAZAAR_PALETTE.lightTopWash, BAZAAR_PALETTE.lightCanvas];
  const noMatches =
    filteredFeatured.length === 0 && filteredListings.length === 0 && filteredFreelancers.length === 0;
  const trackScrollY = (y: number) => {
    if (inPeek) return;
    lastScrollY = y;
    scrollYRef.current = y;
    updateCloud();
  };
  const stickyScrollY = sticky.scrollY; // capture only the shared value in the worklet, not the whole `sticky` (it holds a view ref)
  const lastSent = useSharedValue(-1000);
  const onScrollTrack = useAnimatedScrollHandler({
    onScroll: (e) => {
      stickyScrollY.value = e.contentOffset.y;
      const y = e.contentOffset.y;
      if (Math.abs(y - lastSent.value) > 48 || (y <= 0 && lastSent.value !== 0)) {
        lastSent.value = y;
        scheduleOnRN(trackScrollY, y);
      }
    },
    onEndDrag: (e) => {
      lastSent.value = e.contentOffset.y;
      scheduleOnRN(trackScrollY, e.contentOffset.y);
    },
    onMomentumEnd: (e) => {
      lastSent.value = e.contentOffset.y;
      scheduleOnRN(trackScrollY, e.contentOffset.y);
    },
  });
  const cloudStyles = useMemo(
    () => ({
      box: styles.exploreBox,
      pos: styles.explorePos,
      pill: styles.explorePill,
      pillSelected: styles.explorePillSelected,
      title: styles.explorePillTitle,
      count: styles.explorePillCount,
    }),
    [styles],
  );

  return (
    <SwipeBackContainer
      ref={swipeBackRef}
      onBack={onBack}
      enabled={!showAllFreelancers && !activeFreelancer}
      backgroundColor={canvas}
      renderPrevious={renderPreviousScreen}
      previousMounted>
      <View style={[styles.root, { backgroundColor: canvas }]}>
        <ScreenStatusBar style="light" />
        <Animated.View
          entering={reduceMotion ? undefined : FadeInRight.duration(260)}
          style={[styles.root, { backgroundColor: canvas }]}>
          <Animated.ScrollView keyboardDismissMode="on-drag"
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            scrollEventThrottle={16}
            onScroll={onScrollTrack}
            contentOffset={inPeek ? { x: 0, y: lastScrollY } : undefined}
            contentContainerStyle={{ paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE }}>
            {/* Red header: AdBazaar banner artwork + Home-style icon row */}
            <View style={[styles.headerContainer, { minHeight: insets.top + 220 }]}>
              <Image
                source={require('@/assets/images/categories/adbazaar.png')}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                contentPosition="bottom"
                accessibilityLabel="AdBazaar - Seek/offer services"
              />

              <View style={[styles.hdrTopRow, { paddingTop: Math.max(insets.top, 16) }]}>
                <HomeTopBar
                  tone="onLight"
                  ink="#111111"
                  chipColor="rgba(255, 255, 255, 0.5)"
                  minimal
                  onBack={handleHeaderBack}
                  onOpenNotifications={() => {
                    if (onOpenNotifications) {
                      onOpenNotifications();
                    } else {
                      setNotificationsOpen(true);
                    }
                  }}
                />
              </View>
            </View>

            {/* Search Bar below the merged header card */}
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
                  {ADBAZAAR_QUICK_CATEGORIES.map((cat) => {
                    const selected = selectedQuickCatId === cat.id;
                    return (
                      <HapticPressable
                        key={cat.id}
                        haptic="selection"
                        scaleTo={0.95}
                        borderRadius={14}
                        onPress={() => handleQuickCategoryPress(cat)}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        accessibilityLabel={cat.label}
                        style={[styles.quickCategoryChip, selected && styles.quickCategoryChipSelected]}>
                        {cat.iconAsset ? (
                          <Image
                            source={cat.iconAsset}
                            style={{ width: cat.iconWidth, height: cat.iconHeight }}
                            contentFit="contain"
                          />
                        ) : (
                          <Ionicons
                            name={(cat.iconName ?? 'apps-outline') as React.ComponentProps<typeof Ionicons>['name']}
                            size={22}
                            color={BAZAAR_PALETTE.accent}
                          />
                        )}
                        <Text maxFontSizeMultiplier={1.3} style={styles.quickCategoryLabel}>
                          {cat.label}
                        </Text>
                      </HapticPressable>
                    );
                  })}
                </ScrollView>
              </Animated.View>
              <Animated.View
                style={[styles.searchBox, styles.searchBoxFixed, searchBorderStyle, searchBoxAnim]}>
                <Ionicons name="search-outline" size={17} color={BAZAAR_PALETTE.accent} />
                <Animated.View style={[{ flex: 1, marginLeft: 12 }, searchInputAnim]} pointerEvents={searchOpen ? 'auto' : 'none'}>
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
                  placeholder="Search for services"
                  placeholderTextColor={isDark ? theme.textMuted : BAZAAR_PALETTE.muted}
                  returnKeyType="search"
                  autoComplete="off"
                  autoCorrect={false}
                  underlineColorAndroid="transparent"
                  selectionColor={BAZAAR_PALETTE.accent}
                  cursorColor={BAZAAR_PALETTE.accent}
                  style={styles.searchInput}
                  accessibilityLabel="Search for services"
                />
                </Animated.View>
                {query.length > 0 ? (
                  <TouchableOpacity
                    onPress={() => setQuery('')}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search">
                    <Ionicons
                      name="close-circle"
                      size={17}
                      color={isDark ? theme.textMuted : BAZAAR_PALETTE.muted}
                    />
                  </TouchableOpacity>
                ) : null}
                {searchOpen ? null : (
                  <Pressable
                    style={StyleSheet.absoluteFill}
                    onPress={openSearch}
                    accessibilityRole="button"
                    accessibilityLabel="Search for services"
                  />
                )}
              </Animated.View>
            </Animated.View>


            {effectiveCategoryFilter ? (
              <View style={styles.activeFilterRow}>
                <Text style={styles.activeFilterLabel}>
                  Filtered by: {activeQuickCat?.label ?? effectiveCategoryFilter}
                </Text>
                <TouchableOpacity
                  onPress={clearAllFilters}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Text style={styles.clearFilterText}>Reset</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {noMatches ? (
              <View style={styles.emptyCard}>
                <Ionicons name="search-outline" size={32} color={BAZAAR_PALETTE.accent} />
                <Text style={styles.emptyTitle}>No matching services or roles</Text>
                <Text style={styles.emptySubtitle}>
                  Try another search keyword or reset the selected discipline filter.
                </Text>
                <HapticPressable
                  haptic="light"
                  scaleTo={0.94}
                  borderRadius={12}
                  onPress={clearAllFilters}
                  style={styles.emptyResetBtn}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.primarySmallBtnText}>
                    Clear Filters
                  </Text>
                </HapticPressable>
              </View>
            ) : null}

            {filteredFeatured.length > 0 ? (
              <View style={styles.sectionBlock}>
                <SectionHeading
                  prefix="Featured "
                  accent="Projects"
                  action="Browse All"
                  onAction={() =>
                    onSelectCategory?.({
                      id: 'all-listings',
                      label: 'All Listings',
                      filterKey: 'All',
                      iconName: 'sparkles-outline',
                    })
                  }
                />
                <View style={styles.cardStack}>
                  {filteredFeatured.map((item, idx) => (
                    <Animated.View
                      key={item.id}
                      entering={
                        reduceMotion || idx >= 3 ? undefined : FadeInDown.duration(300).delay(idx * 50)
                      }>
                      <FeaturedOpportunityCard
                        item={item}
                        showPastelWash={idx === 0}
                        onOpenDetails={() => handleOpenJob(item)}
                      />
                    </Animated.View>
                  ))}
                </View>
              </View>
            ) : null}

            {filteredListings.length > 0 ? (
              <View style={styles.sectionBlock}>
                <SectionHeading
                  prefix="Latest "
                  accent="Listings"
                  action={effectiveCategoryFilter || query ? 'Reset' : 'Browse All'}
                  onAction={
                    effectiveCategoryFilter || query
                      ? clearAllFilters
                      : () =>
                          onSelectCategory?.({
                            id: 'all-listings',
                            label: 'All Listings',
                            filterKey: 'All',
                            iconName: 'briefcase-outline',
                          })
                  }
                />
                <View style={styles.cardStack}>
                  {filteredListings.map((item, idx) => (
                    <Animated.View
                      key={item.id}
                      entering={
                        reduceMotion || idx >= 3 ? undefined : FadeInDown.duration(300).delay(idx * 45)
                      }>
                      <LatestListingCard
                        item={item}
                        showPastelWash={idx === 0}
                        applied={Boolean(appliedJobIds[item.id])}
                        onPressCard={() => handleOpenJob(item)}
                        onApply={() => handleApplyInline(item)}
                      />
                    </Animated.View>
                  ))}
                </View>
              </View>
            ) : null}

            <View style={styles.sectionBlock} onLayout={onCloudLayout}>
              <SectionHeading prefix="Explore by " accent="Category" center />
              <ExploreCloud
                items={ADBAZAAR_CATEGORY_CLOUD}
                width={Math.max(windowWidth - 32, 280)}
                height={350}
                active={cloudActive && !paused && !showAllFreelancers && !activeFreelancer && !postJobOpen}
                selectedKey={selectedCloudFilter}
                onPressItem={handleCloudCategoryPress}
                styles={cloudStyles}
              />
</View>

            {filteredFreelancers.length > 0 ? (
              <View style={styles.sectionBlock}>
                <SectionHeading
                  prefix="Hire a "
                  accent="Freelancer"
                  action="Browse All"
                  onAction={() => setShowAllFreelancers(true)}
                />
                <Animated.ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  decelerationRate="fast"
                  snapToInterval={FREELANCER_CARD_W + FREELANCER_GAP}
                  {...freelancerPager.scrollProps}
                  contentContainerStyle={styles.freelancerStrip}>
                  {filteredFreelancers.map((freelancer, idx) => (
                    <FreelancerCard
                      key={freelancer.id}
                      item={freelancer}
                      showPastelWash={idx === 0}
                      onViewProfile={() => setActiveFreelancer(freelancer)}
                    />
                  ))}
                </Animated.ScrollView>
                <View style={styles.dotsWrap}>
                  <View style={styles.dotsPill}>
                    {filteredFreelancers.map((f, idx) => (
                      <PagerDot
                        key={f.id}
                        index={idx}
                        count={filteredFreelancers.length}
                        pager={freelancerPager}
                        baseStyle={styles.dot}
                        activeStyle={styles.dotActive}
                      />
                    ))}
                  </View>
                </View>
              </View>
            ) : null}

            <View style={styles.ctaWrap}>
              <View style={styles.ctaBanner}>
                <LinearGradient
                  colors={isDark ? BAZAAR_PALETTE.ctaDarkStops : BAZAAR_PALETTE.ctaLightStops}
                  locations={[0, 0.28, 0.5, 0.72, 1]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={StyleSheet.absoluteFill}
                />
                <Text style={styles.ctaTitle}>
                  <Text>{'Looking for the\n'}</Text>
                  <Text style={styles.sectionTitleAccent}>Right Talent?</Text>
                </Text>
                <Text style={styles.ctaSubtitle}>
                  Post an ad for free and reach thousands of professionals across Pakistan.
                </Text>
                <HapticPressable
                  haptic="light"
                  scaleTo={0.96}
                  borderRadius={12}
                  onPress={() => {
                    if (onPostAd) {
                      onPostAd();
                      return;
                    }
                    setPostSubmitted(false);
                    setPostJobOpen(true);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Post an Ad"
                  style={styles.postJobBtn}>
                  <Text maxFontSizeMultiplier={1.3} style={styles.postJobBtnText}>
                    Post an Ad
                  </Text>
                </HapticPressable>
              </View>
            </View>
          </Animated.ScrollView>
          {inPeek ? null : (
            <StickyTopBar logo="adbazaar"
              sticky={sticky}
              title="AdBazaar"
              onBack={handleHeaderBack}
              onScrollToTop={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
              minimal
              onOpenNotifications={() => {
                if (onOpenNotifications) onOpenNotifications();
                else setNotificationsOpen(true);
              }}
            />
          )}


          {/* All Freelancers Page */}
          {showAllFreelancers ? (
            <AllFreelancersView
              freelancers={ADBAZAAR_FREELANCERS}
              onBack={() => setShowAllFreelancers(false)}
              onSelectFreelancer={(f) => setActiveFreelancer(f)}
              backEnabled={!activeFreelancer}
            />
          ) : null}

          {/* Provider Profile Page (TalentProfileView) */}
          {activeFreelancer ? (
            <View style={[StyleSheet.absoluteFill, { zIndex: 50 }]}>
              <SwipeBackContainer
                ref={profileSwipeRef}
                onBack={() => setActiveFreelancer(null)}
                previousMounted
                backgroundColor={canvas}>
                <TalentProfileView
                  providerName={activeFreelancer.name}
                  providerCity={activeFreelancer.city}
                  providerBio={activeFreelancer.bio}
                  providerRating={activeFreelancer.rating}
                  onBack={() => profileSwipeRef.current?.goBack()}
                  onOpenSearch={onOpenSearch}
                  onOpenNotifications={() => {
                    if (onOpenNotifications) onOpenNotifications();
                    else setNotificationsOpen(true);
                  }}
                />
              </SwipeBackContainer>
            </View>
          ) : null}

                          {/* Quick Post a Job Sheet */}
                          <BottomSheet visible={postJobOpen} onClose={() => setPostJobOpen(false)}>
                            <View style={[styles.sheetBody, { backgroundColor: theme.surface }]}>
                              <View style={styles.sheetHeaderRow}>
                                <Text style={styles.sheetTitle}>Post an Ad on AdBazaar</Text>
                                <TouchableOpacity
                                  onPress={() => setPostJobOpen(false)}
                                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                  accessibilityRole="button"
                                  accessibilityLabel="Close">
                                  <Ionicons name="close" size={22} color={theme.textSecondary} />
                                </TouchableOpacity>
                              </View>

                              <Text style={styles.inputLabel}>Role or Brief Title</Text>
                              <TextInput
                                value={postTitle}
                                onChangeText={setPostTitle}
                                placeholder="e.g. Senior Brand Strategist"
                                placeholderTextColor={theme.textMuted}
                                autoComplete="off"
                                style={styles.sheetInput}
                              />

                              <HapticPressable
                                haptic="medium"
                                borderRadius={14}
                                onPress={() => {
                                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
                                    () => { },
                                  );
                                  setPostSubmitted(true);
                                  setPostTitle('');
                                }}
                                style={[styles.sheetPrimaryBtn, postSubmitted && styles.appliedSmallBtn]}>
                                <Text maxFontSizeMultiplier={1.3} style={styles.sheetPrimaryBtnText}>
                                  {postSubmitted ? 'Draft Saved for Review' : 'Publish Listing'}
                                </Text>
                              </HapticPressable>
                            </View>
                          </BottomSheet>

                          {/* AdBazaar Activity Sheet */}
                          <BottomSheet
                            visible={notificationsOpen}
                            onClose={() => setNotificationsOpen(false)}>
                            <View style={[styles.sheetBody, { backgroundColor: theme.surface }]}>
                              <View style={styles.sheetHeaderRow}>
                                <Text style={styles.sheetTitle}>AdBazaar Activity</Text>
                                <TouchableOpacity
                                  onPress={() => setNotificationsOpen(false)}
                                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                  accessibilityRole="button"
                                  accessibilityLabel="Close notifications">
                                  <Ionicons name="close" size={22} color={theme.textSecondary} />
                                </TouchableOpacity>
                              </View>
                              <Text style={styles.sheetBio}>
                                2 new featured opportunities match your Strategy & Digital Marketing profile.
                              </Text>
                            </View>
                          </BottomSheet>
        </Animated.View>
      </View>
    </SwipeBackContainer>
  );
};


const createStyles = (t: AppTheme) => {
  const isDark = t.scheme === 'dark';
                      const glassFill = isDark ? t.surface : '#FFFFFF';
                      const glassCardFill = isDark ? t.surface : '#FFFFFF';
                      const glassBorder = isDark ? t.border : '#F0E3E4';
                      const ink = isDark ? t.text : BAZAAR_PALETTE.ink;
                      const muted = isDark ? t.textMuted : BAZAAR_PALETTE.muted;

                      return StyleSheet.create({
                        root: {
                        flex: 1,
    },
                      flexOne: {
                        flex: 1,
    },
                      headerContainer: {
                        backgroundColor: '#EA202A',
                      borderBottomLeftRadius: 28,
                      borderBottomRightRadius: 28,
                      overflow: 'hidden',
                      paddingBottom: 22,
    },
                      topBar: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 16,
    },
                      topLeftGroup: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
    },
                      topRightGroup: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      gap: 5,
    },
                      topCircleBtn: {
                        width: 34,
                      height: 34,
                      borderRadius: 17,
                      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.52)',
                      borderWidth: 1,
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.86)',
                      alignItems: 'center',
                      justifyContent: 'center',
                      ...iosShadow(Shadows.card),
    },
                      brandBadge: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      height: 30,
                      justifyContent: 'center',
    },
                      brandPill: {
                        backgroundColor: '#FFFFFF',
                      borderRadius: 6,
                      borderWidth: 1.5,
                      borderColor: BrandColors.primary,
                      paddingStart: 22,
                      paddingEnd: 9,
                      height: 22,
                      marginStart: 13,
                      justifyContent: 'center',
                      ...iosShadow(Shadows.card),
    },
                      brandEmblem: {
                        position: 'absolute',
                      start: 0,
                      width: 30,
                      height: 30,
    },
                      brandText: {
                        fontSize: 12,
                      letterSpacing: 2.0,
    },
                      brandTextAd: {
                        fontFamily: SwitzerFonts.bold,
                      color: BAZAAR_PALETTE.brandAd,
    },
                      brandTextStreet: {
                        fontFamily: SwitzerFonts.medium,
                      color: BAZAAR_PALETTE.brandStreet,
    },
                      notificationDot: {
                        position: 'absolute',
                      top: 0,
                      start: 1,
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: BAZAAR_PALETTE.accent,
    },
                      coinPill: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      height: 34,
                      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.55)',
                      borderWidth: 1,
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.86)',
                      borderRadius: 14,
                      paddingStart: 8,
                      paddingEnd: 11,
                      gap: 5,
                      ...iosShadow(Shadows.card),
    },
                      coinImage: {
                        width: 20,
                      height: 20,
    },
                      coinCount: {
                        fontSize: 14,
                      fontFamily: SwitzerFonts.semibold,
                      color: ink,
    },
                      topBlur: {
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        zIndex: 1,
    },
                      hdrAwning: {
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
    },
                      hdrTopRow: {
                        paddingHorizontal: 20,
    },
                      hdrLogo: {
                        alignSelf: 'center',
                        width: 208,
                        height: 50,
                        marginTop: 34,
                        borderRadius: 6,
    },
                      hdrTagline: {
                        marginTop: 12,
                        color: '#FFFFFF',
                        fontSize: 20,
                        fontFamily: SwitzerFonts.bold,
                        letterSpacing: 0.2,
                        textAlign: 'center',
    },
                      topBarOverlay: {
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        paddingHorizontal: 16,
                        zIndex: 2,
    },
                      bannerImage: {
                        width: '100%',
                      aspectRatio: 1125 / 720,
    },
                      heroTagline: {
                        marginTop: -4,
                      color: '#FFFFFF',
                      fontSize: 22,
                      fontFamily: SwitzerFonts.bold,
                      letterSpacing: 0.2,
                      textAlign: 'center',
    },
                      titleBlock: {
                        alignItems: 'center',
                        gap: 12,
                        marginTop: 18,
    },
                      adBazaarBadgeWrap: {
                        marginBottom: 14,
                      alignSelf: 'flex-start',
    },
                      adBazaarBadgeImg: {
                        width: 214,
                      height: 51,
                      borderRadius: 6,
    },
                      heroTitle: {
                        fontFamily: SuisseFonts.worksMedium,
                      fontSize: 24,
                      lineHeight: 30,
                      letterSpacing: -0.6,
                      includeFontPadding: false,
                      color: ink,
                      maxWidth: 320,
    },
                      searchSection: {
                        paddingHorizontal: 16,
                      marginTop: 14,
    },
                      searchBox: {
                        height: 46,
                      borderRadius: 23,
                      backgroundColor: glassFill,
                      borderWidth: 1,
                      paddingHorizontal: 16,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
    },
                      searchInput: {
                        flex: 1,
                      fontSize: 14,
                      color: ink,
                      paddingVertical: 0,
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
                      quickCategoriesWrap: {
                        marginTop: 14,
    },
                      quickCategoriesContent: {
                        paddingHorizontal: 16,
                      paddingVertical: 4,
                      gap: 8,
    },
                      quickCategoryChip: {
                        height: 40,
                      borderRadius: 14,
                      backgroundColor: glassFill,
                      borderWidth: 1,
                      borderColor: glassBorder,
                      paddingHorizontal: 11,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 7,
                      ...iosShadow(Shadows.card),
    },
                      quickCategoryChipSelected: {
                        borderColor: BAZAAR_PALETTE.accent,
                      backgroundColor: isDark ? t.primaryTint : '#FFF2F2',
    },
                      quickCategoryLabel: {
                        fontFamily: SuisseFonts.worksMedium,
                      fontSize: 16,
                      lineHeight: 20,
                      letterSpacing: -0.4,
                      includeFontPadding: false,
                      color: ink,
    },
                      activeFilterRow: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingHorizontal: 18,
                      marginTop: 14,
    },
                      activeFilterLabel: {
                        fontSize: 13,
                      color: t.textSecondary,
                      flex: 1,
    },
                      clearFilterText: {
                        fontSize: 13,
                      fontFamily: SwitzerFonts.semibold,
                      color: BAZAAR_PALETTE.accent,
                      textDecorationLine: 'underline',
    },
                      sectionBlock: {
                        marginTop: 24,
                      paddingHorizontal: 16,
    },
                      sectionHeaderRow: {
                        flexDirection: 'row',
                      alignItems: 'flex-end',
                      justifyContent: 'space-between',
                      marginBottom: 14,
    },
                      sectionHeaderCentered: {
                        justifyContent: 'center',
    },
                      sectionTitle: {
                        fontFamily: SuisseFonts.worksMedium,
                      fontSize: 22,
                      lineHeight: 28,
                      letterSpacing: -0.5,
                      includeFontPadding: false,
                      color: ink,
    },
                      sectionTitleAccent: {
                        color: BAZAAR_PALETTE.accent,
    },
                      centerText: {
                        textAlign: 'center',
    },
                      viewAllLink: {
                        fontSize: 13,
                      fontFamily: SwitzerFonts.semibold,
                      color: BAZAAR_PALETTE.accent,
                      textDecorationLine: 'underline',
                      paddingBottom: 2,
    },
                      cardStack: {
                        gap: 12,
    },
                      jobCard: {
                        borderRadius: 20,
                      backgroundColor: glassCardFill,
                      borderWidth: 1,
                      borderColor: glassBorder,
                      padding: 14,
                      gap: 9,
                      overflow: 'hidden',
                      ...iosShadow(Shadows.card),
    },
                      featuredTopRow: {
                        flexDirection: 'row',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 10,
    },
                      featuredTitleGroup: {
                        flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
    },
                      featuredSquareAvatar: {
                        width: 46,
                      height: 46,
                      borderRadius: 12,
                      alignItems: 'center',
                      justifyContent: 'center',
                      shadowColor: BAZAAR_PALETTE.rateText,
                      shadowOffset: {width: 0, height: 4 },
                      shadowOpacity: 0.25,
                      shadowRadius: 8,
    },
                      featuredAvatarText: {
                        color: '#FFFFFF',
                      fontSize: 16,
                      fontFamily: SwitzerFonts.black,
                      letterSpacing: 0.4,
    },
                      featuredTitleTextCol: {
                        flex: 1,
                      gap: 3,
    },
                      listingTopRow: {
                        flexDirection: 'row',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 12,
    },
                      listingMainText: {
                        flex: 1,
                      gap: 8,
    },
                      jobTitleFeatured: {
                        fontFamily: SuisseFonts.worksMedium,
                      fontSize: 18,
                      lineHeight: 23,
                      letterSpacing: -0.4,
                      includeFontPadding: false,
                      color: ink,
    },
                      jobTitleListing: {
                        fontFamily: SuisseFonts.worksMedium,
                      fontSize: 20,
                      lineHeight: 25,
                      letterSpacing: -0.4,
                      includeFontPadding: false,
                      color: ink,
    },
                      jobCompany: {
                        fontSize: 13,
                      color: t.textSecondary,
    },
                      locationRow: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
    },
                      locationText: {
                        fontSize: 12,
                      color: muted,
    },
                      jobDescription: {
                        fontSize: 14,
                      lineHeight: 19,
                      color: isDark ? t.textSecondary : BAZAAR_PALETTE.muted,
    },
                      jobFooterSplitRow: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
    },
                      jobFooterMeta: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                      flexShrink: 1,
    },
                      tagPill: {
                        paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 15,
    },
                      tagPillText: {
                        fontSize: 12,
                      fontFamily: SwitzerFonts.medium,
    },
                      postedText: {
                        fontSize: 11,
                      color: muted,
    },
                      budgetGlassPill: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: 9,
                      paddingVertical: 5,
                      borderRadius: 12,
                      backgroundColor: isDark ? t.surfaceAlt : '#FBF4F4',
                      borderWidth: 1,
                      borderColor: isDark ? t.border : 'rgba(255, 255, 255, 0.78)',
    },
                      budgetTintPill: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: 9,
                      paddingVertical: 5,
                      borderRadius: 15,
                      backgroundColor: isDark ? t.primaryTint : BAZAAR_PALETTE.budgetTint,
    },
                      budgetLabelText: {
                        fontSize: 11,
                      color: muted,
    },
                      budgetValueText: {
                        fontSize: 11,
                      fontFamily: SwitzerFonts.semibold,
                      color: ink,
    },
                      primarySmallBtn: {
                        backgroundColor: BAZAAR_PALETTE.accent,
                      height: 28,
                      paddingHorizontal: 14,
                      borderRadius: 10,
                      alignItems: 'center',
                      justifyContent: 'center',
                      ...iosShadow(Shadows.buttonGlow),
    },
                      appliedSmallBtn: {
                        backgroundColor: BAZAAR_PALETTE.success,
    },
                      primarySmallBtnText: {
                        color: '#FFFFFF',
                      fontSize: 12,
                      fontFamily: SwitzerFonts.semibold,
    },
                      exploreBox: {
                        height: 350,
                      borderRadius: 20,
                      backgroundColor: glassFill,
                      borderWidth: 1,
                      borderColor: glassBorder,
                      overflow: 'hidden',
                      alignSelf: 'center',
                      ...iosShadow(Shadows.card),
    },
                      explorePos: {
                        position: 'absolute',
    },
                      explorePill: {
                      backgroundColor: isDark ? t.surfaceAlt : '#FFFFFF',
                      borderWidth: 1,
                      borderColor: glassBorder,
                      borderRadius: 14,
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 4,
                      ...iosShadow(Shadows.card),
    },
                      explorePillSelected: {
                        borderColor: BAZAAR_PALETTE.accent,
                      borderWidth: 1.5,
    },
                      explorePillTitle: {
                        fontFamily: SuisseFonts.worksMedium,
                      fontSize: 14,
                      lineHeight: 18,
                      letterSpacing: -0.3,
                      includeFontPadding: false,
    },
                      explorePillCount: {
                        fontSize: 12,
                      color: muted,
    },
                      freelancerStrip: {
                        gap: FREELANCER_GAP,
                      paddingVertical: 4,
    },
                      freelancerCard: {
                        borderRadius: 20,
                      backgroundColor: glassCardFill,
                      borderWidth: 1,
                      borderColor: glassBorder,
                      padding: 15,
                      gap: 13,
                      overflow: 'hidden',
                      ...iosShadow(Shadows.card),
    },
                      freelancerAvatar: {
                        width: 46,
                      height: 46,
                      borderRadius: 23,
                      alignItems: 'center',
                      justifyContent: 'center',
                      shadowOffset: {width: 0, height: 4 },
                      shadowOpacity: 0.35,
                      shadowRadius: 8,
    },
                      freelancerAvatarText: {
                        color: '#FFFFFF',
                      fontSize: 16,
                      fontFamily: SwitzerFonts.black,
                      letterSpacing: 0.4,
    },
                      freelancerNameBlock: {
                        gap: 4,
    },
                      freelancerName: {
                        fontFamily: SuisseFonts.worksMedium,
                      fontSize: 15,
                      lineHeight: 20,
                      includeFontPadding: false,
                      color: ink,
    },
                      freelancerRole: {
                        fontSize: 12,
                      color: muted,
    },
                      freelancerRateRow: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 4,
    },
                      ratePill: {
                        backgroundColor: BAZAAR_PALETTE.rateTint,
                      borderRadius: 12,
                      paddingHorizontal: 7,
                      paddingVertical: 5,
                      flexShrink: 1,
    },
                      ratePillText: {
                        fontSize: 11,
                      color: BAZAAR_PALETTE.rateText,
                      fontFamily: SwitzerFonts.medium,
    },
                      ratingRow: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      gap: 2,
    },
                      ratingText: {
                        fontSize: 11,
                      fontFamily: SwitzerFonts.medium,
                      color: ink,
    },
                      viewProfileBtn: {
                        height: 32,
                      borderRadius: 10,
                      backgroundColor: BAZAAR_PALETTE.accent,
                      alignItems: 'center',
                      justifyContent: 'center',
                      ...iosShadow(Shadows.buttonGlow),
    },
                      viewProfileBtnText: {
                        color: '#FFFFFF',
                      fontSize: 12,
                      fontFamily: SwitzerFonts.semibold,
    },
                      dotsWrap: {
                        alignItems: 'center',
                      marginTop: 12,
    },
                      dotsPill: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: isDark ? t.surfaceAlt : '#FFFFFF',
                      borderRadius: 999,
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      gap: 6,
                      borderWidth: 1,
                      borderColor: glassBorder,
    },
                      dot: {
                        width: 6,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: isDark ? 'rgba(255,255,255,0.25)' : 'rgba(0, 0, 0, 0.15)',
    },
                      dotActive: {
                        width: 18,
                      backgroundColor: BAZAAR_PALETTE.accent,
    },
                      ctaWrap: {
                        marginTop: 26,
                      paddingHorizontal: 16,
    },
                      ctaBanner: {
                        borderRadius: 20,
                      borderWidth: 1,
                      borderColor: glassBorder,
                      paddingHorizontal: 20,
                      paddingVertical: 28,
                      alignItems: 'center',
                      overflow: 'hidden',
                      gap: 12,
                      ...iosShadow(Shadows.card),
    },
                      ctaTitle: {
                        fontFamily: SuisseFonts.worksMedium,
                      fontSize: 22,
                      lineHeight: 28,
                      letterSpacing: -0.5,
                      includeFontPadding: false,
                      color: ink,
                      textAlign: 'center',
    },
                      ctaSubtitle: {
                        fontSize: 13,
                      lineHeight: 17,
                      color: isDark ? t.textSecondary : BAZAAR_PALETTE.muted,
                      textAlign: 'center',
                      maxWidth: 250,
    },
                      postJobBtn: {
                        backgroundColor: '#FFFFFF',
                      borderRadius: 12,
                      paddingHorizontal: 24,
                      paddingVertical: 13,
                      marginTop: 4,
                      shadowColor: '#000000',
                      shadowOffset: {width: 0, height: 4 },
                      shadowOpacity: 0.12,
                      shadowRadius: 8,
    },
                      postJobBtnText: {
                        fontSize: 14,
                      fontFamily: SwitzerFonts.semibold,
                      color: BAZAAR_PALETTE.ink,
    },
                      emptyCard: {
                        marginTop: 24,
                      marginHorizontal: 16,
                      borderRadius: 20,
                      backgroundColor: glassCardFill,
                      borderWidth: 1,
                      borderColor: glassBorder,
                      padding: 28,
                      alignItems: 'center',
                      gap: 10,
                      ...iosShadow(Shadows.card),
    },
                      emptyTitle: {
                        fontFamily: SuisseFonts.worksMedium,
                      fontSize: 18,
                      color: ink,
                      textAlign: 'center',
    },
                      emptySubtitle: {
                        fontSize: 13,
                      color: muted,
                      textAlign: 'center',
    },
                      emptyResetBtn: {
                        backgroundColor: BAZAAR_PALETTE.accent,
                      paddingHorizontal: 18,
                      paddingVertical: 10,
                      borderRadius: 12,
                      marginTop: 6,
    },
                      sheetBody: {
                        borderTopLeftRadius: 24,
                      borderTopRightRadius: 24,
                      paddingHorizontal: 20,
                      paddingTop: 16,
                      paddingBottom: 24,
                      gap: 14,
    },
                      sheetHeaderRow: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
    },
                      sheetProfileTop: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      flex: 1,
    },
                      sheetAvatar: {
                        width: 48,
                      height: 48,
                      borderRadius: 24,
                      alignItems: 'center',
                      justifyContent: 'center',
    },
                      sheetTitle: {
                        fontFamily: SuisseFonts.worksMedium,
                      fontSize: 19,
                      color: t.text,
    },
                      sheetSub: {
                        fontSize: 13,
                      color: t.textSecondary,
    },
                      sheetBio: {
                        fontSize: 14,
                      lineHeight: 20,
                      color: t.textSecondary,
    },
                      sheetStatsRow: {
                        flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
    },
                      inputLabel: {
                        fontSize: 13,
                      fontFamily: SwitzerFonts.semibold,
                      color: t.textSecondary,
    },
                      sheetInput: {
                        height: 46,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: t.border,
                      backgroundColor: t.surfaceAlt,
                      paddingHorizontal: 14,
                      fontSize: 14,
                      color: t.text,
    },
                      sheetPrimaryBtn: {
                        height: 46,
                      borderRadius: 14,
                      backgroundColor: BAZAAR_PALETTE.accent,
                      alignItems: 'center',
                      justifyContent: 'center',
                      ...iosShadow(Shadows.buttonGlow),
    },
                      sheetPrimaryBtnText: {
                        color: '#FFFFFF',
                      fontSize: 15,
                      fontFamily: SwitzerFonts.semibold,
    },
  });
};