import React, { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
} from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimationPresets, Shadows } from '@/constants/theme';
import { useAppTheme } from '@/theme/useAppTheme';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

/**
 * Modal bottom sheet. One shared value (`y`) drives the sheet, the backdrop fade
 * and drag-to-dismiss, so opening, closing and dragging are a single continuous
 * UI-thread motion (the sheet never jumps when released). The Modal stays mounted
 * until the slide-out finishes.
 */
export const BottomSheet: React.FC<BottomSheetProps> = ({
  visible,
  onClose,
  children,
}) => {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const [modalOpen, setModalOpen] = useState(visible);
  const y = useSharedValue(winH);
  const kbOffset = useSharedValue(0);
  const rootRef = useRef<React.ComponentRef<typeof View>>(null);
  const restRootHRef = useRef(winH);
  const rootHRef = useRef(winH);
  const kbScreenYRef = useRef(0);
  const kbHeightRef = useRef(0);
  const baseBottomPad = insets.bottom + 16;

  const applyLift = (lift: number, durationMs = 200) => {
    kbOffset.value = reduceMotion
      ? lift
      : withTiming(lift, { duration: durationMs, easing: Easing.out(Easing.cubic) });
  };

  const syncKeyboardLift = (kbHeight: number, kbScreenY: number, durationMs = 200) => {
    kbHeightRef.current = kbHeight;
    kbScreenYRef.current = kbScreenY;
    if (kbHeight <= 0) {
      applyLift(0, durationMs);
      return;
    }

    if (kbScreenY > 0 && rootRef.current) {
      rootRef.current.measureInWindow((_x: number, ry: number, _w: number, rh: number) => {
        if (rh > 0) {
          const coveredPx = Math.max(0, ry + rh - kbScreenY);
          const lift = Math.max(0, coveredPx + 10 - baseBottomPad);
          applyLift(lift, durationMs);
          return;
        }
        const osShrunk = Math.max(0, restRootHRef.current - rootHRef.current);
        const lift = Math.max(0, kbHeight - osShrunk - insets.bottom);
        applyLift(lift, durationMs);
      });
      return;
    }

    const osShrunk = Math.max(0, restRootHRef.current - rootHRef.current);
    const lift = Math.max(0, kbHeight - osShrunk - insets.bottom);
    applyLift(lift, durationMs);
  };

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      const duration = Platform.OS === 'ios' && e.duration ? e.duration : 220;
      syncKeyboardLift(e.endCoordinates.height, e.endCoordinates.screenY ?? 0, duration);
    });

    const hideSub = Keyboard.addListener(hideEvent, (e) => {
      const duration = Platform.OS === 'ios' && e.duration ? e.duration : 180;
      syncKeyboardLift(0, 0, duration);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [kbOffset, reduceMotion, baseBottomPad, insets.bottom]);

  useEffect(() => {
    if (visible) {
      setModalOpen(true);
      y.value = reduceMotion
        ? withTiming(0, { duration: 160 })
        : withSpring(0, AnimationPresets.gentleSpring);
    } else {
      kbHeightRef.current = 0;
      kbScreenYRef.current = 0;
      kbOffset.value = 0;
      Keyboard.dismiss();
      y.value = withTiming(
        winH,
        { duration: 220, easing: Easing.bezier(0.4, 0, 1, 1) },
        (finished) => {
          if (finished) scheduleOnRN(setModalOpen, false);
        }
      );
    }
  }, [visible, reduceMotion, winH, y, kbOffset]);

  const pan = usePanGesture({
    activeOffsetY: 10,
    failOffsetX: [-24, 24],
    onUpdate: (e) => {
      'worklet';
      y.value = Math.max(0, y.value + e.changeY);
    },
    onDeactivate: (e) => {
      'worklet';
      if (y.value > 90 || e.velocityY > 700) {
        scheduleOnRN(onClose);
      } else {
        y.value = withSpring(0, AnimationPresets.spring);
      }
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
    paddingBottom: baseBottomPad + kbOffset.value,
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(y.value, [0, winH * 0.45], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <Modal
      visible={modalOpen}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.fill}>
        <View
          ref={rootRef}
          style={styles.root}
          onLayout={(e) => {
            const nextH = e.nativeEvent.layout.height;
            rootHRef.current = nextH;
            if (kbHeightRef.current <= 0) {
              restRootHRef.current = nextH;
            } else {
              syncKeyboardLift(kbHeightRef.current, kbScreenYRef.current, 120);
            }
          }}>
          <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => {
                Keyboard.dismiss();
                onClose();
              }}
              accessibilityRole="button"
              accessibilityLabel="Close"
            />
          </Animated.View>

          <GestureDetector gesture={pan}>
            <Animated.View
              style={[
                styles.sheet,
                {
                  backgroundColor: theme.surface,
                  maxHeight: winH - Math.max(insets.top, 20),
                },
                sheetStyle,
              ]}>
              <View style={styles.handle} />
              {children}
            </Animated.View>
          </GestureDetector>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    backgroundColor: 'rgba(15, 10, 12, 0.5)',
  },
  sheet: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
    ...Shadows.modal,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(0, 0, 0, 0.14)',
    marginBottom: 16,
  },
});
