import React, { memo, useEffect, useState, useSyncExternalStore } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Text, AnimatedText } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  Extrapolation,
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeOut,
  FadeOutDown,
  FadeOutUp,
  interpolate,
  Keyframe,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimationPresets, BrandColors, iosShadow, Radii, Shadows } from '@/constants/theme';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { pulseBell, useBellCenterX } from '@/store/bellAnchor';
import {
  dismissToast,
  pauseToast,
  resumeToast,
  ToastOptions,
  ToastPosition,
  ToastRecord,
  ToastVariant,
  useToasts,
} from '@/lib/toast';
import { AppTheme, withAlpha } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

export interface ToasterProps {
  /** Default placement for toasts without an explicit position (default: 'top-center') */
  position?: ToastPosition;
  /** Optional global fill/style defaults merged beneath individual toast options */
  options?: Pick<ToastOptions, 'fill' | 'duration' | 'autopilot'>;
}

// Only one toast is expanded at a time. Expanding pauses its timer; collapsing resumes it.
let expandedToastId: string | null = null;
const expandedListeners = new Set<() => void>();
const subscribeExpanded = (cb: () => void) => {
  expandedListeners.add(cb);
  return () => {
    expandedListeners.delete(cb);
  };
};
const getExpandedId = () => expandedToastId;
function setExpandedId(id: string | null) {
  if (expandedToastId === id) return;
  if (expandedToastId) resumeToast(expandedToastId);
  expandedToastId = id;
  if (id) pauseToast(id);
  expandedListeners.forEach((l) => l());
}
function expandToast(id: string) {
  setExpandedId(id);
}
function collapseExpanded() {
  setExpandedId(null);
}

const BADGE_CONFIG: Record<
  ToastVariant,
  { icon: React.ComponentProps<typeof Ionicons>['name']; color: string }
> = {
  success: { icon: 'checkmark-circle', color: '#10B981' },
  error: { icon: 'close-circle', color: BrandColors.primary },
  warning: { icon: 'warning', color: '#F59E0B' },
  info: { icon: 'information-circle', color: '#0EA5E9' },
  action: { icon: 'flash', color: BrandColors.primary },
  loading: { icon: 'sync', color: '#0EA5E9' },
  default: { icon: 'notifications', color: '#64748B' },
  custom: { icon: 'sparkles', color: BrandColors.primary },
};

const dismissWithHaptic = (id: string) => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  dismissToast(id, { instant: true });
};

interface PillProps {
  item: ToastRecord;
  isTop: boolean;
  /** 0 = newest. Older toasts tuck behind it, scaled down, like a notification stack. */
  depth: number;
  defaultFill?: string;
  /** Horizontal centre of the notification bell; top toasts grow out of / shrink into it. */
  bellCenterX: number;
}

// Dynamic-Island shape; colours follow the app's light/dark theme.
const BELL_SIZE = 36; // the header icon buttons are 36px circles
const COMPACT_H = 36;
const SHELL_SPRING = { damping: 17.3, stiffness: 190, mass: 0.9 } as const;

const exitToIsland = (up: boolean) =>
  new Keyframe({
    0: { opacity: 1, transform: [{ scale: 1 }, { translateY: 0 }] },
    100: { opacity: 0, transform: [{ scale: 0.72 }, { translateY: up ? -16 : 16 }] },
  }).duration(200);
const EXIT_TOP = exitToIsland(true);
const EXIT_BOTTOM = exitToIsland(false);

