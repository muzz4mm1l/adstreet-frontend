import { AUTH_TITLE_GAP, AUTH_TITLE_HEIGHT } from './authLayout';
import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { Text } from '@/components/ui/AppText';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { GradientButton } from '@/components/ui/GradientButton';
import { CodeSlots, CodeSlotsStatus } from '@/components/ui/CodeSlots';
import { BrandColors, Radii, Shadows } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';

interface SignUp03ViewProps {
  email: string;
  code: string[];
  onChangeCode: (code: string[]) => void;
  onVerify: () => void;
  onChangeEmail: () => void;
  onResend?: () => void;
  autoFocus?: boolean;
}

export const SignUp03View: React.FC<SignUp03ViewProps> = ({
  email,
  code,
  onChangeCode,
  onVerify,
  onChangeEmail,
  onResend,
  autoFocus = true,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const { width: windowWidth } = useWindowDimensions();
  const [secondsRemaining, setSecondsRemaining] = useState(45);
  const [status, setStatus] = useState<CodeSlotsStatus>('idle');

  // Fully responsive slot size and spacing calibrated for all screen densities and zoom levels
  const horizontalPadding = windowWidth < 360 ? 16 : 24;
  const availableWidth = windowWidth - horizontalPadding * 2;
  const responsiveGap = windowWidth < 360 ? 5 : windowWidth < 390 ? 6 : 7;
  const hyphenAllowance = 14 + responsiveGap;
  const totalWidthForSlots = availableWidth - (5 * responsiveGap + hyphenAllowance);
  const responsiveSlotSize = Math.min(46, Math.max(38, Math.floor(totalWidthForSlots / 6)));

  // Resend code countdown timer
  useEffect(() => {
    if (secondsRemaining <= 0) return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsRemaining]);

  const handleCodeChange = (newCodeStr: string) => {
    setStatus('idle');
    const newCodeArr = Array.from({ length: 6 }, (_, i) => newCodeStr[i] ?? '');
    onChangeCode(newCodeArr);
  };

  const handleVerify = () => {
    // Dummy OTP mode: accept any value without requiring authentication or 6-digit validation
    setStatus('success');
    // Allow the delightful success wash & checkmark animation to land before advancing
    setTimeout(() => {
      onVerify();
    }, 400);
  };

  const handleResendPress = () => {
    if (secondsRemaining === 0) {
      setSecondsRemaining(45);
      setStatus('idle');
      onChangeCode(['', '', '', '', '', '']);
      onResend?.();
    }
  };

  const formattedTimer = `00:${secondsRemaining < 10 ? `0${secondsRemaining}` : secondsRemaining}`;
  const isCodeComplete = code.filter(Boolean).length === 6;

  return (
    <View style={[styles.container, { paddingHorizontal: horizontalPadding }]}>
      {/* Title Section */}
      <View style={styles.titleSection}>
        <Text style={styles.heading}>6-digit code</Text>
        <Text style={styles.subtitle}>
          Enter the code we sent to the email{' '}
          <Text style={styles.emailHighlight}>{email || 'abc@gmail.com'}</Text>
        </Text>
      </View>

      {/* React Bits CodeSlots Animated Component */}
      <View style={styles.codeSlotsWrapper}>
        <CodeSlots
          length={6}
          splitIndex={3}
          value={code.join('')}
          status={status}
          onChange={handleCodeChange}
          onComplete={handleVerify}
          autoFocus={autoFocus}
          accentColor={BrandColors.primary}
          inkColor={BrandColors.primary}
          slotColor={theme.surface}
          digitColor={theme.text}
          dangerColor={BrandColors.primary}
          slotSize={responsiveSlotSize}
          gap={responsiveGap}
          radius={Radii.md}
          bounce={0.2}
          settle={0.3}
          rise={8}
          cascade={20}
        />
      </View>

      {/* Resend Code Timer */}
      <View style={styles.resendSection}>
        {secondsRemaining > 0 ? (
          <Text style={styles.timerText}>
            Resend Code <Text style={styles.timerHighlight}>{formattedTimer}</Text>
          </Text>
        ) : (
          <TouchableOpacity
            onPress={handleResendPress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={styles.resendActiveText}>Resend Code</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Verify Primary CTA with Gradient & Arrow */}
      <GradientButton
        title="Verify"
        showArrow={true}
        onPress={handleVerify}
        style={styles.ctaButtonWrapper}
      />

      {/* Change Email Action */}
      <View style={styles.changeEmailSection}>
        <HapticPressable
          haptic="selection"
          borderRadius={Radii.pill}
          onPress={onChangeEmail}
          style={styles.changeEmailButton}>
          <Text style={styles.changeEmailText}>Change email</Text>
        </HapticPressable>
      </View>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 24,
  },
  titleSection: {
    alignItems: 'center',
    // Same height on every auth screen so the first text box always sits at the same y.
    minHeight: AUTH_TITLE_HEIGHT,
    marginBottom: AUTH_TITLE_GAP,
  },
  heading: {
    fontSize: 24,
    lineHeight: 32,
    color: t.text,
    textAlign: 'center',
    fontFamily: SuisseFonts.worksBold,
    letterSpacing: -0.2,
    includeFontPadding: false,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    color: t.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 16,
  },
  emailHighlight: {
    color: t.text,
    fontFamily: SwitzerFonts.semibold,
  },
  codeSlotsWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  resendSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  timerText: {
    fontSize: 13,
    color: t.textSecondary,
    fontFamily: SwitzerFonts.regular,
  },
  timerHighlight: {
    color: BrandColors.primary,
    fontFamily: SwitzerFonts.semibold,
  },
  resendActiveText: {
    fontSize: 13,
    color: BrandColors.primary,
    fontFamily: SwitzerFonts.bold,
    textDecorationLine: 'underline',
  },
  ctaButtonWrapper: {
    width: '100%',
    marginBottom: 16,
  },
  changeEmailSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 24,
  },
  changeEmailButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: t.border,
    borderRadius: Radii.pill,
  },
  changeEmailText: {
    fontSize: 13,
    color: t.textSecondary,
    fontFamily: SwitzerFonts.semibold,
  },
});
