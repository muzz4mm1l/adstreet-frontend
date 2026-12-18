import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { CenterModal } from '@/components/ui/CenterModal';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Radii, Shadows } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const LOGOUT_ILLUSTRATION = require('@/assets/images/account/logout-illustration.png');
const DELETE_ILLUSTRATION = require('@/assets/images/account/delete-illustration.png');

interface ConfirmModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Figma 292:1022 — Log out confirmation dialog. */
export const LogoutConfirmModal: React.FC<ConfirmModalProps> = ({
  visible,
  onCancel,
  onConfirm,
}) => {
  const styles = useThemedStyles(createStyles);

  const handleConfirm = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    onConfirm();
  };

  return (
    <CenterModal visible={visible} onClose={onCancel}>
      <View style={styles.wrap}>
        <HapticPressable
          haptic="light"
          scaleTo={0.9}
          hitSlop={12}
          borderRadius={16}
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="Close dialog"
          style={styles.closeBtn}>
          <Ionicons name="close" size={19} color={styles.closeIcon.color} />
        </HapticPressable>

        <View style={styles.artWrap}>
          <Image
            source={LOGOUT_ILLUSTRATION}
            style={styles.logoutArt}
            contentFit="contain"
          />
        </View>

        <Text maxFontSizeMultiplier={1.3} style={styles.title}>
          Log out
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={styles.body}>
          Are you sure you want to log out?
        </Text>

        <View style={styles.btnRow}>
          <HapticPressable
            haptic="light"
            scaleTo={0.97}
            borderRadius={Radii.lg}
            onPress={onCancel}
            accessibilityRole="button"
            accessibilityLabel="Cancel"
            style={styles.cancelBtn}>
            <Text maxFontSizeMultiplier={1.25} style={styles.cancelText}>
              Cancel
            </Text>
          </HapticPressable>

          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={Radii.lg}
            onPress={handleConfirm}
            accessibilityRole="button"
            accessibilityLabel="Confirm log out"
            style={styles.confirmBtn}>
            <Text maxFontSizeMultiplier={1.25} style={styles.confirmText}>
              Log out
            </Text>
          </HapticPressable>
        </View>
      </View>
    </CenterModal>
  );
};

/** Figma 299:1220 — Delete Your Account confirmation dialog. */
export const DeleteAccountModal: React.FC<ConfirmModalProps> = ({
  visible,
  onCancel,
  onConfirm,
}) => {
  const styles = useThemedStyles(createStyles);

  const handleDelete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    onConfirm();
  };

  return (
    <CenterModal visible={visible} onClose={onCancel}>
      <View style={styles.wrap}>
        <HapticPressable
          haptic="light"
          scaleTo={0.9}
          hitSlop={12}
          borderRadius={16}
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="Close dialog"
          style={styles.closeBtn}>
          <Ionicons name="close" size={19} color={styles.closeIcon.color} />
        </HapticPressable>

        <View style={styles.artWrap}>
          <Image
            source={DELETE_ILLUSTRATION}
            style={styles.deleteArt}
            contentFit="contain"
          />
        </View>

        <Text maxFontSizeMultiplier={1.3} style={styles.title}>
          Delete Your Account
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={styles.body}>
          Are you sure you want to delete your account? This action cannot be undone.
        </Text>

        <View style={styles.btnRow}>
          <HapticPressable
            haptic="light"
            scaleTo={0.97}
            borderRadius={Radii.lg}
            onPress={onCancel}
            accessibilityRole="button"
            accessibilityLabel="Cancel"
            style={styles.cancelBtn}>
            <Text maxFontSizeMultiplier={1.25} style={styles.cancelText}>
              Cancel
            </Text>
          </HapticPressable>

          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={Radii.lg}
            onPress={handleDelete}
            accessibilityRole="button"
            accessibilityLabel="Delete account"
            style={styles.confirmBtn}>
            <Text maxFontSizeMultiplier={1.25} style={styles.confirmText}>
              Delete
            </Text>
          </HapticPressable>
        </View>
      </View>
    </CenterModal>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    wrap: {
      alignItems: 'center',
      paddingTop: 6,
    },
    closeBtn: {
      position: 'absolute',
      top: -4,
      right: -4,
      width: 34,
      height: 34,
      borderRadius: 17,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2,
    },
    closeIcon: {
      color: t.textMuted,
    },
    artWrap: {
      marginTop: 6,
      marginBottom: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoutArt: {
      width: 88,
      height: 88,
    },
    deleteArt: {
      width: 72,
      height: 88,
    },
    title: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.6,
      color: t.text,
      textAlign: 'center',
      marginBottom: 8,
    },
    body: {
      fontSize: 14,
      lineHeight: 20,
      color: t.textSecondary,
      textAlign: 'center',
      marginBottom: 22,
      paddingHorizontal: 10,
    },
    btnRow: {
      flexDirection: 'row',
      gap: 10,
      width: '100%',
    },
    cancelBtn: {
      flex: 1,
      minHeight: 54,
      borderRadius: Radii.lg,
      borderWidth: 1,
      borderColor: BrandColors.primary,
      backgroundColor: t.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    confirmBtn: {
      flex: 1,
      minHeight: 54,
      borderRadius: Radii.lg,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.buttonGlow,
    },
    confirmText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
  });