const ToastPillCard = memo<PillProps>(({ item, isTop, depth, bellCenterX }) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const isDark = theme.scheme === 'dark';
  const shellBg = isDark ? theme.surface : 'rgba(255, 255, 255, 0.97)';
  const TEXT = isDark ? '#F8FAFC' : '#111827';
  const TEXT_DIM = isDark ? '#94A3B8' : '#4B5563';
  const shellBorder = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(227, 30, 36, 0.16)';
  const reduceMotion = useReducedMotion() ?? false;
  const { width: winW } = useWindowDimensions();
  const maxW = winW - 40; // same width as the Home header row it replaces

  const hasBody = Boolean(item.description || item.button || item.cancelButton);
  // Collapsed: a bar the size of the header row, replacing it. Tapping opens it downward.
  const compactW = maxW;

  // Starts collapsed and only opens when the user taps it (no auto-expand).
  const expandedId = useSyncExternalStore(subscribeExpanded, getExpandedId, getExpandedId);
  const expanded = expandedId === item.id;

  const translateY = useSharedValue(0);
  const sign = isTop ? -1 : 1;

  // Morph progress: 0 = small island capsule, 1 = full toast. Springs, so it overshoots a touch.
  const progress = useSharedValue(0);
  const expandSV = useSharedValue(0);
  const bodyHSV = useSharedValue(0);
  const badgeScale = useSharedValue(reduceMotion ? 1 : 0);
  const leaveSV = useSharedValue(1);
  const depthSV = useSharedValue(depth);
  useEffect(() => {
    depthSV.value = reduceMotion ? withTiming(depth, { duration: 120 }) : withSpring(depth, { damping: 20.7, stiffness: 220 });
  }, [depth, depthSV, reduceMotion]);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = withTiming(1, { duration: 120 });
      return;
    }
    // Stage 1: the badge pops at the bell. Stage 2 (after ~120ms): the pill widens across the header.
    badgeScale.value = withSpring(1, { damping: 18, stiffness: 140, mass: 0.9 });
    progress.value = withDelay(260, withSpring(1, { damping: 26, stiffness: 120, mass: 1 }));
    if (isTop) {
      pulseBell();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }, [badgeScale, progress, reduceMotion, isTop]);

  // Timed out: collapse and shrink back into the bell.
  const leaving = item.leaving === true;
  useEffect(() => {
    if (!leaving) return;
    if (getExpandedId() === item.id) collapseExpanded();
    // Stage 4: text fades first, the pill collapses into the bell, then the badge shrinks away.
    expandSV.value = withTiming(0, { duration: 200 });
    leaveSV.value = withTiming(0, { duration: 120 });
    progress.value = reduceMotion
      ? withTiming(0, { duration: 140 })
      : withDelay(100, withTiming(0, { duration: 300, easing: Easing.bezier(0.4, 0, 0.2, 1) }));
    if (!reduceMotion) badgeScale.value = withDelay(330, withTiming(0, { duration: 110 }));
  }, [leaving, item.id, expandSV, progress, reduceMotion, leaveSV, badgeScale]);

  useEffect(() => {
    if (leaving) return;
    expandSV.value = reduceMotion
      ? withTiming(expanded && hasBody ? 1 : 0, { duration: 120 })
      : withSpring(expanded && hasBody ? 1 : 0, { damping: 19.5, stiffness: 210 });
  }, [expanded, expandSV, hasBody, reduceMotion, leaving]);

  const pan = usePanGesture({
    activeOffsetY: [-6, 6],
    failOffsetX: [-24, 24],
    onUpdate: (e) => {
      'worklet';
      // Allow free drag toward the dismissal edge, gentle rubber band the opposite way.
      const y = e.translationY;
      const towardEdge = y * sign > 0;
      translateY.value = towardEdge ? y : y * 0.25;
    },
    onDeactivate: (e) => {
      'worklet';
      const movedTowardEdge = translateY.value * sign > 34 || e.velocityY * sign > 500;
      if (movedTowardEdge) {
        translateY.value = withTiming(sign * 120, { duration: 160 });
        scheduleOnRN(dismissWithHaptic, item.id);
      } else {
        translateY.value = withSpring(0, AnimationPresets.spring);
      }
    },
  });

  const dragStyle = useAnimatedStyle(() => {
    const d = Math.min(depthSV.value, 2);
    return {
      // Older toasts peek out from behind the newest one.
      [isTop ? 'marginTop' : 'marginBottom']: d > 0 ? -(COMPACT_H - 12) * Math.min(d, 1) : 0,
      opacity: interpolate(d, [0, 1, 2], [1, 0.82, 0.55], Extrapolation.CLAMP),
      transform: [{ translateY: translateY.value }, { scale: 1 - 0.05 * d }],
    };
  });

  const bellOffset = bellCenterX - winW / 2;
  const shellStyle = useAnimatedStyle(() => {
    const extra = (maxW - compactW) * expandSV.value;
    if (isTop) {
      return {
        width: interpolate(progress.value, [0, 1], [BELL_SIZE, compactW]) + extra,
        opacity: interpolate(badgeScale.value, [0, 0.5], [0, 1], Extrapolation.CLAMP),
        borderRadius: interpolate(expandSV.value, [0, 1], [COMPACT_H / 2, 20]),
        transform: [{ translateX: bellOffset * (1 - progress.value) }],
      };
    }
    return {
      width: compactW + extra,
      opacity: interpolate(progress.value, [0, 0.2], [0, 1], Extrapolation.CLAMP),
      borderRadius: interpolate(expandSV.value, [0, 1], [COMPACT_H / 2, 20]),
      transform: [
        { translateY: interpolate(progress.value, [0, 1], [sign * 22, 0]) },
        { scale: interpolate(progress.value, [0, 1], [0.82, 1]) },
      ],
    };
  });

  // Content keeps its full width (clipped by the shell, never reflowed). While the shell is just a
  // bell-sized circle the badge is nudged to its centre; it travels to the left end as the pill widens.
  const contentStyle = useAnimatedStyle(() => ({
    width: compactW + (maxW - compactW) * expandSV.value,
    opacity: isTop ? 1 : interpolate(progress.value, [0.4, 0.85], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateX: isTop ? -3 * (1 - Math.min(1, Math.max(0, progress.value / 0.15))) : 0 }],
  }));

  // Stage 3: title + chevron fade/slide in near the end of the widening; fade out first on exit.
  const textStyle = useAnimatedStyle(() => ({
    opacity: isTop ? interpolate(progress.value, [0.75, 1], [0, 1], Extrapolation.CLAMP) * leaveSV.value : 1,
    transform: [{ translateX: isTop ? interpolate(progress.value, [0.75, 1], [-6, 0], Extrapolation.CLAMP) : 0 }],
  }));

  const bodyStyle = useAnimatedStyle(() => ({
    height: Math.max(0, bodyHSV.value * expandSV.value),
    opacity: interpolate(expandSV.value, [0.35, 1], [0, 1], Extrapolation.CLAMP),
  }));

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));


  if (item.variant === 'custom' && item.render) {
    return (
      <Animated.View
        entering={reduceMotion ? FadeIn.duration(140) : (isTop ? FadeInUp : FadeInDown).duration(220)}
        exiting={reduceMotion ? FadeOut.duration(120) : (isTop ? FadeOutUp : FadeOutDown).duration(180)}
        layout={reduceMotion ? undefined : LinearTransition.springify().damping(20.7).stiffness(220)}
        style={styles.customWrap}>
        {item.render(item.id, () => dismissToast(item.id))}
      </Animated.View>
    );
  }

  const badge = BADGE_CONFIG[item.variant];

  const handlePressAction = (
    btn?: ToastRecord['button'],
  ) => {
    if (!btn) return;
    Haptics.selectionAsync().catch(() => {});
    btn.onPress?.();
    btn.onClick?.();
    if (btn.dismissOnPress !== false) {
      dismissToast(item.id);
    }
  };

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        exiting={isTop ? undefined : reduceMotion ? FadeOut.duration(120) : EXIT_BOTTOM}
        style={[{ width: maxW, alignItems: 'center', zIndex: 10 - depth }, dragStyle]}>
        <Animated.View
          style={[styles.toastShell, { backgroundColor: shellBg, borderColor: shellBorder }, shellStyle]}>
          {/* Status-coloured wash from the left edge, a quiet hint of what kind of toast this is */}
          <LinearGradient
            pointerEvents="none"
            colors={[withAlpha(badge.color, isDark ? 0.2 : 0.13), withAlpha(badge.color, 0)]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 0.65, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
          <Animated.View style={contentStyle}>
            <HapticPressable
              haptic="none"
              scaleTo={0.985}
              borderRadius={COMPACT_H / 2}
              onPress={() => {
                if (hasBody) {
                  Haptics.selectionAsync().catch(() => {});
                  if (expanded) collapseExpanded();
                  else expandToast(item.id);
                } else {
                  dismissToast(item.id);
                }
              }}
              accessibilityRole="alert"
              accessibilityLabel={
                item.description ? `${item.title}. ${item.description}` : item.title
              }
              style={styles.pillRow}>
              <Animated.View
                style={[
                  styles.badgeCircle,
                  {
                    backgroundColor: withAlpha(badge.color, isDark ? 0.26 : 0.16),
                    borderWidth: 1,
                    borderColor: withAlpha(badge.color, 0.38),
                  },
                  Platform.OS === 'ios'
                    ? {
                        shadowColor: badge.color,
                        shadowOpacity: 0.6,
                        shadowRadius: 8,
                        shadowOffset: { width: 0, height: 0 },
                      }
                    : null,
                  badgeStyle,
                ]}>
                {item.variant === 'loading' ? (
                  <ActivityIndicator size="small" color={badge.color} style={{ transform: [{ scale: 0.7 }] }} />
                ) : (
                  <Ionicons name={badge.icon} size={11} color={badge.color} />
                )}
              </Animated.View>

              <AnimatedText
                maxFontSizeMultiplier={1.3}
                style={[styles.titleText, { color: TEXT }, textStyle]}
                numberOfLines={expanded ? 2 : 1}>
                {item.title}
              </AnimatedText>

              {hasBody && (
                <Animated.View style={textStyle}>
                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={14}
                    color={TEXT_DIM}
                  />
                </Animated.View>
              )}
            </HapticPressable>

            {hasBody && (
              <Animated.View style={[styles.bodyClip, bodyStyle]}>
                <View
                  style={styles.bodyWrap}
                  onLayout={(e) => {
                    bodyHSV.value = e.nativeEvent.layout.height;
                  }}>
                  {Boolean(item.description) && (
                    <Text
                      maxFontSizeMultiplier={1.35}
                      style={[styles.descText, { color: TEXT_DIM }]}
                      numberOfLines={4}>
                      {item.description}
                    </Text>
                  )}

                  {(item.button || item.cancelButton) && (
                    <View style={styles.actionsRow}>
                      {item.cancelButton && (
                        <HapticPressable
                          haptic="light"
                          scaleTo={0.96}
                          borderRadius={Radii.pill}
                          onPress={() => handlePressAction(item.cancelButton)}
                          accessibilityRole="button"
                          accessibilityLabel={item.cancelButton.title}
                          style={[
                            styles.actionBtnSecondary,
                            {
                              borderColor: isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)',
                              backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)',
                            },
                          ]}>
                          <Text
                            maxFontSizeMultiplier={1.25}
                            style={[styles.actionBtnSecondaryText, { color: TEXT }]}
                            numberOfLines={1}>
                            {item.cancelButton.title}
                          </Text>
                        </HapticPressable>
                      )}

                      {item.button && (
                        <HapticPressable
                          haptic="light"
                          scaleTo={0.96}
                          borderRadius={Radii.pill}
                          onPress={() => handlePressAction(item.button)}
                          accessibilityRole="button"
                          accessibilityLabel={item.button.title}
                          style={[
                            styles.actionBtnPrimary,
                            {
                              backgroundColor:
                                item.variant === 'success' ||
                                item.variant === 'warning' ||
                                item.variant === 'info'
                                  ? badge.color
                                  : BrandColors.primary,
                            },
                          ]}>
                          <Text
                            maxFontSizeMultiplier={1.25}
                            style={styles.actionBtnPrimaryText}
                            numberOfLines={1}>
                            {item.button.title}
                          </Text>
                        </HapticPressable>
                      )}
                    </View>
                  )}
                </View>
              </Animated.View>
            )}
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
});

