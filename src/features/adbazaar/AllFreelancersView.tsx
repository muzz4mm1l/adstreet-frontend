import React, { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInRight, useReducedMotion } from 'react-native-reanimated';
import { Text, TextInput } from '@/components/ui/AppText';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import { SwipeBackContainer, SwipeBackHandle } from '@/components/navigation/SwipeBackContainer';
import { BrandColors, iosShadow, Shadows } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { AdBazaarFreelancer } from './adBazaarData';

interface AllFreelancersViewProps {
  freelancers: AdBazaarFreelancer[];
  onBack: () => void;
  onSelectFreelancer: (freelancer: AdBazaarFreelancer) => void;
  backEnabled?: boolean;
}

function iconForCategory(cat: string): React.ComponentProps<typeof Ionicons>['name'] {
  const k = cat.toLowerCase();
  if (k === 'all') return 'apps-outline';
  if (k.includes('ai') || k.includes('tech')) return 'bulb-outline';
  if (k.includes('content') || k.includes('copy') || k.includes('writ')) return 'sparkles-outline';
  if (k.includes('design') || k.includes('art') || k.includes('brand')) return 'color-palette-outline';
  if (k.includes('video') || k.includes('film') || k.includes('motion')) return 'videocam-outline';
  if (k.includes('social') || k.includes('media') || k.includes('market') || k.includes('strateg')) return 'trending-up-outline';
  return 'briefcase-outline';
}

