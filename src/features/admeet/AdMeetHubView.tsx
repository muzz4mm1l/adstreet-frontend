import React, { memo, useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

  const visibleEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      if (selectedCat && ev.categoryId !== selectedCat) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.city.toLowerCase().includes(q) ||
        ev.formatTag.toLowerCase().includes(q)
      );
    });
  }, [events, selectedCat, query]);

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
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.heroTitle}>
                Inspiring Marketing Events & Meet UPS
              </Text>
            </ModuleBannerHeader>

            {/* Search + Grid/List View Toggle */}
            <View style={styles.searchRow}>
              <View style={styles.searchBox}>
                <Ionicons name="search-outline" size={18} color={BrandColors.primary} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search events"
                  placeholderTextColor={theme.textMuted}
                  returnKeyType="search"
                  style={styles.searchInput}
                />
                {query.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setQuery('')}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search">
                    <Ionicons name="close-circle" size={18} color={theme.textMuted} />
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.viewToggle}>
                <HapticPressable
                  haptic="selection"
                  scaleTo={0.94}
                  borderRadius={10}
                  onPress={() => setViewMode('grid')}
                  accessibilityRole="button"
                  accessibilityLabel="Grid view"
                  style={[
                    styles.toggleIconBtn,
                    viewMode === 'grid' && styles.toggleIconActive,
                  ]}>
                  <Ionicons
                    name="grid-outline"
                    size={16}
                    color={viewMode === 'grid' ? '#FFFFFF' : theme.text}
                  />
                </HapticPressable>

                <HapticPressable
                  haptic="selection"
                  scaleTo={0.94}
                  borderRadius={10}
                  onPress={() => setViewMode('list')}
                  accessibilityRole="button"
                  accessibilityLabel="List view"
                  style={[
                    styles.toggleIconBtn,
                    viewMode === 'list' && styles.toggleIconActive,
                  ]}>
                  <Ionicons
                    name="list-outline"
                    size={18}
                    color={viewMode === 'list' ? '#FFFFFF' : theme.text}
                  />
                </HapticPressable>
              </View>
            </View>

            {/* 4 Event Filter Pills */}
            <View style={styles.chipsWrap}>
              {ADMEET_CATEGORY_CHIPS.map((chip) => {
                const active = selectedCat === chip.id;
                return (
                  <HapticPressable
                    key={chip.id}
                    haptic="selection"
                    scaleTo={0.96}
                    borderRadius={14}
                    onPress={() =>
                      setSelectedCat((prev) => (prev === chip.id ? null : chip.id))
                    }
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[styles.chipBtn, active && styles.chipBtnActive]}>
                    <Image
                      source={ADMEET_CHIP_ICONS[chip.id]}
                      style={styles.chipIcon}
                      contentFit="contain"
                    />
                    <Text
                      maxFontSizeMultiplier={1.15}
                      style={[styles.chipText, active && styles.chipTextActive]}>
                      {chip.label}
                    </Text>
                  </HapticPressable>
                );
              })}
            </View>

            {/* Events Heading */}
            <View style={styles.sectionHeaderRow}>
              <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
                Events
              </Text>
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
    searchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      gap: 8,
      marginTop: 2,
    },
    searchBox: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      height: 45,
      borderRadius: 16,
      paddingHorizontal: 14,
      gap: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      ...iosShadow(Shadows.card),
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      color: t.text,
      paddingVertical: 0,
    },
    viewToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 45,
      padding: 4,
      borderRadius: 14,
      gap: 4,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderWidth: 1,
      borderColor: t.border,
      ...iosShadow(Shadows.card),
    },
    toggleIconBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    toggleIconActive: {
      backgroundColor: ADMEET_PALETTE.accentRed,
    },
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
      height: 40,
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
      height: 36,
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
