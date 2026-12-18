import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInLeft, FadeInRight, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { CenterModal } from '@/components/ui/CenterModal';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { useAccountState } from '@/store/account';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';
import { ADGURU_PALETTE, AdGuruItem, useAdGuruStore } from './adGuruData';
import { AdGuruHeader } from './AdGuruHeader';
import { ADGURU_COVERS, TopicTagBadge, VERIFIED_BADGE } from './AdGuruParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

type CoursesSubTab = 'in-progress' | 'completed';

interface MyCoursesViewProps {
  onBack: () => void;
  onContinueCourse: (course: AdGuruItem) => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 259:2817 & 269:63 — My Courses (In Progress / Completed tabs + Continue & Certificate modal). */
export const MyCoursesView: React.FC<MyCoursesViewProps> = ({
  onBack,
  onContinueCourse,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;
  const account = useAccountState();
  const { items } = useAdGuruStore();

  const [tab, setTab] = useState<CoursesSubTab>('in-progress');
  const [certCourse, setCertCourse] = useState<AdGuruItem | null>(null);

  const list = useMemo(() => {
    const enrolledCourses = items.filter((i) => i.kind === 'courses' && i.enrolled);
    if (tab === 'in-progress') {
      return enrolledCourses.filter((i) => i.completedPercent < 100);
    }
    return enrolledCourses.filter((i) => i.completedPercent >= 100);
  }, [items, tab]);

  const paneAnim = reduceMotion
    ? undefined
    : (tab === 'in-progress' ? FadeInLeft : FadeInRight).duration(210);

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
      />

      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
        ]}>
        {/* Title & In Progress / Completed toggle */}
        <View style={styles.titleSegmentRow}>
          <Text style={styles.pageTitle}>Courses</Text>

