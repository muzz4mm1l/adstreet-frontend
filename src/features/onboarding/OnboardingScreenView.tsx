import React, { useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  useWindowDimensions,
  Platform,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Text, AnimatedText } from '@/components/ui/AppText';
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeInDown,
  FadeInUp,
  ZoomIn,
  interpolate,
  interpolateColor,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { GradientBackground } from '@/components/common/GradientBackground';
import { LinearGradient } from 'expo-linear-gradient';
import { RadarGraphic } from '@/components/onboarding/RadarGraphic';
import { ProgressBar } from '@/components/onboarding/ProgressBar';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { SwipeBackContainer } from '@/components/navigation/SwipeBackContainer';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

export interface OnboardingSlide {
  id: string;
  title: string;
  subtitle: string;
  titleColor: string;
  subtitleColor: string;
  ringColor: string;
}

const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: '1',
    title: "First Industry Platform\nfor Marketing & Advertising\nProfessionals",
    subtitle: 'One destination for ads, Gurus, news,\nevents, courses, and podcasts.',
    titleColor: '#FFFFFF',
    subtitleColor: '#FFFFFF',
    ringColor: '#FFFFFF',
  },
  {
    id: '2',
    title: 'Connect with Industry Gurus\n& Expand Your Professional\nNetwork',
    subtitle: 'Learn from seasoned leaders, collaborate\non projects, and grow your reach.',
    titleColor: '#1A1A1A',
    subtitleColor: '#4A4A4A',
    ringColor: '#EC2029',
  },
  {
    id: '3',
    title: 'Empower Your Advertising\n& Scale Your Creative\nCareer',
    subtitle: 'Find top ads, read breaking industry leaks,\nand showcase your portfolio.',
    titleColor: '#1A1A1A',
    subtitleColor: '#4A4A4A',
    ringColor: '#FFFFFF',
  },
];

interface OnboardingScreenViewProps {
  onGetStarted?: () => void;
  onSkip?: () => void;
  animateEntrance?: boolean;
  active?: boolean;
  isSpinning?: boolean;
}

