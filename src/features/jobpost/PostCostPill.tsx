import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Text } from '@/components/ui/AppText';
import { SwitzerFonts } from '@/constants/typography';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';

/** AdCoins charged for publishing a new ad on AdBazaar. */
export const POST_AD_COST = 10;

export const PostCostPill: React.FC = () => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.pill} accessibilityLabel={`${POST_AD_COST} AdCoins to post an ad`}>
      <Image
        source={require('@/assets/images/adstreet-coin.png')}
        style={styles.coin}
        contentFit="contain"
      />
      <Text maxFontSizeMultiplier={1.25} style={styles.value}>
        {POST_AD_COST} coins
      </Text>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 14,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : '#FFFFFF',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(236, 32, 41, 0.18)',
    },
    coin: { width: 18, height: 18 },
    value: { fontSize: 14, fontFamily: SwitzerFonts.bold, color: t.text },
  });
