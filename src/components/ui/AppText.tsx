import React from 'react';
import Animated from 'react-native-reanimated';
import {
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  type TextInputProps,
  type TextProps,
} from 'react-native';
import { useFontScale } from '@/store/fontScale';

/**
 * App-wide Text / TextInput: identical to the React Native ones, but the font size (and line
 * height) is multiplied by the size picked on the "Text size" screen. Every screen imports these
 * instead of the react-native versions, so the setting applies everywhere on iOS, Android and web.
 * Phone-level font scaling stays off on purpose (fixed designed sizes x the user's scale).
 */
function scaleStyle(style: TextProps['style'], scale: number, defaultSize: number) {
  if (scale === 1) return style;
  const flat = (StyleSheet.flatten(style) ?? {}) as { fontSize?: number; lineHeight?: number };
  const out: { fontSize: number; lineHeight?: number } = {
    fontSize: (typeof flat.fontSize === 'number' ? flat.fontSize : defaultSize) * scale,
  };
  if (typeof flat.lineHeight === 'number') out.lineHeight = flat.lineHeight * scale;
  return [style, out];
}

export const Text = React.forwardRef<React.ComponentRef<typeof RNText>, TextProps>((props, ref) => {
  const scale = useFontScale();
  return (
    <RNText
      allowFontScaling={false}
      maxFontSizeMultiplier={1}
      {...props}
      style={scaleStyle(props.style, scale, 14)}
      ref={ref}
    />
  );
});
Text.displayName = 'Text';
export type Text = React.ComponentRef<typeof RNText>;

export const TextInput = React.forwardRef<React.ComponentRef<typeof RNTextInput>, TextInputProps>(
  (props, ref) => {
    const scale = useFontScale();
    return (
      <RNTextInput
        allowFontScaling={false}
        maxFontSizeMultiplier={1}
        {...props}
        style={scaleStyle(props.style, scale, 14)}
        ref={ref}
      />
    );
  },
);
TextInput.displayName = 'TextInput';
export type TextInput = React.ComponentRef<typeof RNTextInput>;

/** Reanimated-aware Text (entering/exiting/animated styles) that also follows the text size. */
export const AnimatedText = Animated.createAnimatedComponent(Text);
