import React, { memo, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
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
import { PoweredBy } from '@/components/ui/PoweredBy';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { iosShadow,
  BrandColors,
  Radii,
  Shadows,
  SignaturePastelGradient,
} from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADMEET_CATEGORY_CHIPS,
  ADMEET_PALETTE,
  AdMeetCategoryId,
  AdMeetEvent,
  useAdMeetStore,
} from './adMeetData';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { ModuleBannerHeader } from '@/components/ui/ModuleBannerHeader';
import {
  ADMEET_CHIP_ICONS,
  ADMEET_COVERS,
  EventDatePill,
  EventFormatBadge,
  EventLocationMeta,
  EventPricePill,
} from './AdMeetParts';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface PastEventCardProps {
  event: AdMeetEvent;
  onPress: (event: AdMeetEvent) => void;
}

/** Compact card for an event that has already been held. */
const PastEventCard = memo<PastEventCardProps>(({ event, onPress }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.pastSlot}>
      <View style={styles.cardShell}>
        <HapticPressable
          haptic="light"
          scaleTo={0.985}
          borderRadius={18}
          onPress={() => onPress(event)}
          accessibilityRole="button"
          accessibilityLabel={`Open ${event.title}, past event`}
          style={styles.pastInner}>
          <View style={styles.pastCoverWrap}>
            <Image
              source={event.customCoverUri ? { uri: event.customCoverUri } : ADMEET_COVERS[event.coverVariant]}
              style={styles.pastCover}
              contentFit="cover"
            />
            <View style={styles.pastCoverDim} />
          </View>
          <View style={styles.pastBody}>
            <View style={styles.pastTopRow}>
              <View style={styles.endedPill}>
                <Text maxFontSizeMultiplier={1.2} style={styles.endedText}>
                  Ended · {event.dateLabel}
                </Text>
              </View>
            </View>
            <Text maxFontSizeMultiplier={1.2} style={styles.cardTitle} numberOfLines={2}>
              {event.title}
            </Text>
            <View style={styles.metaRow}>
              <EventFormatBadge label={event.formatTag} />
              <EventLocationMeta city={event.city} />
            </View>
            <Text maxFontSizeMultiplier={1.2} style={styles.pastAttended}>
              {event.viewerCount} attended
            </Text>
          </View>
        </HapticPressable>
      </View>
    </View>
  );
});

interface EventCardProps {
  event: AdMeetEvent;
  index: number;
  viewMode: 'list' | 'grid';
  reduceMotion: boolean;
  onPress: (event: AdMeetEvent) => void;
}

const EventListingCard = memo<EventCardProps>(
  ({ event, index, viewMode, reduceMotion, onPress }) => {
    const styles = useThemedStyles(createStyles);
    const theme = useAppTheme();
    const isDark = theme.scheme === 'dark';
    const isGrid = viewMode === 'grid';

    const inner = (
      <HapticPressable
        haptic="light"
        scaleTo={0.985}
        borderRadius={18}
        onPress={() => onPress(event)}
        accessibilityRole="button"
        accessibilityLabel={`Open ${event.title}`}
        style={isGrid ? styles.gridCardInner : styles.listCardInner}>
        <Image
          source={
            event.customCoverUri
              ? { uri: event.customCoverUri }
              : ADMEET_COVERS[event.coverVariant]
          }
          style={isGrid ? styles.gridCover : styles.listCover}
          contentFit="cover"
        />

        <View style={isGrid ? styles.gridBody : styles.listBody}>
          <View style={styles.topPillsRow}>
            <EventDatePill label={event.dateLabel} />
            <EventPricePill label={event.priceLabel} />
          </View>

          <Text
            maxFontSizeMultiplier={1.2}
            style={styles.cardTitle}
            numberOfLines={2}>
            {event.title}
          </Text>

          <View style={styles.metaRow}>
            <EventFormatBadge label={event.formatTag} />
            <EventLocationMeta city={event.city} />
          </View>

          <View style={styles.registerBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.registerText}>
              Register
            </Text>
          </View>
        </View>
      </HapticPressable>
    );

    return (
      <Animated.View
        entering={
          reduceMotion
            ? undefined
            : FadeInDown.delay(Math.min(index * 45, 220)).duration(260)
        }
        style={isGrid ? styles.gridSlot : styles.listSlot}>
        {event.isFeatured && !isDark ? (
          <LinearGradient
            colors={SignaturePastelGradient.colors}
            locations={SignaturePastelGradient.locations}
            start={SignaturePastelGradient.start}
            end={SignaturePastelGradient.end}
            style={styles.cardShell}>
            {inner}
          </LinearGradient>
        ) : (
          <View style={styles.cardShell}>{inner}</View>
        )}
      </Animated.View>
    );
  },
);

interface AdMeetHubViewProps {
  onSelectEvent: (event: AdMeetEvent) => void;
  // Disabled AdMeet features (commented out, kept for future re-enable):
  onOpenTickets?: () => void;
  onOpenCreateEvent?: () => void;
  onOpenCreateRoom?: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  onBack?: () => void;
}

