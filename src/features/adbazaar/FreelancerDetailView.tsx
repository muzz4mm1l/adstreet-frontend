import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInRight, useReducedMotion } from 'react-native-reanimated';
import { Text } from '@/components/ui/AppText';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import { SwipeBackContainer } from '@/components/navigation/SwipeBackContainer';
import { BrandColors, Shadows } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { AdBazaarFreelancer } from './adBazaarData';

interface FreelancerDetailViewProps {
  freelancer: AdBazaarFreelancer;
  hired: boolean;
  onHire: () => void;
  onBack: () => void;
}

export const FreelancerDetailView: React.FC<FreelancerDetailViewProps> = ({
  freelancer,
  hired,
  onHire,
  onBack,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();

  const handleHire = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onHire();
  };

  return (
    <View style={styles.overlay}>
      <SwipeBackContainer onBack={onBack} backgroundColor={theme.canvas}>
        <Animated.View
          entering={reduceMotion ? undefined : FadeInRight.duration(240)}
          style={[styles.root, { backgroundColor: theme.canvas }]}>
          <ScreenStatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />

          <LinearGradient
            colors={[theme.washPink, theme.canvas]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[styles.topWash, { height: insets.top + 180 }]}
            pointerEvents="none"
          />

          {/* Header */}
          <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
            <TouchableOpacity
              onPress={onBack}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Back"
              style={styles.backBtn}>
              <Ionicons name="chevron-back" size={20} color={theme.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Freelancer Profile</Text>
            <View style={styles.headerSpacer} />
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: insets.bottom + 112 },
            ]}>
            {/* Profile Hero Card */}
            <View style={styles.heroCard}>
              <LinearGradient
                colors={[theme.washPink, theme.surface, theme.washBlue]}
                locations={[0, 0.5, 1]}
                start={{ x: 0.9, y: 0 }}
                end={{ x: 0.1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <LinearGradient
                colors={freelancer.avatarColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.avatar, { shadowColor: freelancer.shadowColor }]}>
                <Text style={styles.avatarText}>{freelancer.initials}</Text>
              </LinearGradient>

              <Text style={styles.name}>{freelancer.name}</Text>
              <Text style={styles.role}>{freelancer.role}</Text>

              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={14} color={theme.textMuted} />
                <Text style={styles.locationText}>{freelancer.city}, Pakistan</Text>
              </View>

              {/* Stats Strip */}
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{freelancer.rateLabel}</Text>
                  <Text style={styles.statLabel}>Rate</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <View style={styles.ratingInline}>
                    <Ionicons name="star" size={13} color={BrandColors.primary} />
                    <Text style={styles.statValue}>{freelancer.rating}</Text>
                  </View>
                  <Text style={styles.statLabel}>Rating</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>{freelancer.completedProjects}</Text>
                  <Text style={styles.statLabel}>Briefs Done</Text>
                </View>
              </View>
            </View>

            {/* About Section */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.bioText}>{freelancer.bio}</Text>
            </View>

            {/* Availability & Highlights */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Highlights</Text>
              <View style={styles.highlightRow}>
                <Ionicons name="checkmark-circle" size={17} color="#10B981" />
                <Text style={styles.highlightText}>Verified AdStreet creative profile</Text>
              </View>
              <View style={styles.highlightRow}>
                <Ionicons name="flash-outline" size={17} color={BrandColors.primary} />
                <Text style={styles.highlightText}>Typically responds within a few hours</Text>
              </View>
              <View style={styles.highlightRow}>
                <Ionicons name="briefcase-outline" size={17} color={theme.textSecondary} />
                <Text style={styles.highlightText}>
                  {freelancer.completedProjects} completed briefs across Pakistan
                </Text>
              </View>
            </View>
            {/* Hire Me CTA (above floating bottom tab bar) */}
            <HapticPressable
              haptic="medium"
              scaleTo={0.97}
              borderRadius={999}
              onPress={handleHire}
              accessibilityRole="button"
              accessibilityLabel={hired ? 'Hire request sent' : 'Hire Me'}
              style={[styles.ctaBtn, hired && styles.ctaBtnDone]}>
              <Ionicons
                name={hired ? 'checkmark-circle' : 'paper-plane-outline'}
                size={18}
                color="#FFFFFF"
              />
              <Text style={styles.ctaText}>
                {hired ? 'Request Sent' : 'Hire Me'}
              </Text>
            </HapticPressable>
          </ScrollView>
        </Animated.View>
      </SwipeBackContainer>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    overlay: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      zIndex: 50,
    },
    root: {
      flex: 1,
    },
    topWash: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingBottom: 12,
    },
    backBtn: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.card,
    },
    headerTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 19,
      lineHeight: 24,
      letterSpacing: -0.5,
      color: t.text,
      includeFontPadding: false,
    },
    headerSpacer: {
      width: 38,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingTop: 8,
      gap: 16,
    },
    heroCard: {
      backgroundColor: t.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: t.border,
      padding: 22,
      alignItems: 'center',
      overflow: 'hidden',
      ...Shadows.card,
    },
    avatar: {
      width: 76,
      height: 76,
      borderRadius: 38,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 10,
      elevation: 5,
    },
    avatarText: {
      fontFamily: SwitzerFonts.bold,
      fontSize: 24,
      color: '#FFFFFF',
      includeFontPadding: false,
    },
    name: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.6,
      color: t.text,
      textAlign: 'center',
      includeFontPadding: false,
    },
    role: {
      fontFamily: SwitzerFonts.medium,
      fontSize: 14,
      lineHeight: 20,
      color: t.textSecondary,
      marginTop: 4,
      textAlign: 'center',
      includeFontPadding: false,
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 6,
    },
    locationText: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 13,
      color: t.textMuted,
      includeFontPadding: false,
    },
    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
      marginTop: 18,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: t.border,
    },
    statBox: {
      flex: 1,
      alignItems: 'center',
      gap: 3,
    },
    ratingInline: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
    },
    statValue: {
      fontFamily: SwitzerFonts.bold,
      fontSize: 14,
      color: t.text,
      fontVariant: ['tabular-nums'],
      includeFontPadding: false,
    },
    statLabel: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 12,
      color: t.textMuted,
      includeFontPadding: false,
    },
    statDivider: {
      width: 1,
      height: 28,
      backgroundColor: t.border,
    },
    sectionCard: {
      backgroundColor: t.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: t.border,
      padding: 18,
      gap: 10,
      ...Shadows.card,
    },
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 17,
      lineHeight: 22,
      letterSpacing: -0.4,
      color: t.text,
      includeFontPadding: false,
    },
    bioText: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 14,
      lineHeight: 21,
      color: t.textSecondary,
      includeFontPadding: false,
    },
    highlightRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    highlightText: {
      flex: 1,
      fontFamily: SwitzerFonts.regular,
      fontSize: 14,
      lineHeight: 19,
      color: t.textSecondary,
      includeFontPadding: false,
    },
    footer: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: 20,
      paddingTop: 12,
      backgroundColor: t.canvas,
      borderTopWidth: 1,
      borderTopColor: t.border,
    },
    ctaBtn: {
      marginTop: 8,
      height: 52,
      borderRadius: 999,
      backgroundColor: BrandColors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      ...Shadows.buttonGlow,
    },
    ctaBtnDone: {
      backgroundColor: '#10B981',
    },
    ctaText: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 16,
      color: '#FFFFFF',
      includeFontPadding: false,
    },
  });
