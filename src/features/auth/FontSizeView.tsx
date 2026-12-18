import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import { GradientButton } from '@/components/ui/GradientButton';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { BrandColors, Radii, Shadows } from '@/constants/theme';
import {
  FONT_SCALE_MAX,
  FONT_SCALE_OFFSET,
  FONT_SCALE_MIN,
  FONT_SCALE_STEP,
  setFontScale,
  useFontScale,
} from '@/store/fontScale';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { HapticPressable } from '@/components/ui/HapticPressable';

const THUMB = 28;
const STEPS = Math.round((FONT_SCALE_MAX - FONT_SCALE_MIN) / FONT_SCALE_STEP);

const labelFor = (v: number) =>
  v < 1.03 ? 'Default' : v < 1.17 ? 'Large' : 'Largest';

const stepOf = (v: number) => Math.round((v - FONT_SCALE_MIN) / FONT_SCALE_STEP);
const valueOf = (step: number) => Number((FONT_SCALE_MIN + step * FONT_SCALE_STEP).toFixed(2));

interface FontSizeViewProps {
  onContinue: () => void;
}

/** Shown right after log in: pick the text size for the whole app, with a live preview. */
export const FontSizeView: React.FC<FontSizeViewProps> = ({ onContinue }) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;
  const applied = useFontScale();
  const [value, setValue] = useState(applied);
  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const [trackW, setTrackW] = useState(0);
  const trackWRef = useRef(0);
  useEffect(() => {
    trackWRef.current = trackW;
  }, [trackW]);
  const startX = useRef(0);

  const usable = Math.max(1, trackW - THUMB);
  const step = stepOf(value);
  const thumbX = (step / STEPS) * usable;

  const setFromX = (x: number) => {
    const w = Math.max(1, trackWRef.current - THUMB);
    const ratio = Math.min(1, Math.max(0, (x - THUMB / 2) / w));
    const next = valueOf(Math.round(ratio * STEPS));
    if (next !== valueRef.current) {
      Haptics.selectionAsync().catch(() => {});
      setValue(next);
    }
  };

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          startX.current = e.nativeEvent.locationX;
          setFromX(startX.current);
        },
        onPanResponderMove: (_e, g) => setFromX(startX.current + g.dx),
      }),
    // setFromX only reads refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // The preview is drawn at `value` while every Text is already multiplied by the applied scale,
  // so divide it out: final size = base * value.
  const k = (value + FONT_SCALE_OFFSET) / (applied + FONT_SCALE_OFFSET);
  const px = (n: number) => n * k;

  const stepBy = (d: number) => {
    const next = valueOf(Math.min(STEPS, Math.max(0, step + d)));
    if (next !== value) {
      Haptics.selectionAsync().catch(() => {});
      setValue(next);
    }
  };

  const confirm = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setFontScale(value);
    onContinue();
  };

  // keep the slider in sync if the stored size finishes loading late
  useEffect(() => {
    setValue(applied);
  }, [applied]);

  const enter = (i: number) => (reduceMotion ? undefined : FadeInDown.duration(380).delay(i * 80));

  return (
    <View style={styles.root}>
      <ScreenStatusBar style={theme.statusBar} />
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scrollContent, { paddingTop: Math.max(insets.top, 16) + 38 }]}>

      <Animated.View entering={enter(0)} style={styles.head}>
        <View style={styles.badge}>
          <Ionicons name="eye-outline" size={22} color={BrandColors.primary} />
        </View>
        <Text style={styles.title}>Adjust your text size</Text>
        <Text style={styles.subtitle}>
          Pick what is comfortable to read. This applies to the whole app and you can change it later.
        </Text>
      </Animated.View>

      {/* Live preview */}
      <Animated.View entering={enter(1)}>
        <Text style={styles.previewTag}>Preview</Text>
        <View style={styles.previewCard}>
          <Text style={[styles.previewHeading, { fontSize: px(21), lineHeight: px(28) }]}>
            Brand Designer needed
          </Text>
          <Text style={[styles.previewMeta, { fontSize: px(12.5), lineHeight: px(17) }]}>
            Karachi · Posted 2 days ago · PKR 80k
          </Text>
          <Text style={[styles.previewBody, { fontSize: px(14.5), lineHeight: px(21) }]}>
            Join a fast-moving agency crafting campaigns for Pakistan's best-known brands. Send your
            proposal before the deadline.
          </Text>
          <View style={styles.previewChip}>
            <Text style={[styles.previewChipText, { fontSize: px(13), lineHeight: px(17) }]}>
              Send proposal
            </Text>
          </View>
        </View>
      </Animated.View>

      {/* Slider */}
      <Animated.View entering={enter(2)} style={styles.sliderBlock}>
        <View style={styles.sliderHeader}>
          <Text style={styles.sliderLabel}>{labelFor(value)}</Text>
          <Text style={styles.sliderValue}>{Math.round(value * 100)}%</Text>
        </View>

        <View style={styles.sliderRow}>
          <HapticPressable
            onPress={() => stepBy(-1)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Smaller text">
            <Text style={styles.aSmall}>A</Text>
          </HapticPressable>

          <View
            style={styles.touchArea}
            onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}
            accessibilityRole="adjustable"
            accessibilityLabel="Text size"
            accessibilityValue={{ text: `${labelFor(value)}, ${Math.round(value * 100)} percent` }}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={(e) => stepBy(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
            {...pan.panHandlers}>
            <View pointerEvents="none" style={styles.track}>
              <View style={[styles.trackFill, { width: thumbX + THUMB / 2 }]} />
            </View>
            <View pointerEvents="none" style={[styles.ticks, { left: THUMB / 2, right: THUMB / 2 }]}>
              {Array.from({ length: STEPS + 1 }, (_, i) => (
                <View key={i} style={[styles.tick, i === 0 && styles.tickDefault]} />
              ))}
            </View>
            <View pointerEvents="none" style={[styles.thumb, { left: thumbX }]} />
          </View>

          <HapticPressable
            onPress={() => stepBy(1)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Larger text">
            <Text style={styles.aLarge}>A</Text>
          </HapticPressable>
        </View>
      </Animated.View>

      <Animated.View
        entering={enter(3)}
        style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
        <GradientButton title="Continue" showArrow onPress={confirm} style={styles.cta} />
        <HapticPressable
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setValue(1);
          }}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Reset to default size">
          <Text style={styles.reset}>Reset to default</Text>
        </HapticPressable>
      </Animated.View>

      </ScrollView>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.canvas,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 24,
      paddingBottom: 24,
    },
    head: {
      alignItems: 'center',
    },
    badge: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: t.primaryTint,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
    },
    title: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 25,
      lineHeight: 32,
      letterSpacing: -0.4,
      color: t.text,
      textAlign: 'center',
      includeFontPadding: false,
    },
    subtitle: {
      marginTop: 8,
      fontFamily: SwitzerFonts.regular,
      fontSize: 14,
      lineHeight: 19,
      color: t.textSecondary,
      textAlign: 'center',
      paddingHorizontal: 8,
      includeFontPadding: false,
    },
    previewCard: {
      marginTop: 0,
      padding: 18,
      borderRadius: Radii.lg,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      ...Shadows.card,
    },
    previewTag: {
      fontFamily: SuisseFonts.worksBold,
      fontSize: 18,
      lineHeight: 24,
      letterSpacing: -0.4,
      color: t.text,
      marginTop: 24,
      marginBottom: 10,
      includeFontPadding: false,
    },
    previewHeading: {
      fontFamily: SuisseFonts.worksMedium,
      color: t.text,
      includeFontPadding: false,
    },
    previewMeta: {
      marginTop: 4,
      fontFamily: SwitzerFonts.regular,
      color: t.textMuted,
      includeFontPadding: false,
    },
    previewBody: {
      marginTop: 12,
      fontFamily: SwitzerFonts.regular,
      color: t.textSecondary,
      includeFontPadding: false,
    },
    previewChip: {
      alignSelf: 'flex-start',
      marginTop: 14,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 14,
      backgroundColor: BrandColors.primary,
    },
    previewChipText: {
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
      includeFontPadding: false,
    },
    sliderBlock: {
      marginTop: 26,
    },
    sliderHeader: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    sliderLabel: {
      fontFamily: SwitzerFonts.bold,
      fontSize: 15,
      color: t.text,
      includeFontPadding: false,
    },
    sliderValue: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 13,
      color: t.textMuted,
      fontVariant: ['tabular-nums'],
      includeFontPadding: false,
    },
    sliderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    aSmall: {
      fontFamily: SwitzerFonts.bold,
      fontSize: 13,
      color: t.textSecondary,
      includeFontPadding: false,
    },
    aLarge: {
      fontFamily: SwitzerFonts.bold,
      fontSize: 24,
      color: t.textSecondary,
      includeFontPadding: false,
    },
    touchArea: {
      flex: 1,
      height: 44,
      justifyContent: 'center',
    },
    track: {
      position: 'absolute',
      left: THUMB / 2,
      right: THUMB / 2,
      height: 6,
      borderRadius: 3,
      backgroundColor: t.border,
      overflow: 'visible',
    },
    trackFill: {
      position: 'absolute',
      left: -THUMB / 2,
      height: 6,
      borderRadius: 3,
      backgroundColor: BrandColors.primary,
    },
    ticks: {
      position: 'absolute',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      top: 31,
      height: 12,
    },
    tick: {
      width: 2,
      height: 8,
      borderRadius: 1,
      backgroundColor: t.textMuted,
      opacity: 0.35,
    },
    tickDefault: {
      height: 12,
      opacity: 0.7,
    },
    thumb: {
      position: 'absolute',
      width: THUMB,
      height: THUMB,
      borderRadius: THUMB / 2,
      backgroundColor: '#FFFFFF',
      borderWidth: 2,
      borderColor: BrandColors.primary,
      ...Shadows.card,
    },
    footer: {
      marginTop: 28,
      alignItems: 'center',
      gap: 14,
    },
    cta: {
      width: '100%',
    },
    reset: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 14,
      color: BrandColors.primary,
      includeFontPadding: false,
    },
  });
