import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { Shadows, iosShadow } from '@/constants/theme';
import { AppTheme, withAlpha } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const CLIENT_REVIEWS = [
  {
    id: 'rev-1',
    author: 'Hassan Raza',
    role: 'Marketing Lead, Zenith Retail',
    rating: '5.0',
    comment: 'Sharp art direction and responsive turnaround across our digital launch assets.',
    date: '2 weeks ago',
  },
  {
    id: 'rev-2',
    author: 'Ayesha Siddiqui',
    role: 'Brand Manager, Crescent Foods',
    rating: '4.9',
    comment: 'Clear communication, reliable campaign milestones, and polished Figma deliverables.',
    date: '1 month ago',
  },
];

/** Rating summary and client reviews, shown on My Profile. */
export const ProfileReviews: React.FC<{ hideHeading?: boolean }> = ({ hideHeading = false }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.section}>
      {hideHeading ? null : (
        <Text style={styles.heading} accessibilityRole="header">
          My Reviews
        </Text>
      )}
      <View style={styles.ratingSummaryCard}>
        <View style={styles.ratingBadge}>
          <Ionicons name="star" size={18} color="#F59E0B" />
          <Text style={styles.ratingValue}>4.95</Text>
        </View>
        <Text style={styles.ratingCount}>18 verified AdStreet reviews</Text>
      </View>
      {CLIENT_REVIEWS.map((rev) => (
        <View key={rev.id} style={styles.reviewCard}>
          <View style={styles.reviewHeader}>
            <View style={styles.reviewAuthorCol}>
              <Text style={styles.reviewAuthor} numberOfLines={2}>
                {rev.author}
              </Text>
              <Text style={styles.reviewRole} numberOfLines={2}>
                {rev.role}
              </Text>
            </View>
            <View style={styles.reviewScorePill}>
              <Ionicons name="star" size={12} color="#F59E0B" />
              <Text style={styles.reviewScoreText}>{rev.rating}</Text>
            </View>
          </View>
          <Text style={styles.reviewComment}>{rev.comment}</Text>
          <Text style={styles.reviewDate}>{rev.date}</Text>
        </View>
      ))}
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    section: { gap: 12 },
    heading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 20,
      color: t.text,
    },
    ratingSummaryCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      padding: 14,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.88)',
      borderWidth: 1,
      borderColor: t.border,
    },
    ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    ratingValue: {
      fontFamily: SuisseFonts.worksBold,
      fontSize: 22,
      color: t.text,
    },
    ratingCount: { flexShrink: 1, fontSize: 13, color: t.textSecondary },
    reviewCard: {
      padding: 14,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.85)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 8,
      ...iosShadow(Shadows.card),
    },
    reviewHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    reviewAuthorCol: { flex: 1, gap: 2 },
    reviewAuthor: {
      fontSize: 15,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    reviewRole: { fontSize: 12, color: t.textMuted },
    reviewScorePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 10,
      backgroundColor: withAlpha('#F59E0B', 0.12),
    },
    reviewScoreText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.bold,
      color: '#B45309',
    },
    reviewComment: { fontSize: 14, lineHeight: 20, color: t.textSecondary },
    reviewDate: { fontSize: 12, color: t.textMuted },
  });
