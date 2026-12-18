import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Shadows, iosShadow } from '@/constants/theme';
import { LiquidThemeSwitch } from '@/components/ui/LiquidThemeSwitch';
import { setThemePreference } from '@/theme/themePreference';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { DeleteAccountModal, LogoutConfirmModal } from './AccountModals';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { AccountProfileHeader } from './AccountProfileHeader';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

export type AccountSubRoute =
  | 'profile'
  | 'my-jobs'
  | 'my-projects'
  | 'my-reviews'
  | 'edit-profile'
  | 'settings'
  | 'notif-prefs'
  | 'lang-region'
  | 'payments'
  | 'privacy'
  | 'security'
  | 'help';

interface AccountSettingsViewProps {
  onBack: () => void;
  onEditProfile: () => void;
  onNavigate: (route: AccountSubRoute) => void;
  onLogoutConfirmed: () => void;
  onDeleteConfirmed: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

interface RowSpec {
  id: AccountSubRoute;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
}

const ACCOUNT_ROWS: RowSpec[] = [
  { id: 'notif-prefs', icon: 'notifications-outline', label: 'Notification Preferences' },
  { id: 'lang-region', icon: 'globe-outline', label: 'Language & Region' },
  { id: 'payments', icon: 'card-outline', label: 'Payment Methods' },
];

const SUPPORT_ROWS: RowSpec[] = [
  { id: 'security', icon: 'shield-checkmark-outline', label: 'Security' },
  { id: 'help', icon: 'headset-outline', label: 'Help/Support' },
];

/** Figma 278:3027 — Account & Settings hub with Log out & Delete Account modals. */
export const AccountSettingsView: React.FC<AccountSettingsViewProps> = ({
  onBack,
  onEditProfile,
  onNavigate,
  onLogoutConfirmed,
  onDeleteConfirmed,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const renderGroup = (rows: RowSpec[]) => (
    <View style={styles.groupList}>
      {rows.map((row) => (
        <HapticPressable
          key={row.id}
          haptic="light"
          scaleTo={0.985}
          borderRadius={10}
          onPress={() => onNavigate(row.id)}
          accessibilityRole="button"
          accessibilityLabel={row.label}
          style={styles.rowCard}>
          <View style={styles.rowLeft}>
            <Ionicons name={row.icon} size={18} color={BrandColors.primary} />
            <Text maxFontSizeMultiplier={1.3} style={styles.rowLabel} numberOfLines={2}>
              {row.label}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
        </HapticPressable>
      ))}
    </View>
  );

  const sticky = useStickyBar(160);

  return (
    <View style={styles.root}>
      <Animated.ScrollView keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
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
            rightAction="edit"
            onBack={onBack}
            onOpenMenu={onOpenMenu}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
            onPressEdit={onEditProfile}
          />
        </View>

        <Text style={styles.sectionTitle}>Appearance</Text>
        <View style={styles.rowCard}>
          <View style={styles.rowLeft}>
            <Ionicons name="contrast-outline" size={18} color={BrandColors.primary} />
            <Text maxFontSizeMultiplier={1.3} style={styles.rowLabel} numberOfLines={2}>
              Light / Dark mode
            </Text>
          </View>
          <LiquidThemeSwitch
            dark={theme.scheme === 'dark'}
            onChange={(dark) => setThemePreference(dark ? 'dark' : 'light')}
          />
        </View>

        <Text style={[styles.sectionTitle, styles.secondHeading]}>Account</Text>
        {renderGroup(ACCOUNT_ROWS)}

        <Text style={[styles.sectionTitle, styles.secondHeading]}>Support</Text>
        {renderGroup(SUPPORT_ROWS)}

        <View style={styles.footerActions}>
          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={10}
            onPress={() => setLogoutModalOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Log out"
            style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={18} color="#FFFFFF" />
            <Text maxFontSizeMultiplier={1.25} style={styles.logoutText} numberOfLines={1}>
              Log out
            </Text>
          </HapticPressable>

          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={10}
            onPress={() => setDeleteModalOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Delete Account"
            style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={18} color={BrandColors.primary} />
            <Text maxFontSizeMultiplier={1.25} style={styles.deleteText} numberOfLines={1}>
              Delete Account
            </Text>
          </HapticPressable>
        </View>
        <PoweredBy />
      </Animated.ScrollView>
      <StickyTopBar sticky={sticky} title="Account Settings" logo="adstreet" onBack={onBack} />

      <LogoutConfirmModal
        visible={logoutModalOpen}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={() => {
          setLogoutModalOpen(false);
          onLogoutConfirmed();
        }}
      />

      <DeleteAccountModal
        visible={deleteModalOpen}
        onCancel={() => setDeleteModalOpen(false)}
        onConfirm={() => {
          setDeleteModalOpen(false);
          onDeleteConfirmed();
        }}
      />
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : '#F9F2F2',
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 18,
    },
    // cancels scrollContent's padding so the header spans the full width at the very top
    headerBleed: { marginHorizontal: -16, marginTop: -18, marginBottom: 18 },
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.5,
      color: t.text,
      marginBottom: 12,
    },
    secondHeading: {
      marginTop: 22,
    },
    groupList: {
      gap: 10,
    },
    rowCard: {
      minHeight: 50,
      paddingHorizontal: 12,
      paddingVertical: 13,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.92)',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      ...iosShadow(Shadows.card),
    },
    rowLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      flex: 1,
    },
    rowLabel: {
      fontSize: 16,
      color: t.text,
      flexShrink: 1,
    },
    footerActions: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 26,
    },
    logoutBtn: {
      flex: 0.42,
      minHeight: 50,
      borderRadius: 10,
      backgroundColor: BrandColors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingHorizontal: 12,
      ...Shadows.buttonGlow,
    },
    logoutText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
    deleteBtn: {
      flex: 0.58,
      minHeight: 50,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: BrandColors.primary,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.72)',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingHorizontal: 12,
    },
    deleteText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
  });
