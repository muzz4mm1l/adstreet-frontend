import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { BrandColors } from '@/constants/theme';
import { useUserRole } from '@/store/userRole';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';
import { SwitzerFonts } from '@/constants/typography';

/** Small pill showing which side of AdStreet the account is on: Job Seeker or Job Provider. */
export const RoleBadge: React.FC = () => {
  const styles = useThemedStyles(createStyles);
  const role = useUserRole();
  const provider = role === 'provider';
  return (
    <View
      style={styles.pill}
      accessible
      accessibilityLabel={provider ? 'Account type: Job Provider' : 'Account type: Job Seeker'}>
      <Ionicons
        name={provider ? 'briefcase-outline' : 'megaphone-outline'}
        size={12}
        color={BrandColors.primary}
      />
      <Text style={styles.text} numberOfLines={1}>
        {provider ? 'Job Provider' : 'Job Seeker'}
      </Text>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: t.primaryTint,
    },
    text: {
      fontSize: 12,
      fontFamily: SwitzerFonts.bold,
      color: t.scheme === 'dark' ? t.text : BrandColors.primary,
    },
  });