function getTagsForFreelancer(f: AdBazaarFreelancer): string[] {
  const roleParts = f.role
    .split(/[,/&]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const base = roleParts.length > 0 ? roleParts : ['Creative'];
  if (base.length < 3) {
    const extras = ['AdStreet Verified', f.city, 'Fast Response'];
    for (const e of extras) {
      if (base.length >= 3) break;
      if (!base.includes(e)) base.push(e);
    }
  }
  return base.slice(0, 3);
}

export const AllFreelancersView: React.FC<AllFreelancersViewProps> = ({
  freelancers,
  onBack,
  onSelectFreelancer,
  backEnabled = true,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const { width } = useWindowDimensions();
  const swipeBackRef = useRef<SwipeBackHandle>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const roles = Array.from(new Set(freelancers.map((f) => f.role)));
    return ['All', ...roles];
  }, [freelancers]);

  const numColumns = width >= 640 ? 2 : 1;
  const horizontalPad = 16;
  const columnGap = 14;
  const cardWidth =
    numColumns === 2
      ? Math.floor((width - horizontalPad * 2 - columnGap) / 2)
      : undefined;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return freelancers.filter((f) => {
      if (selectedCategory !== 'All' && f.role !== selectedCategory) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.role.toLowerCase().includes(q) ||
        f.city.toLowerCase().includes(q) ||
        f.bio.toLowerCase().includes(q)
      );
    });
  }, [freelancers, search, selectedCategory]);

  return (
    <View style={styles.overlay}>
      <SwipeBackContainer
        ref={swipeBackRef}
        onBack={onBack}
        enabled={backEnabled}
        previousMounted
        backgroundColor={theme.canvas}>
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
              <Text style={styles.headerTitle}>Hire a Freelancer</Text>
              <Text style={styles.headerSubtitle}>
                {filtered.length} verified creative{filtered.length === 1 ? '' : 's'} available
              </Text>
            </View>
            <View style={styles.headerSpacer} />
          </View>

          {/* Search Bar */}
          <View style={styles.searchWrap}>
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={17} color={BrandColors.primary} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search by name, role, or city..."
                placeholderTextColor={theme.textMuted}
                style={styles.searchInput}
                autoCorrect={false}
              />
              {search.length > 0 ? (
                <TouchableOpacity
                  onPress={() => setSearch('')}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel="Clear search">
                  <Ionicons name="close-circle" size={18} color={theme.textMuted} />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          {/* Category Filter Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesRow}
            style={styles.categoriesScroll}>
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <HapticPressable
                  key={cat}
                  haptic="selection"
                  scaleTo={0.95}
                  borderRadius={14}
                  onPress={() => setSelectedCategory(cat)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={cat}
                  style={[styles.categoryChip, active && styles.categoryChipActive]}>
                  <Ionicons
                    name={iconForCategory(cat)}
                    size={19}
                    color={BrandColors.primary}
                  />
                  <Text
                    maxFontSizeMultiplier={1.3}
                    style={[styles.categoryChipText, active && styles.categoryChipTextActive]}>
                    {cat}
                  </Text>
                </HapticPressable>
              );
            })}
          </ScrollView>

          {/* Responsive Freelancer Cards */}
          <FlatList
            key={numColumns}
            data={filtered}
            keyExtractor={(item) => item.id}
            numColumns={numColumns}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            columnWrapperStyle={numColumns > 1 ? styles.gridRow : undefined}
            contentContainerStyle={[
              styles.listContent,
              { paddingBottom: insets.bottom + 104 },
            ]}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Ionicons name="people-outline" size={36} color={theme.textMuted} />
                <Text style={styles.emptyTitle}>No freelancers found</Text>
                <Text style={styles.emptySub}>Try a different name, skill, or city.</Text>
              </View>
            }
            renderItem={({ item }) => {
              const tags = getTagsForFreelancer(item);
              return (
                <HapticPressable
                  haptic="light"
                  scaleTo={0.985}
                  borderRadius={20}
                  onPress={() => onSelectFreelancer(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`View profile for ${item.name}`}
                  style={[styles.card, cardWidth ? { width: cardWidth } : undefined]}>
                  {/* Top Row: Avatar + Name/Verified + Role + Location */}
                  <View style={styles.topRow}>
                    <LinearGradient
                      colors={item.avatarColors}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={[styles.avatar, { shadowColor: item.shadowColor }]}>
                      <Text style={styles.avatarText}>{item.initials}</Text>
                    </LinearGradient>

                    <View style={styles.identityCol}>
                      <View style={styles.nameRow}>
                        <Text style={styles.name} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Ionicons name="checkmark-circle" size={16} color="#1D9BF0" />
                      </View>
                      <Text style={styles.role} numberOfLines={1}>
                        {item.role}
                      </Text>
                      <View style={styles.locationRow}>
                        <Ionicons name="location-outline" size={13} color={theme.textMuted} />
                        <Text style={styles.locationText} numberOfLines={1}>
                          {item.city}, Pakistan
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Stats Row: Rate • Rating • Briefs */}
                  <View style={styles.statsRow}>
                    <Text style={styles.rateText}>{item.rateLabel}</Text>
                    <View style={styles.statItem}>
                      <Ionicons name="star" size={13} color="#F59E0B" />
                      <Text style={styles.statValue}>{item.rating}</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Ionicons name="briefcase-outline" size={13} color={theme.textSecondary} />
                      <Text style={styles.statValue}>{item.completedProjects} briefs</Text>
                    </View>
                  </View>

                  {/* Skill Pills */}
                  <View style={styles.tagsRow}>
                    {tags.map((tag) => (
                      <View key={tag} style={styles.tagPill}>
                        <Text style={styles.tagText} numberOfLines={1}>
                          {tag}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {/* Bio Excerpt */}
                  <Text style={styles.bioText} numberOfLines={3}>
                    {item.bio}
                  </Text>

                  {/* Full-width View Profile Pill */}
                  <View style={styles.viewProfileBtn}>
                    <Text style={styles.viewProfileText}>View profile</Text>
                  </View>
                </HapticPressable>
              );
            }}
          />
        </Animated.View>
      </SwipeBackContainer>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    overlay: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      zIndex: 40,
    },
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
    headerSpacer: {
      width: 38,
    },
    searchWrap: {
      paddingHorizontal: 16,
      marginBottom: 12,
    },
    categoriesScroll: {
      height: 48,
      flexGrow: 0,
      flexShrink: 0,
      marginBottom: 12,
    },
    categoriesRow: {
      paddingHorizontal: 16,
      gap: 10,
      alignItems: 'center',
    },
    categoryChip: {
      height: 40,
      borderRadius: 14,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.92)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.96)',
      paddingHorizontal: 11,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      ...iosShadow(Shadows.card),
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
      width: 54,
      height: 54,
      borderRadius: 27,
      alignItems: 'center',
      justifyContent: 'center',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.22,
      shadowRadius: 8,
      elevation: 4,
    },
    avatarText: {
      fontFamily: SwitzerFonts.bold,
      fontSize: 17,
      color: '#FFFFFF',
      includeFontPadding: false,
    },
    identityCol: {
      flex: 1,
      gap: 2,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    name: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 17,
      lineHeight: 22,
      letterSpacing: -0.4,
      color: t.text,
      flexShrink: 1,
      includeFontPadding: false,
    },
    role: {
      fontFamily: SwitzerFonts.medium,
      fontSize: 14,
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
      fontSize: 13,
      lineHeight: 16,
      color: t.textMuted,
      includeFontPadding: false,
    },
    statsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 14,
    },
    rateText: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 14,
      color: t.text,
      fontVariant: ['tabular-nums'],
      includeFontPadding: false,
    },
    statItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    statValue: {
      fontFamily: SwitzerFonts.medium,
      fontSize: 13,
      color: t.text,
      fontVariant: ['tabular-nums'],
      includeFontPadding: false,
    },
    tagsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    tagPill: {
      backgroundColor: t.surfaceAlt,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    tagText: {
      fontFamily: SwitzerFonts.medium,
      fontSize: 12,
      lineHeight: 15,
      color: t.textSecondary,
      includeFontPadding: false,
    },
    bioText: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 14,
      lineHeight: 20,
      color: t.textSecondary,
      includeFontPadding: false,
    },
    viewProfileBtn: {
      height: 44,
      borderRadius: 999,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    viewProfileText: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 15,
      color: '#FFFFFF',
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
  });
