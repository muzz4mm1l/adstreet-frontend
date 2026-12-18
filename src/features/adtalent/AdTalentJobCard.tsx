import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '@/components/ui/AppText';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Shadows } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { AppTheme, withAlpha } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { AdTalentJob } from './adTalentData';
import { ListingBadges } from '@/features/adbazaar/ListingBadges';

interface Props {
  job: AdTalentJob;
  saved: boolean;
  applied: boolean;
  onPress: () => void;
  onToggleSave: () => void;
}

/** Job listing card (Indeed style): company, title, where, pay, type and when it was posted. */
export const AdTalentJobCard: React.FC<Props> = React.memo(
  ({ job, saved, applied, onPress, onToggleSave }) => {
    const styles = useThemedStyles(createStyles);
    const theme = useAppTheme();

    return (
      <HapticPressable
        haptic="light"
        scaleTo={0.985}
        borderRadius={20}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${job.title} at ${job.company}, ${job.location}, ${job.salary}`}
        style={styles.card}>
        <ListingBadges featured={job.featured} promoted={job.promoted} />
        <View style={styles.topRow}>
          <LinearGradient
            colors={job.avatarColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatar}>
            <Text maxFontSizeMultiplier={1.25} style={styles.avatarText}>
              {job.initials}
            </Text>
          </LinearGradient>
          <View style={styles.titleCol}>
            <Text style={styles.title} numberOfLines={2}>
              {job.title}
            </Text>
            <Text style={styles.company} numberOfLines={2}>
              {job.company}
            </Text>
          </View>
          <HapticPressable
            haptic="selection"
            scaleTo={0.9}
            borderRadius={18}
            onPress={onToggleSave}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Remove from saved jobs' : 'Save job'}
            style={styles.saveBtn}>
            <Ionicons
              name={saved ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={saved ? BrandColors.primary : theme.textMuted}
            />
          </HapticPressable>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="location-outline" size={14} color={theme.textMuted} />
            <Text style={styles.metaText}>{job.location}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="business-outline" size={14} color={theme.textMuted} />
            <Text style={styles.metaText}>{job.workMode}</Text>
          </View>
        </View>

        <View style={styles.chipRow}>
          <View style={[styles.chip, { backgroundColor: withAlpha('#0E9F6E', 0.14) }]}>
            <Text maxFontSizeMultiplier={1.25} style={[styles.chipText, { color: '#0E9F6E' }]}>
              {job.salary}
            </Text>
          </View>
          <View style={[styles.chip, { backgroundColor: withAlpha(theme.textMuted, 0.14) }]}>
            <Text maxFontSizeMultiplier={1.25} style={[styles.chipText, { color: theme.text }]}>
              {job.type}
            </Text>
          </View>
        </View>

        <View style={styles.footerRow}>
          <Text style={styles.posted}>
            {job.urgent ? (
              <Text style={styles.urgent}>Urgently hiring  ·  </Text>
            ) : null}
            Posted {job.posted}
          </Text>
          {applied ? (
            <View style={styles.appliedPill}>
              <Ionicons name="checkmark-circle" size={13} color="#0E9F6E" />
              <Text maxFontSizeMultiplier={1.25} style={styles.appliedText}>
                Applied
              </Text>
            </View>
          ) : null}
        </View>
      </HapticPressable>
    );
  },
);
AdTalentJobCard.displayName = 'AdTalentJobCard';

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    card: {
      backgroundColor: t.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: t.border,
      padding: 14,
      gap: 10,
      ...Shadows.card,
    },
    topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
    avatar: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: '#FFFFFF', fontSize: 15, fontFamily: SwitzerFonts.black, letterSpacing: 0.4 },
    titleCol: { flex: 1, minWidth: 0, gap: 2 },
    title: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 17,
      lineHeight: 22,
      letterSpacing: -0.3,
      includeFontPadding: false,
      color: t.text,
    },
    company: { fontSize: 13, color: t.textMuted },
    saveBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    metaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 14, rowGap: 4 },
    metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    metaText: { fontSize: 12, color: t.textMuted },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15 },
    chipText: { fontSize: 12, fontFamily: SwitzerFonts.medium },
    footerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    posted: { fontSize: 11, color: t.textMuted, flexShrink: 1 },
    urgent: { fontFamily: SwitzerFonts.medium, color: BrandColors.primary },
    appliedPill: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    appliedText: { fontSize: 12, fontFamily: SwitzerFonts.medium, color: '#0E9F6E' },
  });
