import React from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { iosShadow, BrandColors, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADMEET_PALETTE,
  AdMeetEvent,
  toggleSessionReminder,
  useAdMeetStore,
} from './adMeetData';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import Animated from 'react-native-reanimated';
import { AdMeetHeader } from './AdMeetHeader';
import {
  EventSummaryMiniCard,
  HOST_AVATAR,
  VERIFIED_BADGE,
} from './AdMeetParts';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface SessionLobbyViewProps {
  event: AdMeetEvent;
  onBack: () => void;
  onBuyTicket: () => void;
  onEnterLiveRoom: () => void;
  onOpenTickets: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 325:1978 — Session Info Card, Verified Host Profile, Notification Reminder Toggle, Buy Ticket / Join Room. */
export const SessionLobbyView: React.FC<SessionLobbyViewProps> = ({
  event,
  onBack,
  onBuyTicket,
  onEnterLiveRoom,
  onOpenTickets,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const sticky = useStickyBar(120);
  const insets = useSafeAreaInsets();
  const { remindersByEventId } = useAdMeetStore();

  const reminderOn = !!remindersByEventId[event.id];

  const handleToggleReminder = () => {
    Haptics.selectionAsync().catch(() => {});
    const next = toggleSessionReminder(event.id);
    appToast.info(
      next ? 'Session alert enabled' : 'Session alert paused',
      next
        ? `We'll notify you 15 minutes before ${event.title} begins.`
        : 'Reminder turned off for this session.',
    );
  };

  return (
    <View style={styles.root}>
      <StickyTopBar logo="admeet" sticky={sticky} title="AdMeet" onBack={onBack} onOpenMenu={onOpenMenu} />
      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE,
        }}>
        <AdMeetHeader
          showBackChevron
          onBack={onBack}
          onOpenMenu={onOpenMenu}
          onPressBrand={onPressBrand}
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          onPressRightPill={onOpenTickets}
          rightPillLabel="My Tickets">
          <EventSummaryMiniCard
            event={event}
            topBadge1={`${event.dateLabel} - ${event.timeLabel}`}
            topBadge2={event.tiers[0]?.priceLabel ?? event.priceLabel}
          />
        </AdMeetHeader>

        <View style={styles.bodyPad}>
          <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
            Host Profile
          </Text>

          <View style={styles.hostCard}>
            <Image
              source={HOST_AVATAR}
              style={styles.hostAvatar}
              contentFit="cover"
            />
            <View style={styles.hostTextCol}>
              <View style={styles.hostNameRow}>
                <Text maxFontSizeMultiplier={1.2} style={styles.hostName}>
                  {event.hostName}
                </Text>
                <View style={styles.verifiedChip}>
                  <Image
                    source={VERIFIED_BADGE}
                    style={styles.verifiedImg}
                    contentFit="contain"
                  />
                </View>
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.hostRole}>
                {event.hostRole}
              </Text>
            </View>
          </View>

          <View style={styles.reminderRow}>
            <View style={styles.reminderLeft}>
              <Ionicons
                name="notifications-outline"
                size={18}
                color={BrandColors.primary}
              />
              <Text maxFontSizeMultiplier={1.2} style={styles.reminderText}>
                Notify me before the session starts
              </Text>
            </View>
            <Switch
              value={reminderOn}
              onValueChange={handleToggleReminder}
              trackColor={{ false: theme.surfaceAlt, true: ADMEET_PALETTE.emeraldGreen }}
              thumbColor="#FFFFFF"
            />
          </View>

          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={16}
            onPress={onBuyTicket}
            style={styles.buyBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.buyBtnText}>
              Buy Ticket
            </Text>
          </HapticPressable>

          <HapticPressable
            haptic="light"
            scaleTo={0.97}
            borderRadius={16}
            onPress={onEnterLiveRoom}
            style={styles.liveRoomBtn}>
            <Ionicons name="videocam-outline" size={18} color={ADMEET_PALETTE.skyText} />
            <Text maxFontSizeMultiplier={1.2} style={styles.liveRoomText}>
              Join Live Session Room
            </Text>
          </HapticPressable>
        </View>
        <PoweredBy />
      </Animated.ScrollView>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADMEET_PALETTE.lightCanvas,
    },
    bodyPad: {
      paddingHorizontal: 16,
      marginTop: 8,
      gap: 14,
    },
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 21,
      color: t.text,
    },
    hostCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 14,
      borderRadius: 18,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 12,
      ...iosShadow(Shadows.card),
    },
    hostAvatar: {
      width: 58,
      height: 58,
      borderRadius: 14,
    },
    hostTextCol: {
      flex: 1,
      gap: 4,
    },
    hostNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    hostName: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 19,
      color: t.text,
    },
    verifiedChip: {
      width: 24,
      height: 24,
      borderRadius: 7,
      backgroundColor: t.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
    },
    verifiedImg: {
      width: 14,
      height: 14,
    },
    hostRole: {
      fontSize: 12,
      color: t.textSecondary,
    },
    reminderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 16,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 10,
      ...iosShadow(Shadows.card),
    },
    reminderLeft: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    reminderText: {
      fontSize: 14,
      color: t.text,
      fontFamily: SwitzerFonts.medium,
    },
    buyBtn: {
      minHeight: 50,
      borderRadius: 16,
      backgroundColor: ADMEET_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 6,
      shadowColor: ADMEET_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 10,
      elevation: 4,
    },
    buyBtnText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
    liveRoomBtn: {
      minHeight: 46,
      borderRadius: 14,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    liveRoomText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.bold,
      color: t.text,
    },
  });
