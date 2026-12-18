import React, { useEffect, useRef } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { Shadows, iosShadow } from '@/constants/theme';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { ADLEAKS_PALETTE, AdLeaksArticle } from './adLeaksData';
import { AdLeaksHeader } from './AdLeaksHeader';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface AdLeaksArticleViewProps {
  article: AdLeaksArticle;
  relatedArticles: AdLeaksArticle[];
  onBack: () => void;
  onSelectArticle: (article: AdLeaksArticle) => void;
  onOpenSubmitArticle: () => void;
  onOpenMenu?: () => void;
  onOpenProfile?: () => void;
  onPressBrand?: () => void;
  onOpenNotifications?: () => void;
}

/** AdLeaks Article Detail screen (Figma 07 - AdLeaks - 02 / node 230:2587). */
export const AdLeaksArticleView: React.FC<AdLeaksArticleViewProps> = ({
  article,
  relatedArticles,
  onBack,
  onSelectArticle,
  onOpenSubmitArticle,
  onOpenMenu,
  onOpenProfile,
  onPressBrand,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  const sticky = useStickyBar(150);
  const isDark = theme.scheme === 'dark';

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [article.id]);

  const handleShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      await Share.share({
        title: article.title,
        message: `${article.title}\n\n${article.summary}\n\nRead on AdStreet AdLeaks`,
      });
    } catch {
      // Share sheet cancelled or unavailable
    }
  };

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: isDark ? theme.canvas : ADLEAKS_PALETTE.lightCanvas },
      ]}>
      <Animated.ScrollView keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        ref={scrollRef}
        onScroll={sticky.onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE }}>
        <AdLeaksHeader
          onOpenMenu={onOpenMenu}
          onPressBrand={onPressBrand}
          onOpenNotifications={onOpenNotifications}
          showBackChevron
          onBack={onBack}>
          {/* Hero Cover Image */}
          <View style={styles.heroImageFrame}>
            {article.image ? (
              <Image
                source={article.image}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                transition={200}
              />
            ) : (
              <LinearGradient
                colors={[theme.washPink, theme.surface, theme.washBlue]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[StyleSheet.absoluteFill, styles.heroFallback]}>
                <Ionicons name="newspaper-outline" size={42} color={ADLEAKS_PALETTE.accent} />
              </LinearGradient>
            )}
          </View>
        </AdLeaksHeader>

        <Animated.View
          entering={reduceMotion ? undefined : FadeInDown.duration(260)}
          style={styles.articleBodyWrap}>
          {/* Title */}
          <Text style={styles.articleTitle} accessibilityRole="header">
            {article.title}
          </Text>

          {/* Tag Pill + Timestamp | Share Button */}
          <View style={styles.metaShareRow}>
            <View style={styles.metaLeft}>
              <View style={[styles.tagPill, { backgroundColor: article.tagBg }]}>
                <Text maxFontSizeMultiplier={1.25} style={[styles.tagText, { color: article.tagColor }]}>
                  {article.tagLabel}
                </Text>
              </View>
              <Text maxFontSizeMultiplier={1.25} style={styles.timeText}>
                {article.timeAgo}
              </Text>
              <Text maxFontSizeMultiplier={1.25} style={styles.authorDot}>
                by {article.author}
              </Text>
            </View>

            <HapticPressable
              haptic="light"
              scaleTo={0.93}
              borderRadius={10}
              onPress={handleShare}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              accessibilityRole="button"
              accessibilityLabel={`Share ${article.title}`}
              style={styles.shareBtn}>
              <Ionicons name="share-outline" size={18} color={ADLEAKS_PALETTE.accent} />
            </HapticPressable>
          </View>

          {/* Editorial Paragraphs */}
          <View style={styles.paragraphsStack}>
            {article.paragraphs.map((para, idx) => (
              <Text key={idx} style={styles.bodyParagraph}>
                {para}
              </Text>
            ))}
          </View>

          {/* Related Articles */}
          {relatedArticles.length > 0 ? (
            <View style={styles.relatedSection}>
              <Text style={styles.relatedHeading} accessibilityRole="header">
                Related Articles
              </Text>

              <View style={styles.relatedStack}>
                {relatedArticles.map((item, idx) => (
                  <Animated.View
                    key={item.id}
                    entering={
                      reduceMotion || idx >= 4
                        ? undefined
                        : FadeInDown.duration(260).delay(idx * 45)
                    }
                    style={styles.relatedCard}>
                    {idx === relatedArticles.length - 1 ? (
                      <LinearGradient
                        colors={
                          isDark
                            ? [theme.washPink, theme.surface]
                            : ['rgba(255,255,255,0.92)', 'rgba(250, 217, 195, 0.45)']
                        }
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={StyleSheet.absoluteFill}
                      />
                    ) : null}

                    <Text style={styles.relatedCardTitle} numberOfLines={3}>
                      {item.title}
                    </Text>

                    <View style={styles.relatedFooterRow}>
                      <HapticPressable
                        haptic="light"
                        scaleTo={0.96}
                        borderRadius={10}
                        onPress={() => onSelectArticle(item)}
                        accessibilityRole="button"
                        accessibilityLabel={`Read ${item.title}`}
                        style={styles.readMoreBtn}>
                        <Text maxFontSizeMultiplier={1.25} style={styles.readMoreText}>
                          Read More
                        </Text>
                      </HapticPressable>

                      <View style={styles.relatedMetaRight}>
                        <View style={styles.relatedTagGroup}>
                          <View style={[styles.tagPill, { backgroundColor: item.tagBg }]}>
                            <Text
                              maxFontSizeMultiplier={1.2}
                              style={[styles.tagText, { color: item.tagColor }]}>
                              {item.tagLabel}
                            </Text>
                          </View>
                          <Text maxFontSizeMultiplier={1.2} style={styles.timeText}>
                            {item.timeAgo}
                          </Text>
                        </View>
                        <Text
                          maxFontSizeMultiplier={1.2}
                          style={styles.authorText}
                          numberOfLines={1}>
                          {item.author}
                        </Text>
                      </View>
                    </View>
                  </Animated.View>
                ))}
              </View>
            </View>
          ) : null}
        </Animated.View>
        <PoweredBy />
      </Animated.ScrollView>
      <StickyTopBar logo="adleaks" sticky={sticky} title="AdLeaks" onBack={onBack} onOpenMenu={onOpenMenu} onScrollToTop={() => scrollRef.current?.scrollTo({ y: 0, animated: true })} />
    </View>
  );
};

