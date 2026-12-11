import React, { memo, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { DisplayFont } from '@/constants/fonts';
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADREAD_CATEGORY_CHIPS,
  ADREAD_PALETTE,
  AdReadCategory,
  AdReadEpisode,
  useAdReadStore,
} from './adReadData';
import { ModuleBannerHeader } from '@/components/ui/ModuleBannerHeader';
import {
  ADREAD_CHIP_ICONS,
  ADREAD_COVERS,
  AgeBadge,
  HostOverlayCard,
  TopicTagPill,
} from './AdReadParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';

interface InProgressCardProps {
  episode: AdReadEpisode;
  index: number;
  reduceMotion: boolean;
  onContinue: (episode: AdReadEpisode) => void;
}

const CARD_WIDTH = 296;
const CARD_GAP = 14;

const InProgressEpisodeCard = memo<InProgressCardProps>(
  ({ episode, index, reduceMotion, onContinue }) => {
    const styles = useThemedStyles(createStyles);
    return (
      <Animated.View
        entering={
          reduceMotion
            ? undefined
            : FadeInDown.delay(Math.min(index * 55, 220)).duration(280)
        }
        style={styles.progressCard}>
        <View style={styles.progressTopRow}>
          <Image
            source={ADREAD_COVERS[episode.coverVariant]}
            style={styles.progressThumb}
            contentFit="cover"
          />
          <View style={styles.progressMetaCol}>
            <Text
              maxFontSizeMultiplier={1.25}
              style={styles.progressTitle}
              numberOfLines={1}>
              {episode.title}
            </Text>
            <TopicTagPill label={episode.topicTag} />
            <Text maxFontSizeMultiplier={1.2} style={styles.progressPctText}>
              {episode.progressPercent}% to Complete
            </Text>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.min(100, Math.max(8, episode.progressPercent))}%` },
                ]}
              />
            </View>
          </View>
        </View>

        <HapticPressable
          haptic="light"
          scaleTo={0.97}
          borderRadius={10}
          onPress={() => onContinue(episode)}
          accessibilityRole="button"
          accessibilityLabel={`Continue ${episode.title}`}
          style={styles.continueBtn}>
          <Text maxFontSizeMultiplier={1.2} style={styles.continueBtnText}>
            Continue
          </Text>
        </HapticPressable>
      </Animated.View>
    );
  },
);

interface AdReadHubViewProps {
  onSelectEpisode: (episode: AdReadEpisode) => void;
  onOpenThread: (episode: AdReadEpisode) => void;
  onOpenAddCompany: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  onBack?: () => void;
}

/** Figma 269:155 — AdRead Hub (Hero + Search, 4 Category Chips, Featured Episode, In-Progress Carousel). */
export const AdReadHubView: React.FC<AdReadHubViewProps> = ({
  onSelectEpisode,
  onOpenThread,
  onOpenAddCompany,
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
  const { episodes } = useAdReadStore();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AdReadCategory | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const carouselRef = useRef<FlatList<AdReadEpisode>>(null);

  const filteredEpisodes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return episodes.filter((ep) => {
      if (selectedCategory && ep.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        ep.title.toLowerCase().includes(q) ||
        ep.hostName.toLowerCase().includes(q) ||
        ep.summary.toLowerCase().includes(q)
      );
    });
  }, [episodes, selectedCategory, query]);

  const featuredEpisode = useMemo(() => {
    if (filteredEpisodes.length === 0) return null;
    return filteredEpisodes.find((e) => e.isFeatured) ?? filteredEpisodes[0];
  }, [filteredEpisodes]);

  const inProgressEpisodes = useMemo(() => {
    const nonFeatured = episodes.filter((e) => e.id !== featuredEpisode?.id);
    return nonFeatured.length > 0 ? nonFeatured : episodes;
  }, [episodes, featuredEpisode]);

  const handleCarouselScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.round(x / (CARD_WIDTH + CARD_GAP));
    if (idx !== activeSlide && idx >= 0 && idx < inProgressEpisodes.length) {
      setActiveSlide(idx);
    }
  };

  return (
    <View style={styles.root}>
      <StickyTopBar logo="adread" sticky={sticky} title="adread" minimal onBack={onBack} onOpenNotifications={onOpenNotifications} />
      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
        ]}>
        <ModuleBannerHeader
          art={require('@/assets/images/adread/adread-banner.jpg')}
          bg="#801318"
          artTop="100%"
          accessibilityLabel="AdRead"
          onBack={onBack}
          onOpenNotifications={onOpenNotifications}>
          <Text maxFontSizeMultiplier={1.2} style={styles.heroTitle}>
            Marketing Insights And Strategies From Industry Experts
          </Text>

          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color={BrandColors.primary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search"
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
        </ModuleBannerHeader>

        {/* 4 Category Filter Pills */}
        <View style={styles.chipsWrap}>
          {ADREAD_CATEGORY_CHIPS.map((chip) => {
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
                style={[styles.chipBtn, active && styles.chipBtnActive]}>
                <Image
                  source={ADREAD_CHIP_ICONS[chip.iconKey]}
                  style={styles.chipIcon}
                  contentFit="contain"
                />
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.chipLabel, active && styles.chipLabelActive]}
                  numberOfLines={1}>
                  {chip.label}
                </Text>
              </HapticPressable>
            );
          })}
        </View>

        {/* Featured Episode Card */}
        <View style={styles.sectionPad}>
          {featuredEpisode ? (
            <Animated.View
              entering={reduceMotion ? undefined : FadeInDown.duration(260)}>
              <HapticPressable
                haptic="light"
                scaleTo={0.985}
                borderRadius={20}
                onPress={() => onSelectEpisode(featuredEpisode)}
                accessibilityRole="button"
                accessibilityLabel={`Open ${featuredEpisode.title}`}
                style={styles.featuredCard}>
                <View style={styles.coverBox}>
                  <Image
                    source={ADREAD_COVERS[featuredEpisode.coverVariant]}
                    style={styles.coverImage}
                    contentFit="cover"
                  />
                  <View style={styles.hostBadgePos}>
                    <HostOverlayCard
                      role={featuredEpisode.hostRole}
                      name={featuredEpisode.hostName}
                    />
                  </View>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => onOpenThread(featuredEpisode)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Open Q&A Thread"
                    style={styles.threadCornerPill}>
                    <Ionicons name="chatbubbles-outline" size={14} color="#FFFFFF" />
                    <Text maxFontSizeMultiplier={1.15} style={styles.threadCornerText}>
                      Q&A
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.featuredHeaderRow}>
                  <Text
                    maxFontSizeMultiplier={1.25}
                    style={styles.featuredTitle}
                    numberOfLines={2}>
                    {featuredEpisode.title}
                  </Text>
                  <AgeBadge label={featuredEpisode.durationLabel} />
                </View>

                <Text
                  maxFontSizeMultiplier={1.3}
                  style={styles.featuredSummary}
                  numberOfLines={3}>
                  {featuredEpisode.summary}
                </Text>
              </HapticPressable>
            </Animated.View>
          ) : (
            <View style={styles.emptyCard}>
              <Ionicons name="newspaper-outline" size={28} color={theme.textMuted} />
              <Text maxFontSizeMultiplier={1.25} style={styles.emptyTitle}>
                No matching reads yet
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.emptySubtitle}>
                Try clearing your filter or search term to explore all episodes.
              </Text>
              <HapticPressable
                haptic="light"
                scaleTo={0.96}
                borderRadius={12}
                onPress={() => {
                  setQuery('');
                  setSelectedCategory(null);
                }}
                style={styles.resetBtn}>
                <Text maxFontSizeMultiplier={1.2} style={styles.resetBtnText}>
                  Show all stories
                </Text>
              </HapticPressable>
            </View>
          )}
        </View>

        {/* In-Progress Episodes Horizontal Carousel */}
        <View style={styles.carouselHeaderRow}>
          <Text maxFontSizeMultiplier={1.25} style={styles.sectionHeading}>
            In-Progress Episodes
          </Text>
        </View>

        <FlatList
          ref={carouselRef}
          horizontal
          data={inProgressEpisodes}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          snapToInterval={CARD_WIDTH + CARD_GAP}
          decelerationRate="fast"
          onScroll={handleCarouselScroll}
          scrollEventThrottle={16}
          contentContainerStyle={styles.carouselContent}
          renderItem={({ item, index }) => (
            <InProgressEpisodeCard
              episode={item}
              index={index}
              reduceMotion={reduceMotion}
              onContinue={onSelectEpisode}
            />
          )}
        />

        {/* Pagination Dots */}
        <View style={styles.dotsTrack}>
          {inProgressEpisodes.map((ep, idx) => {
            const isActive = idx === activeSlide;
            return (
              <View
                key={ep.id}
                style={[styles.dot, isActive && styles.dotActive]}
              />
            );
          })}
        </View>
      </Animated.ScrollView>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADREAD_PALETTE.lightCanvas,
    },
    scrollContent: {
      flexGrow: 1,
    },
    heroTitle: {
      fontFamily: DisplayFont.semibold,
      fontSize: 23,
      lineHeight: 30,
      letterSpacing: -0.6,
      color: t.text,
      marginTop: 14,
      marginBottom: 14,
    },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 45,
      borderRadius: 16,
      paddingHorizontal: 14,
      gap: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.72)',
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
    chipsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      paddingHorizontal: 16,
      marginTop: 8,
      marginBottom: 16,
    },
    chipBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 40,
      paddingHorizontal: 12,
      borderRadius: 14,
      gap: 7,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      ...iosShadow(Shadows.card),
    },
    chipBtnActive: {
      backgroundColor: 'rgba(227, 30, 36, 0.10)',
      borderColor: BrandColors.primary,
    },
    chipIcon: {
      width: 24,
      height: 24,
    },
    chipLabel: {
      fontFamily: DisplayFont.semibold,
      fontSize: 15,
      letterSpacing: -0.4,
      color: t.text,
    },
    chipLabelActive: {
      color: BrandColors.primary,
    },
    sectionPad: {
      paddingHorizontal: 16,
    },
    featuredCard: {
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.72)',
      borderRadius: 20,
      padding: 14,
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      gap: 10,
      ...iosShadow(Shadows.card),
    },
    coverBox: {
      height: 152,
      borderRadius: 16,
      overflow: 'hidden',
      position: 'relative',
    },
    coverImage: {
      width: '100%',
      height: '100%',
    },
    hostBadgePos: {
      position: 'absolute',
      start: 10,
      bottom: 10,
    },
    threadCornerPill: {
      position: 'absolute',
      end: 10,
      top: 10,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 12,
      backgroundColor: 'rgba(17, 24, 39, 0.58)',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.3)',
    },
    threadCornerText: {
      fontSize: 11.5,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    featuredHeaderRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 8,
    },
    featuredTitle: {
      flex: 1,
      fontFamily: DisplayFont.semibold,
      fontSize: 18,
      lineHeight: 24,
      letterSpacing: -0.4,
      color: t.text,
    },
    featuredSummary: {
      fontSize: 13.5,
      lineHeight: 20,
      color: t.textSecondary,
    },
    emptyCard: {
      backgroundColor: t.surface,
      borderRadius: 20,
      padding: 24,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: t.border,
      gap: 8,
    },
    emptyTitle: {
      fontFamily: DisplayFont.semibold,
      fontSize: 17,
      color: t.text,
    },
    emptySubtitle: {
      fontSize: 13,
      lineHeight: 19,
      color: t.textSecondary,
      textAlign: 'center',
    },
    resetBtn: {
      marginTop: 6,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 12,
      backgroundColor: BrandColors.primary,
    },
    resetBtnText: {
      fontSize: 13,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    carouselHeaderRow: {
      paddingHorizontal: 16,
      marginTop: 22,
      marginBottom: 12,
    },
    sectionHeading: {
      fontFamily: DisplayFont.semibold,
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.6,
      color: t.text,
    },
    carouselContent: {
      paddingHorizontal: 16,
      gap: CARD_GAP,
    },
    progressCard: {
      width: CARD_WIDTH,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderRadius: 20,
      padding: 14,
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      gap: 14,
      ...iosShadow(Shadows.card),
    },
    progressTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    progressThumb: {
      width: 102,
      height: 104,
      borderRadius: 16,
    },
    progressMetaCol: {
      flex: 1,
      gap: 8,
    },
    progressTitle: {
      fontFamily: DisplayFont.semibold,
      fontSize: 15,
      color: t.text,
    },
    progressPctText: {
      fontSize: 12,
      fontWeight: '600',
      color: t.text,
    },
    progressTrack: {
      height: 9,
      borderRadius: 5,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : ADREAD_PALETTE.trackBg,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 5,
      backgroundColor: ADREAD_PALETTE.accentRed,
    },
    continueBtn: {
      height: 34,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: ADREAD_PALETTE.accentRed,
      backgroundColor: t.scheme === 'dark' ? 'rgba(236,32,41,0.12)' : 'rgba(255,255,255,0.8)',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: ADREAD_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.16,
      shadowRadius: 8,
    },
    continueBtnText: {
      fontSize: 12.5,
      fontWeight: '700',
      color: t.text,
    },
    dotsTrack: {
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 14,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.75)',
      borderWidth: 1,
      borderColor: t.border,
      ...iosShadow(Shadows.card),
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: t.textMuted,
      opacity: 0.45,
    },
    dotActive: {
      width: 18,
      backgroundColor: ADREAD_PALETTE.accentRed,
      opacity: 1,
    },
  });
