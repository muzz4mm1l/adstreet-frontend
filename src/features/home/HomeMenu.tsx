import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeIn,
  FadeInLeft,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SideDrawer } from '@/components/navigation/SideDrawer';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { AnimationPresets, BrandColors, Radii, Shadows } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

export type HomeMenuItem = 'settings' | 'profile' | 'help' | 'proposals';

/** Ids match `CategoryCardData.type` on the Home screen. */
const CATEGORY_LINKS = [
  { id: 'adbazaar', label: 'AdBazaar', color: '#E31E24' },
  { id: 'adbooks', label: 'AdBooks', color: '#D9B93A' },
  { id: 'adleaks', label: 'AdLeaks', color: '#E8892B' },
  { id: 'admeet', label: 'AdMeet', color: '#22B58B' },
  { id: 'adguru', label: 'AdGuru', color: '#7B7F87' },
  { id: 'adread', label: 'AdRead', color: '#2FA7E0' },
  { id: 'adtalent', label: 'AdTalent', color: '#2557D6' },
] as const;

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export interface HomeMenuProps {
  visible: boolean;
  onClose: () => void;
  onSelectCategory: (id: string) => void;
  /** Job Seekers: AdBazaar > Ads Listing opens My Listings. */
  onOpenAdsListing?: () => void;
  onSelectItem: (item: HomeMenuItem) => void;
  onLogout: () => void;
}

const SWITCH_PAD = 3;

