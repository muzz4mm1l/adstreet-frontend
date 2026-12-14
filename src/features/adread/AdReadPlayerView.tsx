import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { iosShadow, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADREAD_PALETTE,
  AdReadEpisode,
  updateEpisodeProgress,
} from './adReadData';
import { AdReadHeader } from './AdReadHeader';
import { ADREAD_COVERS, AgeBadge, HostOverlayCard } from './AdReadParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

type PlayerSubTab = 'description' | 'transcript' | 'discussion';

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

interface AdReadPlayerViewProps {
  episode: AdReadEpisode;
  onBack: () => void;
  onOpenDiscussion: () => void;
  onOpenAddCompany: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
}

/** Figma 270:654 — Episode Player with Transport Controls + Description | Transcript | Discussion. */
export const AdReadPlayerView: React.FC<AdReadPlayerViewProps> = ({
  episode,
  onBack,
  onOpenDiscussion,
  onOpenAddCompany,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;

  const [activeTab, setActiveTab] = useState<'description' | 'transcript'>('transcript');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [trackWidth, setTrackWidth] = useState(300);
  const [currentSec, setCurrentSec] = useState(() =>
    Math.max(1, Math.round((episode.progressPercent / 100) * episode.totalDurationSec)),
  );

  useEffect(() => {
    setCurrentSec(
      Math.max(1, Math.round((episode.progressPercent / 100) * episode.totalDurationSec)),
    );
  }, [episode.id, episode.totalDurationSec]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentSec((prev) =>
        prev + 1 >= episode.totalDurationSec ? episode.totalDurationSec : prev + 1,
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, episode.totalDurationSec]);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentSec >= episode.totalDurationSec) {
      setIsPlaying(false);
      updateEpisodeProgress(episode.id, 100);
    } else if (currentSec > 0 && currentSec % 5 === 0) {
      updateEpisodeProgress(
        episode.id,
        Math.round((currentSec / episode.totalDurationSec) * 100),
      );
    }
  }, [currentSec, isPlaying, episode.id, episode.totalDurationSec]);

  const progressRatio = Math.min(
    1,
    Math.max(0, currentSec / Math.max(1, episode.totalDurationSec)),
  );

  const seekBy = (delta: number) => {
    Haptics.selectionAsync().catch(() => {});
    const target = Math.max(
      0,
      Math.min(episode.totalDurationSec, currentSec + delta),
    );
    setCurrentSec(target);
    updateEpisodeProgress(
      episode.id,
      Math.round((target / episode.totalDurationSec) * 100),
    );
  };

  const seekTo = (sec: number) => {
    Haptics.selectionAsync().catch(() => {});
    const target = Math.max(0, Math.min(episode.totalDurationSec, sec));
    setCurrentSec(target);
    updateEpisodeProgress(
      episode.id,
      Math.round((target / episode.totalDurationSec) * 100),
    );
    if (!isPlaying) setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setIsPlaying((p) => !p);
  };

  const handleTabPress = (tab: PlayerSubTab) => {
    Haptics.selectionAsync().catch(() => {});
    if (tab === 'discussion') {
      onOpenDiscussion();
      return;
    }
    setActiveTab(tab);
  };

  return (
    <View style={styles.root}>
      <StickyTopBar logo="adread" sticky={sticky} title="adread" onBack={onBack} onOpenMenu={onOpenMenu} />
      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
        ]}>
        <AdReadHeader
          showBackChevron
          onBack={onBack}
          onOpenMenu={onOpenMenu}
          onPressBrand={onPressBrand}
          onOpenSearch={onOpenSearch}
          onPressAddCompany={onOpenAddCompany}>
          {/* Interactive Hero Media Player Stage */}
          <View style={[styles.playerFrame, isExpanded && styles.playerFrameExpanded]}>
            <Image
              source={ADREAD_COVERS[episode.coverVariant]}
              style={styles.playerCover}
              contentFit="cover"
            />
            <LinearGradient
              colors={['rgba(0,0,0,0.08)', 'rgba(0,0,0,0.68)']}
              locations={[0, 1]}
              style={StyleSheet.absoluteFill}
            />

            {/* Fullscreen Expand + Timer Top Row */}
            <View style={styles.playerTopOverlay}>
              <View style={styles.timeBadge}>
                <Text maxFontSizeMultiplier={1.1} style={styles.timeBadgeText}>
                  {formatTime(currentSec)} / {formatTime(episode.totalDurationSec)}
                </Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  setIsExpanded((v) => !v);
                }}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={isExpanded ? 'Collapse player' : 'Expand player'}
                style={styles.expandBtn}>
                <Ionicons
                  name={isExpanded ? 'contract-outline' : 'expand-outline'}
                  size={18}
                  color="#FFFFFF"
                />
              </TouchableOpacity>
            </View>

            {/* Center Transport Controls */}
            <View style={styles.centerControls}>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => seekBy(-30)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Previous section"
                style={styles.skipIconBtn}>
                <Ionicons name="play-skip-back-outline" size={22} color="#FFFFFF" />
              </TouchableOpacity>

              <HapticPressable
                haptic="medium"
                scaleTo={0.92}
                borderRadius={22}
                onPress={handleTogglePlay}
                accessibilityRole="button"
                accessibilityLabel={isPlaying ? 'Pause episode' : 'Play episode'}
                style={styles.playCircle}>
                <Ionicons
                  name={isPlaying ? 'pause' : 'play'}
                  size={20}
                  color="#FFFFFF"
                  style={isPlaying ? undefined : { marginStart: 2 }}
                />
              </HapticPressable>

              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => seekBy(30)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Next section"
                style={styles.skipIconBtn}>
                <Ionicons name="play-skip-forward-outline" size={22} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Bottom -15s / +15s & Scrubber Bar */}
            <View style={styles.playerBottomArea}>
              <View style={styles.skipRow}>
                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => seekBy(-15)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Rewind 15 seconds"
                  style={styles.jumpCircle}>
                  <Ionicons name="refresh-outline" size={14} color="#FFFFFF" style={{ transform: [{ scaleX: -1 }] }} />
                  <Text maxFontSizeMultiplier={1} style={styles.jumpText}>
                    15
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => seekBy(15)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Forward 15 seconds"
                  style={styles.jumpCircle}>
                  <Ionicons name="refresh-outline" size={14} color="#FFFFFF" />
                  <Text maxFontSizeMultiplier={1} style={styles.jumpText}>
                    15
                  </Text>
                </TouchableOpacity>
              </View>

              <Pressable
                onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
                onPress={(e) => {
                  const ratio = Math.min(
                    1,
                    Math.max(0, e.nativeEvent.locationX / Math.max(1, trackWidth)),
                  );
                  seekTo(Math.round(ratio * episode.totalDurationSec));
                }}
                hitSlop={{ top: 10, bottom: 10 }}
                accessibilityRole="adjustable"
                accessibilityLabel="Playback timeline"
                style={styles.scrubberWrap}>
                <View style={styles.scrubberTrack}>
                  <View
                    style={[
                      styles.scrubberFill,
                      { width: `${Math.round(progressRatio * 100)}%` },
                    ]}
                  />
                </View>
                <View
                  style={[
                    styles.scrubberThumb,
                    { left: Math.max(0, Math.min(trackWidth - 12, progressRatio * trackWidth - 6)) },
                  ]}
                />
              </Pressable>
            </View>
          </View>
        </AdReadHeader>

        {/* 3-Tab Switcher: Description | Transcript | Discussion */}
        <View style={styles.tabContainer}>
          {(
            [
              { id: 'description', label: 'Description' },
              { id: 'transcript', label: 'Transcript' },
              { id: 'discussion', label: 'Discussion' },
            ] as { id: PlayerSubTab; label: string }[]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <HapticPressable
                key={tab.id}
                haptic="selection"
                scaleTo={0.97}
                borderRadius={10}
                onPress={() => handleTabPress(tab.id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[styles.tabPill, active && styles.tabPillActive]}>
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.tabText, active && styles.tabTextActive]}
                  numberOfLines={1}>
                  {tab.label}
                </Text>
              </HapticPressable>
            );
          })}
        </View>

        {/* Tab Body */}
        {activeTab === 'transcript' ? (
          <Animated.View
            entering={reduceMotion ? undefined : FadeIn.duration(220)}
            style={styles.bodyPad}>
            <Text maxFontSizeMultiplier={1.25} style={styles.sectionHeading}>
              {episode.transcript[0]?.section ?? 'Introduction'}
            </Text>

            <View style={styles.transcriptList}>
              {episode.transcript.map((cue, idx) => {
                const nextCue = episode.transcript[idx + 1];
                const isCueActive =
                  currentSec >= cue.timeSec &&
                  (!nextCue || currentSec < nextCue.timeSec);
                return (
                  <HapticPressable
                    key={cue.id}
                    haptic="selection"
                    scaleTo={0.99}
                    borderRadius={12}
                    onPress={() => seekTo(cue.timeSec)}
                    style={[styles.cueRow, isCueActive && styles.cueRowActive]}>
                    <Text maxFontSizeMultiplier={1.2} style={styles.cueTime}>
                      {cue.timestampLabel}
                    </Text>
                    <Text maxFontSizeMultiplier={1.3} style={styles.cueText}>
                      {cue.text}
                    </Text>
                  </HapticPressable>
                );
              })}
            </View>
          </Animated.View>
        ) : (
          <Animated.View
            entering={reduceMotion ? undefined : FadeInDown.duration(220)}
            style={styles.bodyPad}>
            <View style={styles.descHeaderRow}>
              <Text maxFontSizeMultiplier={1.25} style={styles.descTitle}>
                {episode.title}
              </Text>
              <AgeBadge label={episode.durationLabel} />
            </View>

            <View style={styles.hostRow}>
              <HostOverlayCard role={episode.hostRole} name={episode.hostName} />
            </View>

            <Text maxFontSizeMultiplier={1.3} style={styles.descCopy}>
              {episode.fullDescription}
            </Text>

            <Text maxFontSizeMultiplier={1.2} style={styles.takeawayHeading}>
              Key Takeaways
            </Text>
            <View style={styles.takeawayCard}>
              {episode.takeaways.map((point, index) => (
                <View key={index} style={styles.takeawayRow}>
                  <View style={styles.takeawayDot} />
                  <Text maxFontSizeMultiplier={1.3} style={styles.takeawayText}>
                    {point}
                  </Text>
                </View>
              ))}
            </View>

            <HapticPressable
              haptic="medium"
              scaleTo={0.97}
              borderRadius={14}
              onPress={() => {
                appToast.info('Opening Q&A Thread', 'Join the discussion with hosts and peers.');
                onOpenDiscussion();
              }}
              style={styles.discussionCta}>
              <Ionicons name="chatbubbles-outline" size={18} color="#FFFFFF" />
              <Text maxFontSizeMultiplier={1.2} style={styles.discussionCtaText}>
                Open Q&A Discussion
              </Text>
            </HapticPressable>
          </Animated.View>
        )}
      </Animated.ScrollView>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADREAD_PALETTE.lightCanvas,
    },
    scrollContent: {
      flexGrow: 1,
    },
    playerFrame: {
      height: 206,
      borderRadius: 16,
      overflow: 'hidden',
      marginTop: 14,
      position: 'relative',
      justifyContent: 'space-between',
      backgroundColor: '#111827',
    },
    playerFrameExpanded: {
      height: 280,
    },
    playerCover: {
      ...StyleSheet.absoluteFill,
    },
    playerTopOverlay: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingTop: 10,
    },
    timeBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
      backgroundColor: 'rgba(17, 24, 39, 0.55)',
    },
    timeBadgeText: {
      fontSize: 11,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
    expandBtn: {
      width: 30,
      height: 30,
      borderRadius: 8,
      backgroundColor: 'rgba(17, 24, 39, 0.45)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    centerControls: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 28,
    },
    skipIconBtn: {
      padding: 6,
    },
    playCircle: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: ADREAD_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: ADREAD_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 8,
      elevation: 4,
    },
    playerBottomArea: {
      paddingHorizontal: 14,
      paddingBottom: 12,
      gap: 10,
    },
    skipRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    jumpCircle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      backgroundColor: 'rgba(17, 24, 39, 0.48)',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.28)',
    },
    jumpText: {
      fontSize: 10,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
    scrubberWrap: {
      height: 16,
      justifyContent: 'center',
      position: 'relative',
    },
    scrubberTrack: {
      height: 4,
      borderRadius: 2,
      backgroundColor: 'rgba(255,255,255,0.38)',
      overflow: 'hidden',
    },
    scrubberFill: {
      height: '100%',
      backgroundColor: ADREAD_PALETTE.accentRed,
    },
    scrubberThumb: {
      position: 'absolute',
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: ADREAD_PALETTE.accentRed,
      borderWidth: 1.5,
      borderColor: '#FFFFFF',
    },
    tabContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 16,
      marginTop: 8,
      padding: 4,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      ...iosShadow(Shadows.card),
    },
    tabPill: {
      flex: 1,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tabPillActive: {
      backgroundColor: ADREAD_PALETTE.accentRed,
      shadowColor: ADREAD_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
      elevation: 3,
    },
    tabText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.medium,
      color: t.text,
    },
    tabTextActive: {
      color: '#FFFFFF',
      fontFamily: SwitzerFonts.bold,
    },
    bodyPad: {
      paddingHorizontal: 16,
      marginTop: 18,
    },
    sectionHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 17,
      color: t.text,
      marginBottom: 12,
    },
    transcriptList: {
      gap: 10,
    },
    cueRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 14,
      padding: 10,
      borderRadius: 12,
    },
    cueRowActive: {
      backgroundColor:
        t.scheme === 'dark'
          ? 'rgba(236, 32, 41, 0.14)'
          : 'rgba(255, 255, 255, 0.72)',
      borderWidth: 1,
      borderColor:
        t.scheme === 'dark'
          ? 'rgba(236, 32, 41, 0.28)'
          : 'rgba(236, 32, 41, 0.14)',
    },
    cueTime: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      color: ADREAD_PALETTE.accentRed,
      width: 48,
      paddingTop: 1,
    },
    cueText: {
      flex: 1,
      fontSize: 14,
      lineHeight: 20,
      color: t.textSecondary,
    },
    descHeaderRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 10,
      marginBottom: 10,
    },
    descTitle: {
      flex: 1,
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 20,
      lineHeight: 26,
      color: t.text,
    },
    hostRow: {
      alignSelf: 'flex-start',
      marginBottom: 12,
    },
    descCopy: {
      fontSize: 15,
      lineHeight: 22,
      color: t.textSecondary,
      marginBottom: 18,
    },
    takeawayHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      color: t.text,
      marginBottom: 10,
    },
    takeawayCard: {
      backgroundColor: t.surface,
      borderRadius: Radii.lg,
      padding: 14,
      borderWidth: 1,
      borderColor: t.border,
      gap: 10,
      marginBottom: 18,
    },
    takeawayRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    takeawayDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: ADREAD_PALETTE.accentRed,
      marginTop: 7,
    },
    takeawayText: {
      flex: 1,
      fontSize: 14,
      lineHeight: 20,
      color: t.textSecondary,
    },
    discussionCta: {
      height: 46,
      borderRadius: 14,
      backgroundColor: ADREAD_PALETTE.accentRed,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    discussionCtaText: {
      fontSize: 15,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
  });
