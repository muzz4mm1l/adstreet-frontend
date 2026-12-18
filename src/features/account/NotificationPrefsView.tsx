import React from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { BrandColors, Shadows, iosShadow } from '@/constants/theme';
import {
  NotificationPreferences,
  toggleNotificationPreference,
  useNotificationPreferences,
} from '@/store/notifications';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { AccountProfileHeader } from './AccountProfileHeader';
import { SuisseFonts } from '@/constants/typography';

interface PrefRow {
  key: keyof NotificationPreferences;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
}

const PREF_ROWS: PrefRow[] = [
  { key: 'messages', icon: 'chatbubble-ellipses-outline', label: 'Messages' },
  { key: 'adUpdates', icon: 'briefcase-outline', label: 'Ad Updates' },
  { key: 'eventReminders', icon: 'calendar-outline', label: 'Event Reminders' },
  { key: 'walletActivity', icon: 'wallet-outline', label: 'Wallet Activity' },
  { key: 'marketing', icon: 'megaphone-outline', label: 'Marketing' },
];

interface NotificationPrefsViewProps {
  onBack: () => void;
  onEditProfile: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 279:3338 — Notification Preferences with HIG-aligned native toggles. */
export const NotificationPrefsView: React.FC<NotificationPrefsViewProps> = ({
  onBack,
  onEditProfile,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const prefs = useNotificationPreferences();

  const handleToggle = (key: keyof NotificationPreferences) => {
    Haptics.selectionAsync().catch(() => {});
    toggleNotificationPreference(key);
  };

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

        <Text style={styles.sectionTitle}>Notification Preferences</Text>

        <View style={styles.list}>
          {PREF_ROWS.map((row) => {
            const value = prefs[row.key];
            return (
              <View key={row.key} style={styles.rowCard}>
                <View style={styles.rowLeft}>
                  <Ionicons name={row.icon} size={18} color={BrandColors.primary} />
                  <Text maxFontSizeMultiplier={1.3} style={styles.rowLabel} numberOfLines={2}>
                    {row.label}
                  </Text>
                </View>

                <Switch
                  value={value}
                  onValueChange={() => handleToggle(row.key)}
                  trackColor={{ false: theme.surfaceAlt, true: '#34C759' }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor={theme.surfaceAlt}
                  accessibilityLabel={row.label}
                />
              </View>
            );
          })}
        </View>
        <PoweredBy />
      </Animated.ScrollView>
      <StickyTopBar sticky={sticky} title="Notification Preferences" logo="adstreet" onBack={onBack} />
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
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.5,
      color: t.text,
      marginBottom: 14,
    },
    list: {
      gap: 10,
    },
    rowCard: {
      minHeight: 50,
      paddingHorizontal: 12,
      paddingVertical: 9,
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
    },
  });