/** Home side menu: categories (expandable), settings, account, help, log out. */
export const HomeMenu: React.FC<HomeMenuProps> = ({
  visible,
  onClose,
  onSelectCategory,
  onOpenAdsListing,
  onSelectItem,
  onLogout,
}) => {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [expanded, setExpanded] = useState(true);
  const chevron = useSharedValue(1);
  const [bazaarOpen, setBazaarOpen] = useState(false);

  const toggleCategories = () => {
    const next = !expanded;
    setExpanded(next);
    chevron.value = reduceMotion ? (next ? 1 : 0) : withSpring(next ? 1 : 0, AnimationPresets.spring);
  };
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(1 - chevron.value) * 180}deg` }],
  }));

  const enter = (index: number) =>
    reduceMotion || Platform.OS === 'android' ? undefined : FadeInLeft.delay(80 + index * 35).duration(260);

  return (
    <SideDrawer visible={visible} onClose={onClose}>
      <View style={styles.menuRoot}>
      <ScrollView keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        style={styles.menuScroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 24 }]}>
        {/* Brand */}
        <Animated.View entering={enter(0)} style={styles.brandRow}>
          {/* Same badge as the Home header: white pill, wordmark, emblem overlapping its left edge. */}
          <View style={styles.brandBadge}>
            <View style={styles.brandPill}>
              <Text numberOfLines={1} style={styles.brandPillText}>
                <Text style={styles.brandTextAd}>AD</Text>
                <Text style={styles.brandTextStreet}>STREET</Text>
              </Text>
            </View>
            <Image
              source={require('@/assets/images/splash-logo-clean.png')}
              style={styles.brandEmblemOverlap}
              contentFit="contain"
            />
          </View>
        </Animated.View>

        {/* Categories (expandable) */}
        <Animated.View entering={enter(1)} layout={LinearTransition.duration(220)}>
          <HapticPressable
            haptic="selection"
            scaleTo={0.985}
            borderRadius={Radii.md}
            onPress={toggleCategories}
            accessibilityRole="button"
            accessibilityLabel="Categories"
            accessibilityState={{ expanded }}
            style={styles.categoriesHeader}>
            <LinearGradient
              colors={['rgba(236, 32, 41, 0.8)', 'rgba(236, 32, 41, 0)']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.iconCol}>
              <Ionicons name="apps-outline" size={20} color="#FFFFFF" />
            </View>
            <Text style={styles.categoriesLabel}>Categories</Text>
            <View style={styles.flexOne} />
            <Animated.View style={chevronStyle}>
              <Ionicons name="chevron-up" size={16} color="#FFFFFF" />
            </Animated.View>
          </HapticPressable>

          {expanded && (
            <Animated.View
              entering={FadeIn.duration(180)}
              exiting={FadeOut.duration(120)}
              style={styles.categoryList}>
              {CATEGORY_LINKS.map((category) => {
                const hasDropdown = category.id === 'adbazaar';
                return (
                  <View key={category.id}>
                    <View style={styles.categoryLine}>
                      <HapticPressable
                        haptic="selection"
                        scaleTo={0.98}
                        borderRadius={Radii.sm}
                        onPress={() => onSelectCategory(category.id)}
                        accessibilityRole="button"
                        accessibilityLabel={category.label}
                        style={[styles.categoryRow, styles.flexOne]}>
                        <View style={styles.iconCol}>
                          <View style={[styles.dot, { backgroundColor: category.color }]} />
                        </View>
                        <Text style={styles.categoryText}>{category.label}</Text>
                      </HapticPressable>
                      {hasDropdown ? (
                        <HapticPressable
                          haptic="selection"
                          scaleTo={0.92}
                          borderRadius={Radii.sm}
                          onPress={() => setBazaarOpen((o) => !o)}
                          hitSlop={6}
                          accessibilityRole="button"
                          accessibilityLabel="AdBazaar options"
                          accessibilityState={{ expanded: bazaarOpen }}
                          style={styles.dropdownToggle}>
                          <Ionicons
                            name={bazaarOpen ? 'chevron-up' : 'chevron-down'}
                            size={16}
                            color={BrandColors.primary}
                          />
                        </HapticPressable>
                      ) : null}
                    </View>
                    {hasDropdown && bazaarOpen ? (
                      <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(110)}>
                        <HapticPressable
                          haptic="selection"
                          scaleTo={0.98}
                          borderRadius={Radii.sm}
                          onPress={() => onOpenAdsListing?.()}
                          accessibilityRole="button"
                          accessibilityLabel="Ads Listing"
                          style={styles.subRow}>
                          <Ionicons name="list-outline" size={15} color={BrandColors.primary} />
                          <Text style={styles.subText}>Ads Listing</Text>
                        </HapticPressable>
                      </Animated.View>
                    ) : null}
                  </View>
                );
              })}
            </Animated.View>
          )}
        </Animated.View>

        {/* Main items */}
        <Animated.View entering={enter(2)} layout={LinearTransition.duration(220)}>
          <View style={styles.divider} />
          <MenuRow icon="settings-outline" label="Settings" onPress={() => onSelectItem('settings')} />
          <View style={styles.divider} />
          <MenuRow icon="headset-outline" label="Help & Support" onPress={() => onSelectItem('help')} />
        </Animated.View>

        <View style={styles.spacer} />

      </ScrollView>

      {/* Log out stays pinned at the bottom so it is never hidden */}
      <View style={[styles.logoutFooter, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
        {/* Log out */}
        <Animated.View entering={enter(3)}>
          <HapticPressable
            haptic="light"
            scaleTo={0.98}
            borderRadius={Radii.md}
            onPress={onLogout}
            accessibilityRole="button"
            accessibilityLabel="Log out"
            style={styles.logoutRow}>
            <View style={styles.iconCol}>
              <Ionicons name="log-out-outline" size={20} color={BrandColors.primary} />
            </View>
            <Text style={styles.logoutText}>Log out</Text>
          </HapticPressable>
        </Animated.View>
        <PoweredBy />
      </View>
      </View>
    </SideDrawer>
  );
};

const MenuRow: React.FC<{ icon: IconName; label: string; onPress: () => void }> = ({
  icon,
  label,
  onPress,
}) => {
  const styles = useThemedStyles(createStyles);
  return (
  <HapticPressable
    haptic="selection"
    scaleTo={0.985}
    borderRadius={Radii.md}
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={label}
    style={styles.menuRow}>
    <View style={styles.iconCol}>
      <Ionicons name={icon} size={20} color={BrandColors.primary} />
    </View>
    <Text style={styles.menuText}>{label}</Text>
  </HapticPressable>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
  menuRoot: {
    flex: 1,
  },
  menuScroll: {
    flex: 1,
  },
  logoutFooter: {
    paddingHorizontal: 18,
    paddingTop: 4,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 18,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingStart: 14,
  },
  brandEmblem: {
    width: 30,
    height: 30,
    marginEnd: 8,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 29,
  },
  brandPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#E31E24',
    minHeight: 24,
    marginStart: 12,
    paddingStart: 20,
    paddingEnd: 8,
    justifyContent: 'center',
  },
  brandEmblemOverlap: {
    position: 'absolute',
    start: 0,
    width: 29,
    height: 29,
  },
  brandPillText: {
    fontSize: 12.5,
    letterSpacing: 2.2,
    includeFontPadding: false,
  },
  brandTextAd: {
    fontFamily: SwitzerFonts.bold,
    color: '#111827',
  },
  brandTextStreet: {
    fontFamily: SwitzerFonts.medium,
    color: '#4B5563',
  },
  brandSpacer: {
    flex: 1,
  },
  brandText: {
    fontSize: 16,
    fontFamily: SwitzerFonts.black,
    letterSpacing: 1.6,
    color: '#0F172A',
  },
  iconCol: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoriesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 15,
    paddingStart: 10,
    paddingEnd: 14,
  },
  categoriesLabel: {
    fontFamily: SuisseFonts.worksRegular,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -1.5,
    color: '#FFFFFF',
  },
  categoryList: {
    paddingTop: 10,
    paddingBottom: 20,
    gap: 15,
  },
  flexOne: {
    flex: 1,
  },
  categoryLine: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownToggle: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 34,
    marginStart: 50,
    paddingHorizontal: 10,
  },
  subText: {
    fontSize: 14,
    fontFamily: SwitzerFonts.medium,
    color: t.text,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 21,
    paddingStart: 10,
    paddingEnd: 14,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryText: {
    fontFamily: SwitzerFonts.regular,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: -0.5,
    color: t.text,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: t.border,
    marginVertical: 5,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 15,
    paddingStart: 10,
    paddingEnd: 14,
  },
  menuText: {
    fontFamily: SuisseFonts.worksRegular,
    fontSize: 22,
    lineHeight: 30,
    letterSpacing: -1.5,
    color: t.text,
  },
  switcherBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginBottom: 8,
    paddingStart: 10,
  },
  switcherLabel: {
    fontFamily: SuisseFonts.worksRegular,
    fontSize: 18,
    letterSpacing: -0.8,
    color: t.text,
  },
  switcherHint: {
    fontSize: 12,
    color: t.textMuted,
    marginTop: 2,
  },
  spacer: {
    flex: 1,
    minHeight: 12,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 44,
    paddingHorizontal: 14,
    marginTop: 2,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: t.border,
  },
  logoutText: {
    fontSize: 16,
    fontFamily: SwitzerFonts.semibold,
    color: t.text,
  },
});
