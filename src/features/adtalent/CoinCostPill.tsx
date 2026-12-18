import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Text } from '@/components/ui/AppText';
import { SwitzerFonts } from '@/constants/typography';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';

/** AdCoins needed to apply to a job (same coin badge as AdBazaar). */
export const CoinCostPill: React.FC<{ cost: number }> = ({ cost }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.pill} accessibilityLabel={`${cost} AdCoins to apply`}>
      <Image
        source={require('@/assets/images/adstreet-coin.png')}
        style={styles.coin}
        contentFit="contain"
      />
      <Text maxFontSizeMultiplier={1.25} style={styles.value}>
        {cost}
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
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : '#FBF4F4',
    },
    coin: { width: 16, height: 16 },
    value: { fontSize: 12, fontFamily: SwitzerFonts.bold, color: t.text },
  });
