import { TextStyle } from 'react-native';

/**
 * Registered local Suisse font keys (loaded in `src/app/_layout.tsx` from `assets/fonts/`).
 * Used for editorial headings, screen titles, section headers, and hero display text.
 */
export const SuisseFonts = {
  worksRegular: 'SuisseWorks-Regular',
  worksMedium: 'SuisseWorks-Medium',
  worksBold: 'SuisseWorks-Bold',
  intlLight: 'SuisseIntl-Light',
  intlRegular: 'SuisseIntl-Regular',
  intlMedium: 'SuisseIntl-Medium',
  intlSemibold: 'SuisseIntl-Semibold',
  intlBold: 'SuisseIntl-Bold',
  intlBlack: 'SuisseIntl-Black',
  monoRegular: 'SuisseMono-Regular',
  monoBold: 'SuisseMono-Bold',
} as const;

/**
 * Registered local Switzer_Complete font keys (loaded in `src/app/_layout.tsx` from `assets/fonts/`).
 * Used for body copy, form inputs, buttons, pills, badges, tabs, and metadata.
 */
export const SwitzerFonts = {
  light: 'Switzer-Light',
  regular: 'Switzer-Regular',
  medium: 'Switzer-Medium',
  semibold: 'Switzer-Semibold',
  bold: 'Switzer-Bold',
  black: 'Switzer-Black',
} as const;

/**
 * Ready-to-use typography scale presets calibrated 1:1 to AdStreet Figma screens.
 * Includes `includeFontPadding: false` for cross-platform vertical alignment on Android.
 */
export const TypographyScale = {
  heroTitle: {
    fontFamily: SuisseFonts.worksMedium,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -1.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  screenTitle: {
    fontFamily: SuisseFonts.worksRegular,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -1.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  sectionTitle: {
    fontFamily: SuisseFonts.worksRegular,
    fontSize: 22,
    lineHeight: 30,
    letterSpacing: -1.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  sectionHeading: {
    fontFamily: SuisseFonts.worksMedium,
    fontSize: 18,
    lineHeight: 28,
    letterSpacing: -1,
    includeFontPadding: false,
  } satisfies TextStyle,

  featureTitle: {
    fontFamily: SuisseFonts.worksRegular,
    fontSize: 20,
    lineHeight: 30,
    letterSpacing: -1.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  subtitle: {
    fontFamily: SuisseFonts.worksRegular,
    fontSize: 18,
    lineHeight: 30,
    letterSpacing: -1.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  categoryChip: {
    fontFamily: SuisseFonts.worksRegular,
    fontSize: 16,
    lineHeight: 30,
    letterSpacing: -1.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  cardTitle: {
    fontFamily: SuisseFonts.worksMedium,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: -1,
    includeFontPadding: false,
  } satisfies TextStyle,

  statValue: {
    fontFamily: SwitzerFonts.medium,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -1.5,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  } satisfies TextStyle,

  button: {
    fontFamily: SwitzerFonts.semibold,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: -0.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  buttonSecondary: {
    fontFamily: SwitzerFonts.medium,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: -0.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  buttonSmall: {
    fontFamily: SwitzerFonts.semibold,
    fontSize: 14,
    lineHeight: 16.5,
    letterSpacing: -0.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  input: {
    fontFamily: SwitzerFonts.regular,
    fontSize: 16,
    lineHeight: 18,
    letterSpacing: -0.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  body: {
    fontFamily: SwitzerFonts.regular,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: -0.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  bodyMedium: {
    fontFamily: SwitzerFonts.medium,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: -0.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  bodySmall: {
    fontFamily: SwitzerFonts.semibold,
    fontSize: 13,
    lineHeight: 16.5,
    letterSpacing: -0.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  caption: {
    fontFamily: SwitzerFonts.regular,
    fontSize: 12,
    lineHeight: 16.5,
    letterSpacing: -0.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  pill: {
    fontFamily: SwitzerFonts.medium,
    fontSize: 12,
    lineHeight: 16.5,
    letterSpacing: -0.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  pillBold: {
    fontFamily: SwitzerFonts.semibold,
    fontSize: 12,
    lineHeight: 16.5,
    letterSpacing: -0.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  eyebrow: {
    fontFamily: SwitzerFonts.medium,
    fontSize: 11,
    lineHeight: 16.5,
    letterSpacing: -0.5,
    includeFontPadding: false,
  } satisfies TextStyle,

  micro: {
    fontFamily: SwitzerFonts.regular,
    fontSize: 10,
    lineHeight: 16.5,
    letterSpacing: -0.5,
    includeFontPadding: false,
  } satisfies TextStyle,
} as const;

/**
 * Vertical and horizontal spacing scale extracted from Figma `gap-[...]` tokens.
 */
export const FigmaSpacing = {
  tight: 5,
  xs: 8,
  sm: 10,
  md: 12,
  lg: 15,
  xl: 20,
  xxl: 24,
} as const;