          <View style={styles.pillToggle}>
            <HapticPressable
              haptic="selection"
              scaleTo={0.96}
              borderRadius={Radii.pill}
              onPress={() => setTab('in-progress')}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === 'in-progress' }}
              style={[styles.toggleBtn, tab === 'in-progress' && styles.toggleBtnActive]}>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.toggleText, tab === 'in-progress' && styles.toggleTextActive]}
                numberOfLines={1}>
                In Progress
              </Text>
            </HapticPressable>

            <HapticPressable
              haptic="selection"
              scaleTo={0.96}
              borderRadius={Radii.pill}
              onPress={() => setTab('completed')}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === 'completed' }}
              style={[styles.toggleBtn, tab === 'completed' && styles.toggleBtnActive]}>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.toggleText, tab === 'completed' && styles.toggleTextActive]}
                numberOfLines={1}>
                Completed
              </Text>
            </HapticPressable>
          </View>
        </View>

        <Animated.View key={tab} entering={paneAnim} style={styles.cardList}>
          {list.map((course) => {
            const done = course.completedPercent >= 100;
            return (
              <View key={course.id} style={styles.courseCard}>
                <View style={styles.cardTopRow}>
                  <Image
                    source={ADGURU_COVERS[course.coverVariant]}
                    style={styles.thumb}
                    contentFit="cover"
                  />

                  <View style={styles.cardMetaCol}>
                    <Text style={styles.courseTitle} numberOfLines={2}>
                      {course.title}
                    </Text>

                    <TopicTagBadge label={course.badgeTag} />

                    <Text style={styles.progressText}>
                      {done
                        ? '100% Completed'
                        : `${course.completedPercent}% to Complete`}
                    </Text>

                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${Math.min(Math.max(course.completedPercent, 6), 100)}%` },
                        ]}
                      />
                    </View>
                  </View>
                </View>

                <HapticPressable
                  haptic="light"
                  scaleTo={0.98}
                  borderRadius={10}
                  onPress={() => (done ? setCertCourse(course) : onContinueCourse(course))}
                  accessibilityRole="button"
                  accessibilityLabel={done ? 'View Certificate' : 'Continue course'}
                  style={styles.actionBtn}>
                  <Text style={styles.actionBtnText}>
                    {done ? 'Certificate' : 'Continue'}
                  </Text>
                </HapticPressable>
              </View>
            );
          })}

          {list.length === 0 && (
            <View style={styles.emptyCard}>
              <Ionicons name="ribbon-outline" size={28} color={BrandColors.primary} />
              <Text style={styles.emptyTitle}>
                {tab === 'in-progress' ? 'No active courses' : 'No completed courses yet'}
              </Text>
              <Text style={styles.emptySub}>
                {tab === 'in-progress'
                  ? 'Explore AdGuru courses to start tracking your progress.'
                  : 'Finish all lessons in a course to unlock your AdGuru certificate.'}
              </Text>
            </View>
          )}
        </Animated.View>
        <PoweredBy />
      </Animated.ScrollView>

      {/* Completion Certificate Modal */}
      <CenterModal visible={!!certCourse} onClose={() => setCertCourse(null)}>
        {certCourse && (
          <View style={styles.certWrap}>
            <View style={styles.certSealRow}>
              <Image source={VERIFIED_BADGE} style={styles.certSeal} contentFit="contain" />
              <Text style={styles.certEyebrow}>ADGURU CERTIFICATE</Text>
            </View>

            <Text style={styles.certHeading}>{certCourse.title}</Text>
            <Text style={styles.certBody}>
              Awarded to {account.name} for completing 100% of curriculum milestones under Guru{' '}
              {certCourse.guruName}.
            </Text>

            <View style={styles.certActions}>
              <HapticPressable
                haptic="light"
                scaleTo={0.97}
                borderRadius={14}
                onPress={() => setCertCourse(null)}
                style={styles.certCloseBtn}>
                <Text style={styles.certCloseText}>Close</Text>
              </HapticPressable>

              <HapticPressable
                haptic="medium"
                scaleTo={0.97}
                borderRadius={14}
                onPress={() => {
                  const title = certCourse.title;
                  setCertCourse(null);
                  appToast.success(
                    'Certificate saved',
                    `${title} credential has been added to your AdStreet profile.`,
                  );
                }}
                style={styles.certSaveBtn}>
                <Text style={styles.certSaveText}>Share / Save</Text>
              </HapticPressable>
            </View>
          </View>
        )}
      </CenterModal>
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
      paddingTop: 10,
    },
    titleSegmentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      marginBottom: 16,
    },
    pageTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 24,
      lineHeight: 30,
      color: t.text,
    },
    pillToggle: {
      flexDirection: 'row',
      padding: 4,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.72)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.94)',
      ...iosShadow(Shadows.card),
    },
    toggleBtn: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: Radii.pill,
    },
    toggleBtnActive: {
      backgroundColor: BrandColors.primary,
      ...Shadows.buttonGlow,
    },
    toggleText: {
      fontSize: 13,
      color: t.text,
      fontFamily: SwitzerFonts.regular,
    },
    toggleTextActive: {
      color: '#FFFFFF',
      fontFamily: SwitzerFonts.semibold,
    },
    cardList: {
      gap: 12,
    },
    courseCard: {
      padding: 14,
      borderRadius: 20,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.94)',
      gap: 14,
      ...iosShadow(Shadows.card),
    },
    cardTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    thumb: {
      width: 140,
      height: 108,
      borderRadius: 16,
      backgroundColor: t.surfaceAlt,
    },
    cardMetaCol: {
      flex: 1,
      gap: 9,
      alignItems: 'flex-start',
    },
    courseTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      lineHeight: 22,
      color: t.text,
    },
    progressText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    progressTrack: {
      width: '100%',
      height: 10,
      borderRadius: 5,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : '#E0E0E0',
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 5,
      backgroundColor: BrandColors.primary,
    },
    actionBtn: {
      minHeight: 36,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: BrandColors.primary,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.card,
    },
    actionBtnText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    emptyCard: {
      padding: 28,
      borderRadius: 16,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      gap: 8,
    },
    emptyTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 17,
      color: t.text,
    },
    emptySub: {
      fontSize: 13,
      color: t.textMuted,
      textAlign: 'center',
      lineHeight: 19,
    },
    certWrap: {
      alignItems: 'center',
      gap: 12,
      paddingTop: 6,
    },
    certSealRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    certSeal: {
      width: 22,
      height: 22,
    },
    certEyebrow: {
      fontSize: 12,
      fontFamily: SwitzerFonts.bold,
      letterSpacing: 1.2,
      color: BrandColors.primary,
    },
    certHeading: {
      fontFamily: SuisseFonts.worksBold,
      fontSize: 22,
      color: t.text,
      textAlign: 'center',
    },
    certBody: {
      fontSize: 14,
      lineHeight: 21,
      color: t.textSecondary,
      textAlign: 'center',
      marginBottom: 8,
    },
    certActions: {
      flexDirection: 'row',
      gap: 10,
      width: '100%',
    },
    certCloseBtn: {
      flex: 1,
      minHeight: 46,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    certCloseText: {
      fontSize: 15,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    certSaveBtn: {
      flex: 1,
      minHeight: 46,
      borderRadius: 14,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.buttonGlow,
    },
    certSaveText: {
      fontSize: 15,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
  });
