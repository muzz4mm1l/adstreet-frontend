import React from 'react';
import { StyleSheet, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

/**
 * Scroll-linked page dots for horizontal card strips. The dots follow the finger on the UI thread
 * and are mapped to the strip's real scroll range, so the last dot is full when scrolled to the end
 * (strips that show several cards never reach "last card at the left edge").
 *
 *   const pager = usePagerScroll();
 *   <Animated.ScrollView horizontal {...pager.scrollProps}>...</Animated.ScrollView>
 *   {items.map((_, i) => <PagerDot key={i} index={i} count={items.length} pager={pager}
 *       baseStyle={styles.dot} activeStyle={styles.dotActive} />)}
 */
export function usePagerScroll() {
  const scroll = useSharedValue(0);
  const viewW = useSharedValue(0);
  const contentW = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scroll.value = e.contentOffset.x;
  });
  return {
    scroll,
    viewW,
    contentW,
    scrollProps: {
      scrollEventThrottle: 16,
      onScroll,
      onLayout: (e: LayoutChangeEvent) => {
        viewW.value = e.nativeEvent.layout.width;
      },
      onContentSizeChange: (w: number) => {
        contentW.value = w;
      },
    },
  };
}

export type PagerScroll = ReturnType<typeof usePagerScroll>;

export const PagerDot: React.FC<{
  index: number;
  count: number;
  pager: { scroll: SharedValue<number>; viewW: SharedValue<number>; contentW: SharedValue<number> };
  baseStyle: StyleProp<ViewStyle>;
  activeStyle: StyleProp<ViewStyle>;
}> = ({ index, count, pager, baseStyle, activeStyle }) => {
  const base = StyleSheet.flatten(baseStyle) as { width: number; backgroundColor: string; opacity?: number };
  const active = StyleSheet.flatten(activeStyle) as { width?: number; backgroundColor?: string; opacity?: number };
  const baseO = base.opacity ?? 1;
  const activeO = active.opacity ?? baseO;
  const activeW = active.width ?? base.width;
  const activeC = active.backgroundColor ?? base.backgroundColor;
  const style = useAnimatedStyle(() => {
    const max = Math.max(1, pager.contentW.value - pager.viewW.value);
    const progress = Math.min(1, Math.max(0, pager.scroll.value / max)) * (count - 1);
    const near = [index - 1, index, index + 1];
    return {
      width: interpolate(progress, near, [base.width, activeW, base.width], Extrapolation.CLAMP),
      opacity: interpolate(progress, near, [baseO, activeO, baseO], Extrapolation.CLAMP),
      backgroundColor: interpolateColor(progress, near, [base.backgroundColor, activeC, base.backgroundColor]),
    };
  });
  return <Animated.View style={[baseStyle, style]} />;
};
