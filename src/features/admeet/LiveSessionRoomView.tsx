import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { appToast } from '@/lib/toast';
import { ADMEET_PALETTE, AdMeetEvent } from './adMeetData';
import { HOST_AVATAR, LIVE_SPEAKER_IMAGE } from './AdMeetParts';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface LiveSessionRoomViewProps {
  event: AdMeetEvent;
  onLeave: () => void;
}

/** Figma 325:2121 — Full-screen Live Audio/Video Session Room with camera, mic & Leave Session. */
export const LiveSessionRoomView: React.FC<LiveSessionRoomViewProps> = ({
  event,
  onLeave,
}) => {
  const insets = useSafeAreaInsets();
  const [videoOn, setVideoOn] = useState(true);
  const [micOn, setMicOn] = useState(true);

  const handleToggleVideo = () => {
    Haptics.selectionAsync().catch(() => {});
    const next = !videoOn;
    setVideoOn(next);
    appToast.info(next ? 'Camera enabled' : 'Camera turned off');
  };

  const handleToggleMic = () => {
    Haptics.selectionAsync().catch(() => {});
    const next = !micOn;
    setMicOn(next);
    appToast.info(next ? 'Microphone live' : 'Microphone muted');
  };

  const handleLeave = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    appToast.info('Left live room', `Exited ${event.title}`);
    onLeave();
  };

  return (
    <View style={styles.root}>
      <Image
        source={
          event.customCoverUri ? { uri: event.customCoverUri } : LIVE_SPEAKER_IMAGE
        }
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />

      {/* Top Scrim + Header Metadata */}
      <LinearGradient
        colors={['rgba(0,0,0,0.62)', 'rgba(0,0,0,0)']}
        style={[styles.topScrim, { paddingTop: Math.max(insets.top, 16) + 14 }]}>
        <Text maxFontSizeMultiplier={1.2} style={styles.title} numberOfLines={2}>
          {event.title}
        </Text>

        <View style={styles.metaRow}>
          <View style={styles.avatarStack}>
            <Image source={HOST_AVATAR} style={styles.stackCircle} contentFit="cover" />
            <Image
              source={HOST_AVATAR}
              style={[styles.stackCircle, styles.stackOverlap]}
              contentFit="cover"
            />
            <Image
              source={HOST_AVATAR}
              style={[styles.stackCircle, styles.stackOverlap]}
              contentFit="cover"
            />
          </View>

          <Text maxFontSizeMultiplier={1.15} style={styles.hostListText} numberOfLines={2}>
            {event.hostName} & +2
          </Text>

          <View style={styles.categoryBadge}>
            <Text maxFontSizeMultiplier={1.15} style={styles.categoryBadgeText}>
              {event.formatTag}
            </Text>
          </View>

          <View style={styles.viewersBadge}>
            <Ionicons name="eye-outline" size={13} color="#FFFFFF" />
            <Text maxFontSizeMultiplier={1.15} style={styles.viewersText}>
              {event.viewerCount}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* Bottom Scrim + Docked Transport Bar */}
      <LinearGradient
        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.68)']}
        style={[
          styles.bottomScrim,
          { paddingBottom: Math.max(insets.bottom, 20) + 12 },
        ]}>
        <View style={styles.controlsRow}>
          <HapticPressable
            haptic="light"
            scaleTo={0.92}
            borderRadius={24}
            onPress={handleToggleVideo}
            accessibilityRole="button"
            accessibilityLabel={videoOn ? 'Turn camera off' : 'Turn camera on'}
            style={[styles.circleBtn, !videoOn && styles.mutedBtn]}>
            <Ionicons
              name={videoOn ? 'videocam' : 'videocam-off'}
              size={21}
              color={videoOn ? '#111827' : '#FFFFFF'}
            />
          </HapticPressable>

          <HapticPressable
            haptic="light"
            scaleTo={0.92}
            borderRadius={24}
            onPress={handleToggleMic}
            accessibilityRole="button"
            accessibilityLabel={micOn ? 'Mute microphone' : 'Unmute microphone'}
            style={[
              styles.circleBtn,
              micOn ? styles.micActiveBtn : styles.mutedBtn,
            ]}>
            <Ionicons
              name={micOn ? 'mic' : 'mic-off'}
              size={21}
              color="#FFFFFF"
            />
          </HapticPressable>

          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={16}
            onPress={handleLeave}
            accessibilityRole="button"
            accessibilityLabel="Leave Session"
            style={styles.leaveBtn}>
            <Ionicons name="call" size={18} color="#FFFFFF" style={{ transform: [{ rotate: '135deg' }] }} />
            <Text maxFontSizeMultiplier={1.2} style={styles.leaveBtnText}>
              Leave Session
            </Text>
          </HapticPressable>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0B0B0F',
    justifyContent: 'space-between',
  },
  topScrim: {
    paddingHorizontal: 16,
    paddingBottom: 42,
    gap: 14,
  },
  title: {
    fontFamily: SuisseFonts.worksMedium,
    fontSize: 24,
    lineHeight: 30,
    color: '#FFFFFF',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stackCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  stackOverlap: {
    marginStart: -10,
  },
  hostListText: {
    fontSize: 14,
    fontFamily: SwitzerFonts.semibold,
    color: '#FFFFFF',
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: 'rgba(14, 165, 233, 0.22)',
  },
  categoryBadgeText: {
    fontSize: 12,
    fontFamily: SwitzerFonts.semibold,
    color: '#38BDF8',
  },
  viewersBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  viewersText: {
    fontSize: 12,
    fontFamily: SwitzerFonts.semibold,
    color: '#FFFFFF',
  },
  bottomScrim: {
    paddingHorizontal: 16,
    paddingTop: 48,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  circleBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  micActiveBtn: {
    backgroundColor: ADMEET_PALETTE.skyText,
  },
  mutedBtn: {
    backgroundColor: 'rgba(31, 41, 55, 0.85)',
  },
  leaveBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: ADMEET_PALETTE.accentRed,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: ADMEET_PALETTE.accentRed,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 6,
  },
  leaveBtnText: {
    fontSize: 16,
    fontFamily: SwitzerFonts.bold,
    color: '#FFFFFF',
  },
});
