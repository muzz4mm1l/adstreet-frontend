import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { Shadows, iosShadow } from '@/constants/theme';
import { useProposals } from '@/store/freelancer';
import { usePostedJobs } from '@/store/postedJobs';
import { ADTALENT_JOBS } from '@/features/adtalent/adTalentData';
import { useAdTalentJobState } from '@/features/adtalent/adTalentStore';
import { useWalletStore } from '@/features/wallet/walletData';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { AccountProfileHeader } from './AccountProfileHeader';
import { SwitzerFonts } from '@/constants/typography';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const COIN = require('@/assets/images/adstreet-coin.png');

interface MyProfileViewProps {
  onBack: () => void;
  onEditProfile: () => void;
  onOpenSettings: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  /** Targets for each menu row (provided by the app shell). */
  onOpenListings?: () => void;
  onOpenJobs?: () => void;
  onOpenProposals?: () => void;
  onOpenWallet?: () => void;
  onOpenReviews?: () => void;
  onOpenPrivacy?: () => void;
}

interface MenuItem {
  key: string;
  icon: IconName;
  label: string;
  /** Small muted value shown before the chevron (e.g. a count). */
  value?: string;
  coin?: boolean;
  onPress?: () => void;
}

/** My Profile: a clean menu list (icon, label, chevron) that opens each detail page. */
export const MyProfileView: React.FC<MyProfileViewProps> = ({
  onBack,
  onEditProfile,
  onOpenSettings,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
  onOpenListings,
  onOpenJobs,
  onOpenProposals,
  onOpenWallet,
  onOpenReviews,
  onOpenPrivacy,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const sticky = useStickyBar(160);
  const reduceMotion = useReducedMotion() ?? false;

  const listings = usePostedJobs();
  const proposals = useProposals();
  const wallet = useWalletStore();
  const { saved, applied } = useAdTalentJobState();

  const jobsCount =
    ADTALENT_JOBS.filter((j) => applied.has(j.id)).length +
    ADTALENT_JOBS.filter((j) => saved.has(j.id)).length;

  const items: MenuItem[] = [
    {
      key: 'listings',
      icon: 'megaphone-outline',
      label: 'My Listings',
      value: String(listings.length),
      onPress: onOpenListings,
    },
    {
      key: 'jobs',
      icon: 'briefcase-outline',
      label: 'My AdTalent',
      value: String(jobsCount),
      onPress: onOpenJobs,
    },
    {
      key: 'projects',
      icon: 'paper-plane-outline',
      label: 'My AdBazaar',
      value: String(proposals.length),
      onPress: onOpenProposals,
    },
    {
      key: 'wallet',
      icon: 'wallet-outline',
      label: 'My Wallet',
      value: String(wallet.adCoins),
      coin: true,
      onPress: onOpenWallet,
    },
    {
      key: 'reviews',
      icon: 'star-outline',
      label: 'My Reviews',
      value: '4.95',
      onPress: onOpenReviews,
    },
    { key: 'privacy', icon: 'lock-closed-outline', label: 'Privacy', onPress: onOpenPrivacy },
    { key: 'edit', icon: 'person-outline', label: 'Edit Profile', onPress: onEditProfile },
    { key: 'settings', icon: 'settings-outline', label: 'Settings', onPress: onOpenSettings },
  ];

  return (
    <View style={styles.root}>
      <Animated.ScrollView
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        ref={sticky.scrollRef}
        onScroll={sticky.onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
        ]}>
        {/* Header scrolls away with the page; the slim sticky bar takes over */}
        <View style={styles.headerBleed}>
          <AccountProfileHeader
          rightAction="none"
          onBack={onBack}
          onOpenMenu={onOpenMenu}
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          onPressEdit={onEditProfile}
          onPressSettings={onOpenSettings}
          />
        </View>

        <Animated.View
          entering={reduceMotion ? undefined : FadeInDown.duration(300)}
          style={styles.card}>
          {items.map((item, i) => (
            <HapticPressable
              key={item.key}
              haptic="light"
              scaleTo={0.99}
              borderRadius={0}
              onPress={item.onPress}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              style={[styles.row, i < items.length - 1 && styles.rowDivider]}>
              <Ionicons name={item.icon} size={22} color={theme.text} />
              <Text maxFontSizeMultiplier={1.2} style={styles.label} numberOfLines={1}>
                {item.label}
              </Text>
              {item.value !== undefined ? (
                <View style={styles.valueWrap}>
                  {item.coin ? <Image source={COIN} style={styles.coinImg} contentFit="contain" /> : null}
                  <Text maxFontSizeMultiplier={1.2} style={styles.value}>
                    {item.value}
                  </Text>
                </View>
              ) : null}
              <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
            </HapticPressable>
          ))}
        </Animated.View>

        <PoweredBy />
      </Animated.ScrollView>
      <StickyTopBar sticky={sticky} title="My Profile" logo="adstreet" onBack={onBack} />
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : '#F9F2F2',
    },
    // cancels scrollContent's padding so the header spans the full width at the very top
    headerBleed: { marginHorizontal: -16, marginTop: -18, marginBottom: 18 },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 18,
    },
    card: {
      borderRadius: 20,
      paddingHorizontal: 16,
      backgroundColor: t.scheme === 'dark' ? t.surface : '#FFFFFF',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.92)',
      overflow: 'hidden',
      ...iosShadow(Shadows.card),
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      minHeight: 58,
      paddingVertical: 12,
    },
    rowDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: t.border,
    },
    label: {
      flex: 1,
      fontFamily: SwitzerFonts.medium,
      fontSize: 16,
      color: t.text,
    },
    valueWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    value: {
      fontFamily: SwitzerFonts.medium,
      fontSize: 14,
      color: t.textMuted,
    },
    coinImg: { width: 18, height: 18 },
  });
