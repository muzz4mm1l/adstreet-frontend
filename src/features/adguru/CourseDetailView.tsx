import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';
import {
  ADGURU_PALETTE,
  AdGuruItem,
  enrollInCourse,
} from './adGuruData';
import { AdGuruHeader } from './AdGuruHeader';
import {
  ADGURU_COVERS,
  DurationBadge,
  GuruMiniCard,
  PriceBadge,
} from './AdGuruParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import Animated from 'react-native-reanimated';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface CourseDetailViewProps {
  course: AdGuruItem;
  onBack: () => void;
  onStartCourse: (course: AdGuruItem) => void;
  onOpenMyCourses: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 252:2565 — Course hero card, Guru badge, Enroll Now CTA, Syllabus & bullet points. */
export const CourseDetailView: React.FC<CourseDetailViewProps> = ({
  course,
  onBack,
  onStartCourse,
  onOpenMyCourses,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const insets = useSafeAreaInsets();

  const handlePrimaryCta = () => {
    if (!course.enrolled) {
      enrollInCourse(course.id);
      appToast.success(
        'Enrolled in course',
        `You now have full access to ${course.title}.`,
      );
    }
    onStartCourse(course);
  };

  return (
    <View style={styles.root}>
      <StickyTopBar logo="adguru" sticky={sticky} title="adguru" onBack={onBack} onOpenMenu={onOpenMenu} />
      <AdGuruHeader
        showBackChevron
        onBack={onBack}
        onOpenMenu={onOpenMenu}
        onPressBrand={onPressBrand}
        onOpenSearch={onOpenSearch}
        onOpenNotifications={onOpenNotifications}
        onPressRightPill={onOpenMyCourses}
        rightPillLabel="My Courses"
      />

      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
        ]}>
        {/* Hero Cover Card */}
        <View style={styles.heroCard}>
          <Image
            source={ADGURU_COVERS[course.coverVariant]}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.02)', 'rgba(0,0,0,0.72)']}
            start={{ x: 0.5, y: 0.1 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroTitle} numberOfLines={2}>
              {course.title}
            </Text>
            <View style={styles.heroBadges}>
              <PriceBadge label={course.priceLabel} />
              <DurationBadge label={course.durationLabel} />
            </View>
          </View>
        </View>

        {/* Guru + Enroll CTA */}
        <View style={styles.guruActionRow}>
          <GuruMiniCard name={course.guruName} />

          <HapticPressable
            haptic="medium"
            scaleTo={0.96}
            borderRadius={10}
            onPress={handlePrimaryCta}
            accessibilityRole="button"
            accessibilityLabel={course.enrolled ? 'Continue course' : 'Enroll Now'}
            style={styles.enrollBtn}>
            <Text maxFontSizeMultiplier={1.25} style={styles.enrollText} numberOfLines={1}>
              {course.enrolled ? 'Continue' : 'Enroll Now'}
            </Text>
          </HapticPressable>
        </View>

        {/* Syllabus */}
        <View style={styles.syllabusSection}>
          <Text style={styles.sectionTitle}>Syllabus</Text>
          <Text style={styles.overviewText}>{course.overview}</Text>

          <View style={styles.bulletList}>
            {course.highlights.map((line, i) => (
              <View key={i} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{line}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Quick Lesson Count Card */}
        {course.lessons.length > 0 && (
          <View style={styles.lessonMetaCard}>
            <Text style={styles.lessonMetaTitle}>Course Modules</Text>
            <Text style={styles.lessonMetaSub}>
              {course.lessons.length} structured lessons · Self-paced certificate track
            </Text>
          </View>
        )}
        <PoweredBy />
      </Animated.ScrollView>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADGURU_PALETTE.lightCanvas,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 8,
    },
    heroCard: {
      minHeight: 170,
      borderRadius: Radii.lg,
      overflow: 'hidden',
      backgroundColor: t.surfaceAlt,
      ...Shadows.card,
    },
    heroOverlay: {
      flex: 1,
      justifyContent: 'flex-end',
      padding: 14,
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 10,
    },
    heroTitle: {
      flex: 1,
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      lineHeight: 27,
      color: '#FFFFFF',
    },
    heroBadges: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    guruActionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 18,
      gap: 12,
    },
    enrollBtn: {
      minHeight: 36,
      paddingHorizontal: 18,
      borderRadius: 10,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.buttonGlow,
    },
    enrollText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
    syllabusSection: {
      marginTop: 22,
      gap: 12,
    },
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      lineHeight: 28,
      color: t.text,
    },
    overviewText: {
      fontSize: 15,
      lineHeight: 22,
      color: t.textSecondary,
    },
    bulletList: {
      gap: 10,
      marginTop: 4,
    },
    bulletRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    bulletDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: BrandColors.primary,
      marginTop: 8,
    },
    bulletText: {
      flex: 1,
      fontSize: 14,
      lineHeight: 21,
      color: t.textSecondary,
    },
    lessonMetaCard: {
      marginTop: 22,
      padding: 14,
      borderRadius: 14,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.72)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 4,
      ...iosShadow(Shadows.card),
    },
    lessonMetaTitle: {
      fontSize: 15,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    lessonMetaSub: {
      fontSize: 13,
      color: t.textMuted,
    },
  });