/**
 * Expo Go native Sileo-style toast host synchronized with AdStreet's light/dark theme.
 * Mount once near the app root inside SafeAreaProvider.
 */
export const Toaster: React.FC<ToasterProps> = ({
  position = 'top-center',
  options,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width: screenW } = useWindowDimensions();
  const bellX = useBellCenterX();
  // Falls back to roughly where the bell sits until a header has reported it.
  const bellCenterX = bellX ?? screenW - 120;
  const allToasts = useToasts();

  const resolvedFill = options?.fill ?? theme.surface;

  const topToasts = allToasts.filter(
    (t) => (t.position ?? position) === 'top-center',
  );
  const bottomToasts = allToasts.filter(
    (t) => (t.position ?? position) === 'bottom-center',
  );

  const expandedActive = useSyncExternalStore(subscribeExpanded, getExpandedId, getExpandedId);
  const hasExpanded = !!expandedActive && allToasts.some((t) => t.id === expandedActive);

  return (
    <>
      {hasExpanded && (
        // Tapping anywhere outside the toast collapses it and lets its timer continue.
        <Pressable
          accessible={false}
          style={[StyleSheet.absoluteFill, { zIndex: 9990 }]}
          onPress={collapseExpanded}
        />
      )}
      {topToasts.length > 0 && (
        <View
          pointerEvents="box-none"
          style={[styles.stackTop, { top: Math.max(insets.top, 16) + 8 }]}>
          {topToasts.map((item, index) => (
            <ToastPillCard
              key={item.id}
              item={item}
              isTop
              depth={index}
              bellCenterX={bellCenterX}
              defaultFill={resolvedFill}
            />
          ))}
        </View>
      )}

      {bottomToasts.length > 0 && (
        <View
          pointerEvents="box-none"
          style={[
            styles.stackBottom,
            { bottom: Math.max(insets.bottom, 12) + 86 },
          ]}>
          {bottomToasts.map((item, index) => (
            <ToastPillCard
              key={item.id}
              item={item}
              isTop={false}
              depth={index}
              bellCenterX={bellCenterX}
              defaultFill={resolvedFill}
            />
          ))}
        </View>
      )}
    </>
  );
};

