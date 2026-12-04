import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { AnimationPresets, BrandColors, Radii, Shadows } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { useUserRole } from '@/store/userRole';
import { RoleBadge } from '@/components/ui/RoleBadge';
import { RegionSelector } from './RegionSelector';
import { LiquidThemeSwitch } from '@/components/ui/LiquidThemeSwitch';
import { setThemePreference } from '@/theme/themePreference';

export type HomeMenuItem = 'settings' | 'profile' | 'help';

/** Ids match `CategoryCardData.type` on the Home screen. */
const CATEGORY_LINKS = [
  { id: 'adbazaar', label: 'AdBazaar', color: '#E31E24' },
  { id: 'adbooks', label: 'AdBooks', color: '#D9B93A' },
  { id: 'adleaks', label: 'AdLeaks', color: '#E8892B' },
  { id: 'admeet', label: 'AdMeet', color: '#22B58B' },
  { id: 'adguru', label: 'AdGuru', color: '#7B7F87' },
  { id: 'adread', label: 'AdRead', color: '#2FA7E0' },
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
const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });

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
  const role = useUserRole();
  const [bazaarOpen, setBazaarOpen] = useState(false);
  // The region picker + theme switch sit below the fold of the opening slide; mount them just after
  // it so the first frames of the slide aren't spent building them.
  const [lowerReady, setLowerReady] = useState(false);
  useEffect(() => {
    if (!visible) {
      setLowerReady(false);
      return;
    }
    const t = setTimeout(() => setLowerReady(true), 120);
    return () => clearTimeout(t);
  }, [visible]);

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
          <Image
            source={require('@/assets/images/splash-logo-clean.png')}
            style={styles.brandEmblem}
            contentFit="contain"
          />
          <Text style={styles.brandText}>ADSTREET</Text>
          <View style={styles.brandSpacer} />
          <RoleBadge />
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
              colors={[BrandColors.primary, 'rgba(227, 30, 36, 0.3)']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
            <Ionicons name="apps-outline" size={19} color="#FFFFFF" />
            <Text style={styles.categoriesLabel}>Categories</Text>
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
                const hasDropdown = category.id === 'adbazaar' && role === 'seeker';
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
                        <View style={[styles.dot, { backgroundColor: category.color }]} />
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
          <MenuRow icon="person-outline" label="My Profile" onPress={() => onSelectItem('profile')} />
          <View style={styles.divider} />
          <MenuRow icon="headset-outline" label="Help & Support" onPress={() => onSelectItem('help')} />
        </Animated.View>

        <View style={styles.spacer} />

        {/* Region */}
        <Animated.View entering={enter(3)}>
          {lowerReady ? <RegionSelector /> : null}
        </Animated.View>

        {/* Appearance */}
        <Animated.View entering={enter(3)}>
          {lowerReady ? <ThemeSwitcher /> : null}
        </Animated.View>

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
            <Ionicons name="log-out-outline" size={18} color={BrandColors.primary} />
            <Text style={styles.logoutText}>Log out</Text>
          </HapticPressable>
        </Animated.View>
      </View>
      </View>
    </SideDrawer>
  );
};

/** Appearance row: label + the liquid-glass Light/Dark switch. */
const ThemeSwitcher: React.FC = () => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  return (
    <View style={styles.switcherBlock}>
      <LiquidThemeSwitch
        dark={theme.scheme === 'dark'}
        onChange={(dark) => setThemePreference(dark ? 'dark' : 'light')}
      />
    </View>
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
    <Ionicons name={icon} size={20} color={BrandColors.primary} />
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
    marginBottom: 28,
    paddingStart: 4,
  },
  brandEmblem: {
    width: 30,
    height: 30,
    marginEnd: 8,
  },
  brandSpacer: {
    flex: 1,
  },
  brandText: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1.6,
    color: '#0F172A',
  },
  categoriesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    paddingHorizontal: 14,
  },
  categoriesLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: SERIF,
    letterSpacing: -0.1,
  },
  categoryList: {
    paddingTop: 8,
    paddingBottom: 6,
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
    minHeight: 40,
    marginStart: 40,
    paddingHorizontal: 10,
  },
  subText: {
    fontSize: 13,
    fontWeight: '500',
    color: t.text,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingHorizontal: 18,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginEnd: 12,
  },
  categoryText: {
    fontSize: 13.5,
    color: t.text,
    fontWeight: '500',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: t.border,
    marginVertical: 4,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    paddingHorizontal: 14,
  },
  menuText: {
    fontSize: 16,
    color: t.text,
    fontFamily: SERIF,
    letterSpacing: -0.1,
  },
  switcherBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginBottom: 8,
    paddingStart: 4,
  },
  switcherLabel: {
    fontSize: 15,
    fontWeight: '600',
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
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 14,
    marginTop: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: t.border,
  },
  logoutText: {
    fontSize: 14,
    color: t.text,
    fontFamily: SERIF,
  },
});