const createStyles = (t: AppTheme) => {
  const isDark = t.scheme === 'dark';
  const ink = isDark ? t.text : ADLEAKS_PALETTE.ink;
  const muted = isDark ? t.textMuted : ADLEAKS_PALETTE.muted;
  const glassBorder = isDark ? t.border : 'rgba(255, 255, 255, 0.92)';

  return StyleSheet.create({
    root: {
      flex: 1,
    },
    heroImageFrame: {
      height: 178,
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: t.surfaceAlt,
      ...Shadows.card,
    },
    heroFallback: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    articleBodyWrap: {
      paddingHorizontal: 16,
      paddingTop: 10,
      gap: 14,
    },
    articleTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 21,
      lineHeight: 28,
      letterSpacing: -0.5,
      includeFontPadding: false,
      color: ink,
    },
    metaShareRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    metaLeft: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
    },
    tagPill: {
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 15,
    },
    tagText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.medium,
    },
    timeText: {
      fontSize: 11,
      color: muted,
    },
    authorDot: {
      fontSize: 12,
      color: muted,
    },
    shareBtn: {
      width: 37,
      height: 37,
      borderRadius: 10,
      backgroundColor: isDark ? t.surface : 'rgba(255, 255, 255, 0.72)',
      borderWidth: 1,
      borderColor: glassBorder,
      alignItems: 'center',
      justifyContent: 'center',
      ...iosShadow(Shadows.card),
    },
    paragraphsStack: {
      gap: 14,
      marginTop: 2,
    },
    bodyParagraph: {
      fontSize: 15,
      lineHeight: 21,
      color: isDark ? t.textSecondary : muted,
    },
    relatedSection: {
      marginTop: 14,
      gap: 12,
    },
    relatedHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.5,
      includeFontPadding: false,
      color: ink,
    },
    relatedStack: {
      gap: 12,
    },
    relatedCard: {
      borderRadius: 20,
      backgroundColor: isDark ? t.surface : 'rgba(255, 255, 255, 0.85)',
      borderWidth: 1,
      borderColor: glassBorder,
      padding: 16,
      gap: 16,
      overflow: 'hidden',
      ...iosShadow(Shadows.card),
    },
    relatedCardTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 18,
      lineHeight: 26,
      letterSpacing: -0.4,
      includeFontPadding: false,
      color: ink,
    },
    relatedFooterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    readMoreBtn: {
      minHeight: 30,
      paddingHorizontal: 12,
      borderRadius: 10,
      backgroundColor: ADLEAKS_PALETTE.accent,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: ADLEAKS_PALETTE.accent,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
      elevation: 3,
    },
    readMoreText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
    },
    relatedMetaRight: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    relatedTagGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    authorText: {
      fontSize: 12,
      color: muted,
      flexShrink: 1,
    },
  });
};
