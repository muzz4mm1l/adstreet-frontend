import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Image, ImageSource } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { HapticPressable } from '@/components/ui/HapticPressable';

interface AuthHeaderProps {
  showBack?: boolean;
  onBack?: () => void;
  logoSource?: ImageSource;
}

export const AuthHeader: React.FC<AuthHeaderProps> = ({
  showBack = false,
  onBack,
  logoSource,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  return (
    <View style={styles.container}>
      <View style={styles.actionSlot}>
        {showBack && (
          <HapticPressable
            onPress={onBack}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={styles.backButton}>
            <Ionicons name="chevron-back" size={20} color={theme.text} />
          </HapticPressable>
        )}
      </View>

      <View style={[styles.logoWrapper, logoSource ? styles.loginLogoOffset : undefined]}>
        <Image
          source={logoSource ?? require('@/assets/images/auth-logo-clean.png')}
          style={styles.logo}
          contentFit="contain"
          transition={200}
        />
      </View>

      <View style={styles.actionSlot} />
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    width: '100%',
  },
  actionSlot: {
    width: 44,
    height: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  backButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    backgroundColor: t.surface,
    borderWidth: 1,
    borderColor: t.border,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  logoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginLogoOffset: {
    marginTop: 10,
  },
  logo: {
    width: 72,
    height: 70,
  },
});
