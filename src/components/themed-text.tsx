import { Platform, StyleSheet, type TextProps } from 'react-native';
import { Text } from '@/components/ui/AppText';

import { ThemeColor } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  small: {
    fontFamily: SwitzerFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    includeFontPadding: false,
  },
  smallBold: {
    fontFamily: SwitzerFonts.bold,
    fontSize: 14,
    lineHeight: 20,
    includeFontPadding: false,
  },
  default: {
    fontFamily: SwitzerFonts.medium,
    fontSize: 16,
    lineHeight: 24,
    includeFontPadding: false,
  },
  title: {
    fontFamily: SwitzerFonts.semibold,
    fontSize: 48,
    lineHeight: 52,
    includeFontPadding: false,
  },
  subtitle: {
    fontFamily: SwitzerFonts.semibold,
    fontSize: 32,
    lineHeight: 44,
    includeFontPadding: false,
  },
  link: {
    fontFamily: SwitzerFonts.regular,
    lineHeight: 30,
    fontSize: 14,
    includeFontPadding: false,
  },
  linkPrimary: {
    fontFamily: SwitzerFonts.regular,
    lineHeight: 30,
    fontSize: 14,
    color: '#3c87f7',
    includeFontPadding: false,
  },
  code: {
    fontFamily: Platform.select({ android: SuisseFonts.monoBold }) ?? SuisseFonts.monoRegular,
    fontSize: 12,
    includeFontPadding: false,
  },
});
