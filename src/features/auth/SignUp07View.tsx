import React from 'react';
import { View, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Radii, Shadows, SurfaceColors } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface SignUp07ViewProps {
  onOpenUploadModal: () => void;
  onContinue: () => void;
  onSkip: () => void;
}

/**
 * Sign up 07 — Upload your portfolio (Empty State)
 * Master PDF Page 5
 */
export const SignUp07View: React.FC<SignUp07ViewProps> = ({
  onOpenUploadModal,
  onContinue,
  onSkip,
}) => {
  return (
    <View style={styles.container}>
      {/* Title Section */}
      <View style={styles.titleSection}>
        <Text style={styles.heading}>Upload your portfolio</Text>
        <Text style={styles.subtitle}>
          Provide your details to complete your profile
        </Text>
      </View>

      {/* Portfolio Box (Empty State) */}
      <View style={styles.portfolioBox}>
        <Text style={styles.emptyText} numberOfLines={1}>
          No portfolio uploaded yet
        </Text>

        <HapticPressable
          haptic="light"
          borderRadius={Radii.pill}
          onPress={onOpenUploadModal}
          style={styles.uploadPortfolioBtn}>
          <Text style={styles.uploadPortfolioBtnText}>Upload Portfolio</Text>
        </HapticPressable>
      </View>

      {/* Primary Continue CTA */}
      <HapticPressable
        haptic="medium"
        borderRadius={Radii.pill}
        onPress={onContinue}
        style={styles.continueButton}>
        <Text style={styles.continueButtonText}>Continue</Text>
      </HapticPressable>

      {/* Skip Action */}
      <View style={styles.skipSection}>
        <HapticPressable
          haptic="selection"
          borderRadius={Radii.pill}
          onPress={onSkip}
          style={styles.skipButton}>
          <Text style={styles.skipButtonText}>Skip</Text>
        </HapticPressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 24,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 36,
  },
  heading: {
    fontSize: 24,
    lineHeight: 32,
    color: SurfaceColors.textPrimary,
    textAlign: 'center',
    fontFamily: SuisseFonts.worksBold,
    letterSpacing: -0.2,
    includeFontPadding: false,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    color: SurfaceColors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 16,
  },
  portfolioBox: {
    width: '100%',
    height: 56,
    borderRadius: Radii.pill,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingStart: 18,
    paddingEnd: 6,
    marginBottom: 32,
    ...Shadows.card,
  },
  emptyText: {
    fontSize: 13,
    color: SurfaceColors.textMuted,
    flexShrink: 1,
    marginEnd: 10,
  },
  uploadPortfolioBtn: {
    height: 42,
    paddingHorizontal: 16,
    backgroundColor: BrandColors.primary,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadPortfolioBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: SwitzerFonts.semibold,
  },
  continueButton: {
    height: 52,
    backgroundColor: BrandColors.primary,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    ...Shadows.buttonGlow,
  },
  continueButtonText: {
    color: SurfaceColors.textInverted,
    fontSize: 16,
    fontFamily: SwitzerFonts.bold,
    letterSpacing: 0.2,
  },
  skipSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  skipButtonText: {
    fontSize: 14,
    color: SurfaceColors.textSecondary,
    fontFamily: SwitzerFonts.medium,
  },
});
