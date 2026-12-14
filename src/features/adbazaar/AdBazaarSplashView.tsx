import React, { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, AnimatedText } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInRight,
  ZoomIn,
  useReducedMotion,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import { SwipeBackContainer, SwipeBackHandle } from '@/components/navigation/SwipeBackContainer';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Radii } from '@/constants/theme';
import { setUserRole, UserRole } from '@/store/userRole';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const OPTIONS: { id: UserRole; title: string; sub: string; blurb: string; icon: IconName }[] = [
  {
    id: 'seeker',
    title: 'Post Ads',
    sub: 'Job Seeker',
    blurb: 'Post an ad, review proposals and hire talent.',
    icon: 'megaphone-outline',
  },
  {
    id: 'provider',
    title: 'Find Work',
    sub: 'Freelancer',
    blurb: 'Browse opportunities and send proposals.',
    icon: 'briefcase-outline',
  },
];

interface AdBazaarSplashViewProps {
  /** Leaves AdBazaar back to Home. */
  onBack: () => void;
  /** Called after the role is stored: the AdBazaar page is revealed. */
  onContinue: (role: UserRole) => void;
  renderPreviousScreen?: () => React.ReactNode;
}

/** AdBazaar entry splash: awning artwork + logo, then "Continue as" Post Ads / Find Work. */
export const AdBazaarSplashView: React.FC<AdBazaarSplashViewProps> = ({
  onBack,
  onContinue,
  renderPreviousScreen,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;
  const swipeBackRef = useRef<SwipeBackHandle>(null);

  const choose = (role: UserRole) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setUserRole(role);
    onContinue(role);
  };

  const goBack = () => {
    if (swipeBackRef.current) swipeBackRef.current.goBack();
    else onBack();
  };

  return (
    <SwipeBackContainer
      ref={swipeBackRef}
      onBack={onBack}
      backgroundColor={theme.canvas}
      renderPrevious={renderPreviousScreen}
      previousMounted>
      <Animated.View
        entering={reduceMotion ? undefined : FadeInRight.duration(260)}
        style={styles.root}>
        <ScreenStatusBar style="light" />

        {/* Red hero */}
        <View style={[styles.hero, { paddingTop: Math.max(insets.top, 16) }]}>
          <Image
            source={require('@/assets/images/adbazaar/header-awning.png')}
            style={[styles.awning, { height: insets.top + 74 }]}
            contentFit="cover"
            contentPosition="bottom"
            accessibilityElementsHidden
          />
          <HapticPressable
            haptic="selection"
            scaleTo={0.94}
            borderRadius={18}
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backBtn}>
            <Ionicons name="arrow-back" size={19} color="#111111" />
          </HapticPressable>

          <Animated.View
            entering={reduceMotion ? undefined : ZoomIn.duration(420).delay(60)}
            style={styles.logoWrap}>
            <Image
              source={require('@/assets/images/adbazaar/adbazaar-logo.png')}
              style={styles.logo}
              contentFit="contain"
              accessibilityLabel="AdBazaar"
            />
          </Animated.View>
          <AnimatedText
            entering={reduceMotion ? undefined : FadeIn.duration(400).delay(220)}
            style={styles.tagline}
            accessibilityRole="header">
            Seek/offer services
          </AnimatedText>
        </View>

        {/* Continue as */}
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 20 }]}>
          <AnimatedText
            entering={reduceMotion ? undefined : FadeInDown.duration(320).delay(260)}
            style={styles.heading}>
            Continue as
          </AnimatedText>
          <AnimatedText
            entering={reduceMotion ? undefined : FadeInDown.duration(320).delay(300)}
            style={styles.subheading}>
            Pick how you want to use AdBazaar. You can switch next time.
          </AnimatedText>

          <View style={styles.options} accessibilityRole="radiogroup">
            {OPTIONS.map((opt, i) => (
              <Animated.View
                key={opt.id}
                entering={reduceMotion ? undefined : FadeInDown.duration(360).delay(340 + i * 90)}>
                <HapticPressable
                  haptic="none"
                  scaleTo={0.98}
                  borderRadius={Radii.lg}
                  onPress={() => choose(opt.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: false }}
                  accessibilityLabel={`${opt.title}, ${opt.sub}`}
                  style={styles.card}>
                  <View style={styles.cardIcon}>
                    <Ionicons name={opt.icon} size={24} color={BrandColors.primary} />
                  </View>
                  <View style={styles.cardText}>
                    <Text style={styles.cardTitle}>{opt.title}</Text>
                    <Text style={styles.cardSub}>{opt.sub}</Text>
                    <Text style={styles.cardBlurb}>{opt.blurb}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
                </HapticPressable>
              </Animated.View>
            ))}
          </View>
        </View>
      </Animated.View>
    </SwipeBackContainer>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.canvas,
    },
    hero: {
      backgroundColor: '#EA202A',
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
      overflow: 'hidden',
      paddingBottom: 34,
      alignItems: 'center',
    },
    awning: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
    },
    backBtn: {
      alignSelf: 'flex-start',
      marginStart: 20,
      marginTop: 8,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: 'rgba(255, 255, 255, 0.5)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoWrap: {
      marginTop: 42,
    },
    logo: {
      width: 236,
      height: 57,
      borderRadius: 6,
    },
    tagline: {
      marginTop: 14,
      color: '#FFFFFF',
      fontSize: 20,
      fontFamily: SwitzerFonts.bold,
      letterSpacing: 0.2,
      textAlign: 'center',
    },
    sheet: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 30,
    },
    heading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 26,
      lineHeight: 32,
      letterSpacing: -0.4,
      color: t.text,
    },
    subheading: {
      marginTop: 6,
      fontSize: 14,
      lineHeight: 19,
      color: t.textSecondary,
    },
    options: {
      marginTop: 22,
      gap: 14,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      padding: 16,
      borderRadius: Radii.lg,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
    },
    cardIcon: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: t.primaryTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardText: {
      flex: 1,
    },
    cardTitle: {
      fontSize: 18,
      fontFamily: SwitzerFonts.bold,
      color: t.text,
    },
    cardSub: {
      marginTop: 1,
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: BrandColors.primary,
    },
    cardBlurb: {
      marginTop: 5,
      fontSize: 13,
      lineHeight: 17,
      color: t.textSecondary,
    },
  });