/** Figma 231:2975 — AdMeet Hub (Headline, Search + Grid/List toggle, 4 Category chips, Events feed). */
export const AdMeetHubView: React.FC<AdMeetHubViewProps> = ({
  onSelectEvent,
  onOpenTickets,
  onOpenCreateEvent,
  onOpenCreateRoom,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
  onBack,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const sticky = useStickyBar(200);
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;
  const { events } = useAdMeetStore();

  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<AdMeetCategoryId | null>(null);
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

  const viewToggleEl = (
    <View style={styles.viewToggle}>
      {(['grid', 'list'] as const).map((m) => (
        <HapticPressable
          key={m}
          haptic="selection"
          scaleTo={0.94}
          borderRadius={10}
          onPress={() => setViewMode(m)}
          accessibilityRole="button"
          accessibilityLabel={m === 'grid' ? 'Grid view' : 'List view'}
          style={[styles.toggleIconBtn, viewMode === m && styles.toggleIconActive]}>
          <Ionicons
            name={m === 'grid' ? 'grid-outline' : 'list-outline'}
            size={m === 'grid' ? 16 : 18}
            color={viewMode === m ? '#FFFFFF' : theme.text}
          />
        </HapticPressable>
      ))}
    </View>
  );

  const matchesFilters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (ev: AdMeetEvent) => {
      if (selectedCat && ev.categoryId !== selectedCat) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.city.toLowerCase().includes(q) ||
        ev.formatTag.toLowerCase().includes(q)
      );
    };
  }, [selectedCat, query]);

  const visibleEvents = useMemo(
    () => events.filter((ev) => !ev.isPast && matchesFilters(ev)),
    [events, matchesFilters],
  );
  const pastEvents = useMemo(
    () => events.filter((ev) => ev.isPast && matchesFilters(ev)),
    [events, matchesFilters],
  );

  return (
    <View style={styles.root}>
      <StickyTopBar logo="admeet" sticky={sticky} title="AdMeet" minimal onBack={onBack} onOpenNotifications={onOpenNotifications} />
      <Animated.FlatList ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag"
        key={viewMode}
        data={visibleEvents}
        numColumns={viewMode === 'grid' ? 2 : 1}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={Platform.OS === 'android'}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
        contentContainerStyle={{
          paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE,
        }}
        ListHeaderComponent={
          <View>
            <ModuleBannerHeader
              art={require('@/assets/images/categories/admeet.png')}
              bg="#C3E9FA"
              artTop="100%"
              accessibilityLabel="AdMeet"
              onBack={onBack}
              onOpenNotifications={onOpenNotifications}
              // Disabled AdMeet feature (My Tickets):
              // onPressRightPill={onOpenTickets}
              // rightPillLabel="My Tickets"
            />

            {/* Search icon + categories (same UI/animation as AdBazaar) */}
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
                  {ADMEET_CATEGORY_CHIPS.map((chip) => {
                    const active = selectedCat === chip.id;
                    return (
                      <HapticPressable
                        key={chip.id}
                        haptic="selection"
                        scaleTo={0.95}
                        borderRadius={14}
                        onPress={() => setSelectedCat((prev) => (prev === chip.id ? null : chip.id))}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        accessibilityLabel={chip.label}
                        style={[styles.catChip, active && styles.catChipSelected]}>
                        <Image source={ADMEET_CHIP_ICONS[chip.id]} style={styles.chipIcon} contentFit="contain" />
                        <Text maxFontSizeMultiplier={1.3} style={styles.catLabel}>
                          {chip.label}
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
                    value={query}
                    onChangeText={setQuery}
                    onFocus={() => {
                      searchFocus.value = withTiming(1, { duration: 180 });
                    }}
                    onBlur={() => {
                      searchFocus.value = withTiming(0, { duration: 180 });
                      closeSearchIfEmpty();
                    }}
                    placeholder="Search events"
                    placeholderTextColor={theme.textMuted}
                    style={styles.searchInput}
                    autoCorrect={false}
                    autoComplete="off"
                    returnKeyType="search"
                    underlineColorAndroid="transparent"
                    selectionColor={BrandColors.primary}
                    cursorColor={BrandColors.primary}
                    accessibilityLabel="Search events"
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
                    accessibilityLabel="Search events"
                  />
                )}
              </Animated.View>
            </Animated.View>

            {/* Events Heading */}
            <View style={styles.sectionHeaderRow}>
              <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
                Events
              </Text>
              {viewToggleEl}
              {/* Disabled AdMeet features (+ Create Event / + Create Room):
              <View style={styles.hostActionsRow}>
                <HapticPressable
                  haptic="light"
                  scaleTo={0.95}
                  borderRadius={12}
                  onPress={onOpenCreateEvent}
                  style={styles.hostActionPill}>
                  <Ionicons name="add-circle-outline" size={14} color={BrandColors.primary} />
                  <Text maxFontSizeMultiplier={1.15} style={styles.hostActionText}>
                    Create Event
                  </Text>
                </HapticPressable>

                <HapticPressable
                  haptic="light"
                  scaleTo={0.95}
                  borderRadius={12}
                  onPress={onOpenCreateRoom}
                  style={styles.hostActionPill}>
                  <Ionicons name="videocam-outline" size={14} color={ADMEET_PALETTE.skyText} />
                  <Text maxFontSizeMultiplier={1.15} style={styles.hostActionText}>
                    Create Room
                  </Text>
                </HapticPressable>
              </View>
              */}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Ionicons name="calendar-outline" size={28} color={theme.textMuted} />
            <Text maxFontSizeMultiplier={1.2} style={styles.emptyTitle}>
              No matching events
            </Text>
            <HapticPressable
              haptic="light"
              scaleTo={0.96}
              borderRadius={12}
              onPress={() => {
                setQuery('');
                setSelectedCat(null);
              }}
              style={styles.resetBtn}>
              <Text maxFontSizeMultiplier={1.2} style={styles.resetText}>
                Show all events
              </Text>
            </HapticPressable>
          </View>
        }
        ListFooterComponent={
          <View>
            {pastEvents.length > 0 ? (
              <>
                <View style={styles.sectionHeaderRow}>
                  <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
                    Past Events
                  </Text>
                </View>
                {pastEvents.map((ev) => (
                  <PastEventCard key={ev.id} event={ev} onPress={onSelectEvent} />
                ))}
              </>
            ) : null}
            <PoweredBy />
          </View>
        }
        renderItem={({ item, index }) => (
          <EventListingCard
            event={item}
            index={index}
            viewMode={viewMode}
            reduceMotion={reduceMotion}
            onPress={onSelectEvent}
          />
        )}
      />
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADMEET_PALETTE.lightCanvas,
    },
    heroTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 23,
      lineHeight: 30,
      letterSpacing: -0.6,
      color: t.text,
      marginTop: 14,
    },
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
    searchBoxFixed: { position: 'absolute', top: 1, left: 16, paddingHorizontal: 14.5, overflow: 'hidden' },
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
      lineHeight: 22,
      letterSpacing: -0.4,
      includeFontPadding: false,
      color: t.text,
    },
    viewToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 45,
      padding: 4,
      borderRadius: 14,
      gap: 4,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderWidth: 1,
      borderColor: t.border,
      ...iosShadow(Shadows.card),
    },
    toggleIconBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    toggleIconActive: { backgroundColor: ADMEET_PALETTE.accentRed },
    chipsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      paddingHorizontal: 16,
      marginTop: 12,
    },
    chipBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 40,
      paddingHorizontal: 12,
      borderRadius: 14,
      gap: 7,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      ...iosShadow(Shadows.card),
    },
    chipBtnActive: {
      backgroundColor: 'rgba(227, 30, 36, 0.10)',
      borderColor: BrandColors.primary,
    },
    chipIcon: {
      width: 22,
      height: 22,
    },
    chipText: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 14,
      color: t.text,
    },
    chipTextActive: {
      color: BrandColors.primary,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      marginTop: 18,
      marginBottom: 12,
      gap: 8,
    },
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      color: t.text,
    },
    hostActionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    hostActionPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: Radii.pill,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
    },
    hostActionText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    gridRow: {
      paddingHorizontal: 16,
      gap: 12,
      marginBottom: 12,
    },
    listSlot: {
      paddingHorizontal: 16,
      marginBottom: 12,
    },
    pastSlot: {
      paddingHorizontal: 16,
      marginBottom: 12,
    },
    pastInner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 10,
    },
    pastCoverWrap: {
      width: 84,
      height: 84,
      borderRadius: 14,
      overflow: 'hidden',
    },
    pastCover: { width: '100%', height: '100%' },
    pastCoverDim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: 'rgba(0,0,0,0.28)',
    },
    pastBody: { flex: 1, gap: 6 },
    pastTopRow: { flexDirection: 'row', alignItems: 'center' },
    endedPill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.06)',
    },
    endedText: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 12,
      color: t.textMuted,
    },
    pastAttended: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 12,
      color: t.textMuted,
    },
    gridSlot: {
      flex: 1,
    },
    cardShell: {
      borderRadius: 18,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      overflow: 'hidden',
      ...iosShadow(Shadows.card),
    },
    listCardInner: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      gap: 12,
    },
    gridCardInner: {
      padding: 10,
      gap: 10,
    },
    listCover: {
      width: 118,
      height: 126,
      borderRadius: 14,
    },
    gridCover: {
      width: '100%',
      height: 110,
      borderRadius: 12,
    },
    listBody: {
      flex: 1,
      gap: 8,
    },
    gridBody: {
      gap: 7,
    },
    topPillsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    cardTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      lineHeight: 21,
      color: t.text,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    registerBtn: {
      minHeight: 36,
      borderRadius: 10,
      backgroundColor: ADMEET_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    registerText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
    emptyCard: {
      marginHorizontal: 16,
      padding: 24,
      borderRadius: 18,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      gap: 10,
    },
    emptyTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      color: t.text,
    },
    resetBtn: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 12,
      backgroundColor: BrandColors.primary,
    },
    resetText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
  });
