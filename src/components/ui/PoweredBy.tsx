import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Text } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

/**
 * Small attribution line shown at the very end of a page's scrolling content
 * (inside the ScrollView / as a FlatList's ListFooterComponent), above the bottom padding
 * that clears the floating tab bar.
 */
export const PoweredBy: React.FC = () => {
  const theme = useAppTheme();
  return (
    <View style={styles.wrap} pointerEvents="none">
      <Text numberOfLines={1} style={[styles.text, { color: theme.textMuted }]}>
        Powered By
      </Text>
      <Image
        source={require('@/assets/images/sidat-logo.png')}
        style={styles.logo}
        contentFit="contain"
        accessibilityLabel="Sidat Technologies & Digital"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingTop: 20, paddingBottom: 8 },
  logo: { width: 28, height: 26 },
  text: { fontSize: 13, lineHeight: 17, opacity: 0.75, letterSpacing: 0.2 },
});
