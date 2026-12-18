import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADGURU_PALETTE,
  AdGuruItem,
  completeAllCourseLessons,
  toggleCourseLesson,
} from './adGuruData';
import { AdGuruHeader } from './AdGuruHeader';
import { ADGURU_COVERS } from './AdGuruParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface CoursePlayerViewProps {
  course: AdGuruItem;
  onBack: () => void;
  onOpenMyCourses: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 253:2717 — Enrolled Course Player with video preview, progress bar & accordion Lessons. */
export const CoursePlayerView: React.FC<CoursePlayerViewProps> = ({
  course,
  onBack,
  onOpenMyCourses,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;

  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(
    course.lessons[0]?.id ?? null,
  );
  const [playingLessonId, setPlayingLessonId] = useState<string | null>(null);

  const isCompleted = course.completedPercent >= 100;
  const activeLesson =
    course.lessons.find((l) => l.id === playingLessonId) ?? course.lessons[0];

  const handleMarkCourseComplete = () => {
    if (isCompleted) {
      onOpenMyCourses();
      return;
    }
    completeAllCourseLessons(course.id);
    appToast.success(
      'Course completed',
      `${course.title} reached 100%. Your certificate is ready.`,
      {
        button: {
          title: 'View',
          onPress: onOpenMyCourses,
        },
      },
    );
  };

  const handleTogglePlay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (playingLessonId) {
      setPlayingLessonId(null);
    } else if (activeLesson) {
      setPlayingLessonId(activeLesson.id);
    }
  };

  const handleToggleLessonDone = (lessonId: string, currentlyDone: boolean) => {
    Haptics.selectionAsync().catch(() => {});
    toggleCourseLesson(course.id, lessonId);
    if (!currentlyDone) {
      appToast.info('Lesson progress saved', 'Updated your completion percentage.');
    }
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
        badgeRight={
          <HapticPressable
            haptic="light"
            scaleTo={0.95}
            borderRadius={10}
            onPress={handleMarkCourseComplete}
            accessibilityRole="button"
            accessibilityLabel={isCompleted ? 'Completed' : 'Mark course complete'}
            style={[styles.completeBtn, isCompleted && styles.completeBtnDone]}>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.completeBtnText, isCompleted && styles.completeBtnDoneText]}>
              {isCompleted ? 'Completed' : 'Complete'}
            </Text>
          </HapticPressable>
        }
      />

      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
        ]}>
        {/* Interactive Video Stage */}
        <HapticPressable
          haptic="none"
          scaleTo={0.99}
          borderRadius={Radii.lg}
          onPress={handleTogglePlay}
          accessibilityRole="button"
          accessibilityLabel={playingLessonId ? 'Pause lesson preview' : 'Play lesson preview'}
          style={styles.videoCard}>
          <Image
            source={ADGURU_COVERS[course.coverVariant]}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.12)', 'rgba(0,0,0,0.68)']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.playCenter}>
            <View style={styles.playRing}>
              <Ionicons
                name={playingLessonId ? 'pause' : 'play'}
                size={22}
                color={BrandColors.primary}
              />
            </View>
          </View>

          {activeLesson && (
            <View style={styles.nowPlayingBar}>
              <Text style={styles.nowPlayingText} numberOfLines={2}>
                {playingLessonId ? `Playing: ${activeLesson.title}` : activeLesson.title}
              </Text>
              <Text style={styles.nowPlayingTime} numberOfLines={2}>
                {activeLesson.duration}
              </Text>
            </View>
          )}
        </HapticPressable>

        {/* Progress Bar */}
        <View style={styles.progressSection}>
          <Text style={styles.progressLabel}>
            {isCompleted ? '100% Completed' : `${course.completedPercent}% to Complete`}
          </Text>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(Math.max(course.completedPercent, 4), 100)}%` },
              ]}
            />
          </View>
        </View>

        {/* Lessons Accordion */}
        <Text style={styles.sectionTitle}>Lessons</Text>

        <View style={styles.lessonsList}>
          {course.lessons.map((lesson) => {
            const expanded = expandedLessonId === lesson.id;
            const isPlaying = playingLessonId === lesson.id;
            return (
              <View key={lesson.id} style={styles.lessonCard}>
                <HapticPressable
                  haptic="selection"
                  scaleTo={0.99}
                  borderRadius={14}
                  onPress={() => setExpandedLessonId(expanded ? null : lesson.id)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                  style={styles.lessonHeaderRow}>
                  <View style={styles.lessonLead}>
                    <Ionicons
                      name={lesson.completed ? 'checkmark-circle' : 'ellipse-outline'}
                      size={18}
                      color={lesson.completed ? BrandColors.primary : theme.textMuted}
                    />
                    <Text style={styles.lessonTitle} numberOfLines={2}>
                      {lesson.title}
                    </Text>
                  </View>

                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={theme.textSecondary}
                  />
                </HapticPressable>

                {expanded && (
                  <Animated.View
                    entering={reduceMotion ? undefined : FadeInDown.duration(180)}
                    style={styles.lessonExpandedBody}>
                    <Text style={styles.lessonSummary}>{lesson.summary}</Text>

                    <View style={styles.lessonActions}>
                      <HapticPressable
                        haptic="light"
                        scaleTo={0.96}
                        borderRadius={10}
                        onPress={() => setPlayingLessonId(isPlaying ? null : lesson.id)}
                        style={styles.lessonPlayBtn}>
                        <Ionicons
                          name={isPlaying ? 'pause' : 'play'}
                          size={13}
                          color="#FFFFFF"
                        />
                        <Text style={styles.lessonPlayBtnText}>
                          {isPlaying ? 'Pause' : `Watch (${lesson.duration})`}
                        </Text>
                      </HapticPressable>

                      <HapticPressable
                        haptic="selection"
                        scaleTo={0.96}
                        borderRadius={10}
                        onPress={() => handleToggleLessonDone(lesson.id, lesson.completed)}
                        style={styles.lessonMarkBtn}>
                        <Text style={styles.lessonMarkBtnText}>
                          {lesson.completed ? 'Completed' : 'Mark Complete'}
                        </Text>
                      </HapticPressable>
                    </View>
                  </Animated.View>
                )}
              </View>
            );
          })}
        </View>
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
    completeBtn: {
      minHeight: 30,
      paddingHorizontal: 14,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: BrandColors.primary,
      backgroundColor: t.scheme === 'dark' ? t.surface : '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.card,
    },
    completeBtnDone: {
      backgroundColor: BrandColors.primary,
    },
    completeBtnText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    completeBtnDoneText: {
      color: '#FFFFFF',
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 8,
    },
    videoCard: {
      minHeight: 170,
      borderRadius: Radii.lg,
      overflow: 'hidden',
      backgroundColor: t.surfaceAlt,
      justifyContent: 'space-between',
      ...Shadows.card,
    },
    playCenter: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    playRing: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: 'rgba(255, 255, 255, 0.92)',
      borderWidth: 2,
      borderColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.buttonGlow,
    },
    nowPlayingBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 10,
      gap: 10,
    },
    nowPlayingText: {
      flex: 1,
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
    nowPlayingTime: {
      fontSize: 12,
      color: 'rgba(255, 255, 255, 0.88)',
    },
    progressSection: {
      marginTop: 18,
      gap: 8,
    },
    progressLabel: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    progressTrack: {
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
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      lineHeight: 28,
      color: t.text,
      marginTop: 22,
      marginBottom: 12,
    },
    lessonsList: {
      gap: 10,
    },
    lessonCard: {
      borderRadius: 14,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.94)',
      overflow: 'hidden',
      ...iosShadow(Shadows.card),
    },
    lessonHeaderRow: {
      minHeight: 46,
      paddingHorizontal: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    lessonLead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
      flex: 1,
    },
    lessonTitle: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
      flexShrink: 1,
    },
    lessonExpandedBody: {
      paddingHorizontal: 14,
      paddingBottom: 14,
      paddingTop: 2,
      gap: 12,
    },
    lessonSummary: {
      fontSize: 14,
      lineHeight: 20,
      color: t.textSecondary,
    },
    lessonActions: {
      flexDirection: 'row',
      gap: 8,
    },
    lessonPlayBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: BrandColors.primary,
    },
    lessonPlayBtnText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
    lessonMarkBtn: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.surfaceAlt,
    },
    lessonMarkBtnText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
  });