export const SileoToaster = Toaster;

const createStyles = (_t: AppTheme) =>
  StyleSheet.create({
    stackTop: {
      position: 'absolute',
      left: 0,
      right: 0,
      alignItems: 'center',
      gap: 8,
      zIndex: 9999,
      ...Platform.select({
        web: { pointerEvents: 'none' } as any,
        default: {},
      }),
    },
    stackBottom: {
      position: 'absolute',
      left: 16,
      right: 16,
      alignItems: 'center',
      flexDirection: 'column-reverse',
      gap: 8,
      zIndex: 9999,
    },
    customWrap: {
      width: '100%',
      maxWidth: 400,
    },
    toastShell: {
      borderWidth: 1,
      overflow: 'hidden',
      ...iosShadow(Shadows.floatingBar),
    },
    pillRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingStart: 12,
      paddingEnd: 14,
      paddingVertical: 4,
      gap: 8,
      minHeight: COMPACT_H,
    },
    badgeCircle: {
      width: 18,
      height: 18,
      borderRadius: 9,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    titleText: {
      flex: 1,
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 14,
      lineHeight: 19,
      textTransform: 'none',
      letterSpacing: 0.15,
    },
    bodyClip: {
      overflow: 'hidden',
    },
    bodyWrap: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      paddingHorizontal: 14,
      paddingBottom: 14,
      paddingTop: 4,
      gap: 10,
    },
    descText: {
      fontSize: 14,
      lineHeight: 19,
      letterSpacing: 0.1,
      paddingStart: 24,
    },
    actionsRow: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      alignItems: 'center',
      gap: 8,
      paddingStart: 24,
    },
    actionBtnPrimary: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: Radii.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionBtnPrimaryText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
    actionBtnSecondary: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: Radii.pill,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionBtnSecondaryText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.medium,
    },
  });