export const OnboardingScreenView: React.FC<OnboardingScreenViewProps> = ({
  onGetStarted,
  onSkip,
  animateEntrance = false,
  active = true,
  isSpinning = false,
}) => {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const flatListRef = useRef<Animated.FlatList<OnboardingSlide>>(null);

  // Pager position in pages, written on the UI thread: backgrounds and chrome colours are driven
  // straight from it, so cross-fades never touch the JS thread while swiping.
  const pageProgress = useSharedValue(0);
  const onPagerScroll = useAnimatedScrollHandler((e) => {
    pageProgress.value = e.contentOffset.x / windowWidth;
  });

  // Background layers: red base, white fades over it, pink gradient fades over that.
  const whiteLayerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pageProgress.value, [0, 1, 2], [0, 1, 1], "clamp"),
  }));
  const pinkLayerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pageProgress.value, [0, 1, 2], [0, 0, 1], "clamp"),
  }));
  const ctaStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(pageProgress.value, [0, 1, 2], ["#FFFFFF", "#EC2029", "#FFFFFF"]),
    ...(Platform.OS === 'ios'
      ? null
      : {
          shadowColor: interpolateColor(pageProgress.value, [0, 1, 2], ["#FFFFFF", "#EC2029", "#EC2029"]),
        }),
  }));
  const ctaTextStyle = useAnimatedStyle(() => ({
    color: interpolateColor(pageProgress.value, [0, 1, 2], ["#3A3A3A", "#FFFFFF", "#3A3A3A"]),
  }));

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / windowWidth);
    if (index !== currentSlideIndex && index >= 0 && index < ONBOARDING_SLIDES.length) {
      setCurrentSlideIndex(index);
    }
  };

  const handleNext = () => {
    if (currentSlideIndex < ONBOARDING_SLIDES.length - 1) {
      const nextIndex = currentSlideIndex + 1;
      setCurrentSlideIndex(nextIndex);
      flatListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      });
    } else {
      onGetStarted?.();
    }
  };

  const handleBack = () => {
    if (currentSlideIndex > 0) {
      const prevIndex = currentSlideIndex - 1;
      setCurrentSlideIndex(prevIndex);
      flatListRef.current?.scrollToIndex({
        index: prevIndex,
        animated: true,
      });
    }
  };

  const graphicSize = Math.min(windowWidth * 0.74, 300);

  // Staggered Entrance Animations harmonized with Splash 1.5s 3D spin-fade
  const headerEntering = animateEntrance
    ? FadeInDown.duration(650).delay(500)
    : undefined;
  const graphicEntering = animateEntrance
    ? ZoomIn.duration(1100).delay(200)
    : undefined;
  const textEntering = animateEntrance
    ? FadeInUp.duration(650).delay(800)
    : undefined;
  const bottomEntering = animateEntrance
    ? FadeInUp.duration(650).delay(1000)
    : undefined;

  const isLastSlide = currentSlideIndex === ONBOARDING_SLIDES.length - 1;
  const arrowX = useSharedValue(0);
  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: arrowX.value }],
  }));

  const handleCtaPress = () => {
    arrowX.value = withSequence(
      withTiming(8, { duration: 130 }),
      withTiming(0, { duration: 150 })
    );
    setTimeout(handleNext, 140);
  };

  const renderSlide = ({
    item,
    index,
  }: {
    item: OnboardingSlide;
    index: number;
  }) => {
    return (
      <View style={[styles.slidePage, { width: windowWidth }]}>
        {/* Central Visual Graphic with Outward Bloom Animation */}
        <Animated.View
          entering={index === 0 && !isSpinning ? graphicEntering : undefined}
          style={styles.graphicWrapper}>
          <RadarGraphic
            size={graphicSize}
            ringColor={item.ringColor}
            active={active}
            isSpinning={isSpinning && index === 0}
          />
        </Animated.View>

        {/* Slide Text Content with Smooth Upward Glide */}
        <Animated.View
          entering={index === 0 ? textEntering : undefined}
          style={styles.textContainer}>
          <Text style={[styles.titleText, { color: item.titleColor }]} numberOfLines={3}>
            {item.title}
          </Text>
          <Text style={[styles.subtitleText, { color: item.subtitleColor }]} numberOfLines={2}>
            {item.subtitle}
          </Text>
        </Animated.View>
      </View>
    );
  };

  return (
    // Hardware back steps to the previous slide. No edge-swipe here: it would fight the
    // pager's own horizontal swipe, which already handles going back a slide.
    <SwipeBackContainer
      onBack={currentSlideIndex > 0 ? handleBack : undefined}
      enabled={currentSlideIndex > 0}
      gestureEnabled={false}>
      <View style={[styles.outerFrame, { paddingTop: insets.top }]}>
        <ScreenStatusBar style="dark" />
        <View style={styles.cardContainer}>
          <LinearGradient
            colors={['#EC2029', '#7A1E22']}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
          <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF' }, whiteLayerStyle]} pointerEvents="none" />
          <Animated.View style={[StyleSheet.absoluteFill, pinkLayerStyle]} pointerEvents="none">
            <LinearGradient
              colors={['#FFFFFF', '#F0525A']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
          <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
        {/* Top Header: Segmented Progress & Skip */}
        <Animated.View entering={headerEntering}>
          <ProgressBar
            totalSteps={ONBOARDING_SLIDES.length}
            currentStep={currentSlideIndex}
            onSkip={onSkip || onGetStarted}
            showSkip={true}
            pageProgress={pageProgress}
          />
        </Animated.View>

        {/* Whole-screen Left-Right Scrollable Carousel */}
        <Animated.FlatList
          ref={flatListRef}
          data={ONBOARDING_SLIDES}
          renderItem={renderSlide}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onPagerScroll}
          onMomentumScrollEnd={handleScroll}
          scrollEventThrottle={16}
          getItemLayout={(_, index) => ({
            length: windowWidth,
            offset: windowWidth * index,
            index,
          })}
          initialNumToRender={ONBOARDING_SLIDES.length}
          maxToRenderPerBatch={ONBOARDING_SLIDES.length}
          windowSize={5}
          removeClippedSubviews={false}
          extraData={currentSlideIndex}
          style={styles.fullCarousel}
        />

        {/* Bottom Call-To-Action Button */}
        <Animated.View
          entering={bottomEntering}
          style={[
            styles.bottomSection,
            {
              paddingBottom: Math.max(insets.bottom, 16) + (Platform.OS === 'ios' ? 4 : 8),
            },
          ]}>
          <HapticPressable
            haptic="medium"
            borderRadius={16}
            hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
            style={styles.ctaPressable}
            onPress={handleCtaPress}>
            <Animated.View style={[styles.ctaButton, ctaStyle]}>
              <View style={styles.ctaButtonContent}>
                <AnimatedText style={[styles.ctaButtonText, ctaTextStyle]}>
                  {isLastSlide ? 'Get Started Free' : 'Next'}
                </AnimatedText>
                <Animated.View style={arrowStyle}>
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={currentSlideIndex === 1 ? '#FFFFFF' : '#000000'}
                  />
                </Animated.View>
              </View>
            </Animated.View>
          </HapticPressable>
        </Animated.View>
      </SafeAreaView>
      </View>
      </View>
    </SwipeBackContainer>
  );
};

const styles = StyleSheet.create({
  outerFrame: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  cardContainer: {
    flex: 1,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  fullCarousel: {
    flex: 1,
  },
  slidePage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
  graphicWrapper: {
    flex: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 0.8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  titleText: {
    color: '#FFFFFF',
    fontSize: 24,
    lineHeight: 30,
    textAlign: 'center',
    fontFamily: SuisseFonts.worksMedium,
    letterSpacing: -1.5,
  },
  subtitleText: {
    color: '#FFFFFF',
    fontFamily: SwitzerFonts.regular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: -0.5,
    textAlign: 'center',
    marginTop: 24,
    maxWidth: 304,
  },
  bottomSection: {
    paddingHorizontal: 16,
    width: '100%',
  },
  ctaPressable: {
    height: 54,
  },
  ctaButton: {
    minHeight: 54,
    // iOS: a fixed shadow colour; animating it would redraw the shadow on every scroll frame.
    ...(Platform.OS === 'ios' ? { shadowColor: '#7A1E22' } : null),
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: Platform.OS === 'ios' ? 0.25 : 0.45,
    shadowRadius: 10,
    elevation: 6,
  },
  ctaButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaButtonText: {
    fontFamily: SwitzerFonts.semibold,
    fontSize: 16,
    letterSpacing: -0.5,
  },
});
