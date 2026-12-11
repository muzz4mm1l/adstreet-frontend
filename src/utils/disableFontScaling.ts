// Use require() for the real module object (`import * as X` gives a copy through Babel's interop).
// The user's text size is applied in components/ui/AppText.tsx, not here (no double scaling).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const ReactNative: typeof import('react-native') = require('react-native');
import React from 'react';
import type { TextInputProps, TextProps } from 'react-native';

// Capture the genuine original Text and TextInput primitives
const OriginalText = ReactNative.Text;
const OriginalTextInput = ReactNative.TextInput;

/**
 * Patched Text Component
 * Strictly enforces allowFontScaling: false and maxFontSizeMultiplier: 1
 * to ignore phone system font size settings while preserving the app's exact designed font size.
 */
export const FixedText = React.forwardRef<any, TextProps>((props, ref) => {
  return React.createElement(OriginalText, {
    allowFontScaling: false,
    maxFontSizeMultiplier: 1,
    ...props,
    ref,
  });
});

/**
 * Patched TextInput Component
 * Strictly enforces allowFontScaling: false and maxFontSizeMultiplier: 1
 * to ignore phone system font size settings while preserving the app's exact designed font size.
 */
export const FixedTextInput = React.forwardRef<any, TextInputProps>((props, ref) => {
  return React.createElement(OriginalTextInput, {
    allowFontScaling: false,
    maxFontSizeMultiplier: 1,
    ...props,
    ref,
  });
});

// Set defaultProps for components/engines that inspect them
try {
  const origTextAny = OriginalText as any;
  if (origTextAny.defaultProps == null) {
    origTextAny.defaultProps = {};
  }
  origTextAny.defaultProps.allowFontScaling = false;
  origTextAny.defaultProps.maxFontSizeMultiplier = 1;

  const origInputAny = OriginalTextInput as any;
  if (origInputAny.defaultProps == null) {
    origInputAny.defaultProps = {};
  }
  origInputAny.defaultProps.allowFontScaling = false;
  origInputAny.defaultProps.maxFontSizeMultiplier = 1;
} catch {}

// Override the react-native exports via property descriptor
try {
  Object.defineProperty(ReactNative, 'Text', {
    get() {
      return FixedText;
    },
    configurable: true,
    enumerable: true,
  });

  Object.defineProperty(ReactNative, 'TextInput', {
    get() {
      return FixedTextInput;
    },
    configurable: true,
    enumerable: true,
  });
} catch {}
