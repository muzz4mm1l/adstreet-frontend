import React from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { AnimatedText } from '@/components/ui/AppText';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { SwitzerFonts } from '@/constants/typography';

interface ProgressBarProps {
  totalSteps: number;
  currentStep: number;
  onSkip?: () => void;
  showSkip?: boolean;
  /** Pager progress in pages (scrollX / pageWidth). Drives the per-slide colour cross-fade. */
  pageProgress?: SharedValue<number>;
}

// One entry per onboarding slide: red slide, white slide, white→pink slide.
const STOPS = [0, 1, 2];
const ACTIVE = ['#FFFFFF', '#EC2029', '#EC2029'];
const COMPLETED = ['rgba(255,255,255,0.8)', 'rgba(236,32,41,0.6)', 'rgba(236,32,41,0.6)'];
const INACTIVE = ['rgba(255,255,255,0.28)', 'rgba(236,32,41,0.18)', 'rgba(236,32,41,0.18)'];
const SKIP_BG = ['rgba(255,255,255,0.15)', 'rgba(0,0,0,0.06)', 'rgba(0,0,0,0.06)'];
const SKIP_BORDER = ['rgba(255,255,255,0.25)', 'rgba(0,0,0,0.08)', 'rgba(0,0,0,0.08)'];
const SKIP_TEXT = ['#FFFFFF', '#333333', '#333333'];

const Segment: React.FC<{
  palette: string[];
  progress: SharedValue<number>;
}> = ({ palette, progress }) => {
  const style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, STOPS, palette),
  }));
  return <Animated.View style={[styles.segment, style]} />;
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  totalSteps = 3,
  currentStep = 0,
  onSkip,
  showSkip = true,
  pageProgress,
}) => {
  const fallback = useSharedValue(0);
  const progress = pageProgress ?? fallback;

  const skipStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, STOPS, SKIP_BG),
    borderColor: interpolateColor(progress.value, STOPS, SKIP_BORDER),
  }));
  const skipTextStyle = useAnimatedStyle(() => ({
    color: interpolateColor(progress.value, STOPS, SKIP_TEXT),
  }));

  return (
    <View style={styles.container}>
      {/* Segmented Indicators */}
      <View style={styles.segmentsRow}>
        {Array.from({ length: totalSteps }).map((_, idx) => (
          <Segment
            key={idx}
            progress={progress}
            palette={idx === currentStep ? ACTIVE : idx < currentStep ? COMPLETED : INACTIVE}
          />
        ))}
      </View>

      {/* Skip Pill Button */}
      {showSkip && (
        <HapticPressable
          haptic="selection"
          onPress={onSkip}
          borderRadius={16}
          hitSlop={10}>
          <Animated.View style={[styles.skipButton, skipStyle]}>
            <AnimatedText style={[styles.skipText, skipTextStyle]}>Skip</AnimatedText>
          </Animated.View>
        </HapticPressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 8,
    width: '100%',
  },
  segmentsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 16,
  },
  segment: {
    height: 3.5,
    flex: 1,
    borderRadius: 2,
  },
  skipButton: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
  },
  skipText: {
    fontSize: 12,
    fontFamily: SwitzerFonts.medium,
    letterSpacing: 0.2,
  },
});
