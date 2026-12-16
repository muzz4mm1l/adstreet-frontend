import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/AppText';
import { SwitzerFonts } from '@/constants/typography';

interface Props {
  featured?: boolean;
  promoted?: boolean;
}

/** "Featured" and "Paid Promotion" badges shown on top of an ad listing card. */
export const ListingBadges: React.FC<Props> = ({ featured, promoted }) => {
  if (!featured && !promoted) return null;
  return (
    <View style={styles.row}>
      {featured ? (
        <View style={[styles.badge, styles.featured]}>
          <Ionicons name="star" size={11} color="#B45309" />
          <Text maxFontSizeMultiplier={1.2} style={[styles.text, { color: '#B45309' }]}>
            Featured
          </Text>
        </View>
      ) : null}
      {promoted ? (
        <View style={[styles.badge, styles.promoted]}>
          <Ionicons name="megaphone" size={11} color="#6D28D9" />
          <Text maxFontSizeMultiplier={1.2} style={[styles.text, { color: '#6D28D9' }]}>
            Paid Promotion
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  featured: { backgroundColor: 'rgba(245, 158, 11, 0.16)' },
  promoted: { backgroundColor: 'rgba(124, 58, 237, 0.14)' },
  text: { fontSize: 11, fontFamily: SwitzerFonts.medium },
});
