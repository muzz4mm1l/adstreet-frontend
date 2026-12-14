import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { HomeTopBar } from '@/features/home/HomeTopBar';
import { useAccountState } from '@/store/account';
import { SuisseFonts } from '@/constants/typography';

interface AccountProfileHeaderProps {
  compact?: boolean;
  onBack?: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  onPressEdit?: () => void;
  onPressSettings?: () => void;
  rightAction?: 'edit' | 'settings' | 'both' | 'none';
}

const VERIFIED_BADGE = require('@/assets/images/account/verified-badge.png');
const DEFAULT_AVATAR = require('@/assets/images/account/profile-avatar.png');

export const AccountProfileHeader: React.FC<AccountProfileHeaderProps> = ({
  compact = false,
  onBack,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
  onPressEdit,
  onPressSettings,
  rightAction = 'edit',
}) => {
  const insets = useSafeAreaInsets();
  const account = useAccountState();
  const avatarSource = account.avatarUri ? { uri: account.avatarUri } : DEFAULT_AVATAR;

  return (
    <LinearGradient
      colors={['#EC2029', '#6C2326']}
      locations={[0, 1]}
      start={{ x: 0, y: 0.88 }}
      end={{ x: 1, y: 0.12 }}
      style={[
        styles.header,
        {
          paddingTop: Math.max(insets.top, 12) + 4,
          paddingBottom: compact ? 14 : 20,
        },
      ]}>
      <HomeTopBar
        tone="onBrand"
        onBack={onBack}
        onOpenMenu={onOpenMenu}
        onOpenSearch={onOpenSearch}
        onOpenNotifications={onOpenNotifications}
      />

      {!compact && (
        <View style={styles.identityRow}>
          <Image
            source={avatarSource}
            style={styles.avatar}
            contentFit="cover"
          />

          <View style={styles.identityText}>
            <View style={styles.nameRow}>
              <Text
                maxFontSizeMultiplier={1.3}
                style={styles.name}
                numberOfLines={1}>
                {account.name}
              </Text>
              {account.verified && (
                <View style={styles.verifiedBadge}>
                  <Image
                    source={VERIFIED_BADGE}
                    style={styles.verifiedImg}
                    contentFit="contain"
                  />
                </View>
              )}
            </View>

            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={14} color="rgba(255,255,255,0.92)" />
              <Text
                maxFontSizeMultiplier={1.25}
                style={styles.locationText}
                numberOfLines={1}>
                {account.city}
              </Text>
            </View>
          </View>

          {rightAction !== 'none' && (
            <View style={styles.rightActions}>
              {(rightAction === 'settings' || rightAction === 'both') && onPressSettings && (
                <HapticPressable
                  haptic="light"
                  scaleTo={0.92}
                  borderRadius={19}
                  hitSlop={6}
                  onPress={onPressSettings}
                  accessibilityRole="button"
                  accessibilityLabel="Account Settings"
                  style={styles.actionCircle}>
                  <Ionicons name="settings-outline" size={17} color="#FFFFFF" />
                </HapticPressable>
              )}
              {(rightAction === 'edit' || rightAction === 'both') && onPressEdit && (
                <HapticPressable
                  haptic="light"
                  scaleTo={0.92}
                  borderRadius={19}
                  hitSlop={6}
                  onPress={onPressEdit}
                  accessibilityRole="button"
                  accessibilityLabel="Edit Profile"
                  style={styles.actionCircle}>
                  <Ionicons name="pencil" size={16} color="#FFFFFF" />
                </HapticPressable>
              )}
            </View>
          )}
        </View>
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    gap: 12,
  },
  avatar: {
    width: 65,
    height: 65,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  identityText: {
    flex: 1,
    gap: 8,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontFamily: SuisseFonts.worksMedium,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.5,
    color: '#FFFFFF',
    flexShrink: 1,
  },
  verifiedBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedImg: {
    width: 17,
    height: 17,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 14,
    lineHeight: 17,
    color: 'rgba(255, 255, 255, 0.94)',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
