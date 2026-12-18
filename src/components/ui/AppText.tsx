import React from 'react';
import Animated from 'react-native-reanimated';
import {
  Platform,
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  type TextInputProps,
  type TextProps,
} from 'react-native';
import { useEffectiveFontScale } from '@/store/fontScale';

import { AppFont } from '@/constants/fonts';

const WEIGHT_TO_SWITZER: Record<string, string> = {
  '100': AppFont.light,
  '200': AppFont.light,
  '300': AppFont.light,
  '400': AppFont.regular,
  normal: AppFont.regular,
  '500': AppFont.medium,
  '600': AppFont.semibold,
  '700': AppFont.bold,
  bold: AppFont.bold,
  '800': AppFont.black,
  '900': AppFont.black,
};

/**
 * Type scale at the default 100% text size. Sizes written in styles are snapped to it:
 *  - 14 and below (badges, captions, meta, footers) -> 13px
 *  - 15-17 (descriptions / body) -> 15px
 *  - 18 and above (titles) keep their hierarchy but are trimmed slightly (min 18px).
 * The user's Text size (100-120%) multiplies on top of this.
 */
export function normalizeFontSize(size: number): number {
  if (size <= 14) return 13;
  if (size <= 17) return 15;
  return Math.max(18, Math.round(size * 0.85));
}

const InsideTextContext = React.createContext(false);

/**
 * App-wide Text / TextInput: identical to the React Native ones, but enforces Switzer/Suisse
 * (no system default fonts) and multiplies font size (and line height) by the user's "Text size"
 * scale on iOS, Android, and web.
 */
function scaleStyle(
  style: TextProps['style'],
  scale: number,
  defaultSize: number,
  insideText = false,
) {
  const flat = (StyleSheet.flatten(style) ?? {}) as {
    fontSize?: number;
    lineHeight?: number;
    fontFamily?: string;
    fontWeight?: string | number;
  };
  const overrides: {
    fontSize?: number;
    lineHeight?: number;
    fontFamily?: string;
    fontWeight?: 'normal';
  } = {};
  if (!flat.fontFamily) {
    // Nested <Text> without an explicit fontFamily/fontWeight must inherit its parent's fontFamily
    // (e.g. SuisseWorks serif in TwoToneTitle / accented headings) instead of resetting to Switzer.
    if (!insideText) {
      const weightKey = flat.fontWeight != null ? String(flat.fontWeight) : '400';
      overrides.fontFamily = WEIGHT_TO_SWITZER[weightKey] ?? AppFont.regular;
    } else if (flat.fontWeight != null) {
      const weightKey = String(flat.fontWeight);
      overrides.fontFamily = WEIGHT_TO_SWITZER[weightKey] ?? AppFont.regular;
    }
  }
  // Android falls back to system Roboto if fontWeight != 'normal' is paired with a single-weight .otf fontFamily.
  if (
    Platform.OS === 'android' &&
    (flat.fontFamily || overrides.fontFamily) &&
    flat.fontWeight &&
    flat.fontWeight !== '400' &&
    flat.fontWeight !== 'normal'
  ) {
    overrides.fontWeight = 'normal';
  }
  if (typeof flat.fontSize === 'number') {
    const next = normalizeFontSize(flat.fontSize);
    overrides.fontSize = next * scale;
    // Keep the designed line-height ratio for the new size.
    if (typeof flat.lineHeight === 'number') {
      overrides.lineHeight = (flat.lineHeight * next * scale) / flat.fontSize;
    }
  } else {
    if (!insideText) overrides.fontSize = normalizeFontSize(defaultSize) * scale;
    if (typeof flat.lineHeight === 'number') overrides.lineHeight = flat.lineHeight * scale;
  }
  return Object.keys(overrides).length > 0 ? [style, overrides] : style;
}

export const Text = React.forwardRef<React.ComponentRef<typeof RNText>, TextProps>((props, ref) => {
  const scale = useEffectiveFontScale();
  const insideText = React.useContext(InsideTextContext);
  return (
    <InsideTextContext.Provider value={true}>
      <RNText
        {...props}
        allowFontScaling={false}
        maxFontSizeMultiplier={1}
        style={scaleStyle(props.style, scale, 14, insideText)}
        ref={ref}
      />
    </InsideTextContext.Provider>
  );
});
Text.displayName = 'Text';
export type Text = React.ComponentRef<typeof RNText>;

export const TextInput = React.forwardRef<React.ComponentRef<typeof RNTextInput>, TextInputProps>(
  (props, ref) => {
    const scale = useEffectiveFontScale();
    return (
      <RNTextInput
        {...props}
        allowFontScaling={false}
        maxFontSizeMultiplier={1}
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
