import React, { memo, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { CenterModal } from '@/components/ui/CenterModal';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { iosShadow, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADMEET_PALETTE,
  AdMeetTicketPass,
  useAdMeetStore,
} from './adMeetData';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { AdMeetHeader } from './AdMeetHeader';
import {
  ADMEET_COVERS,
  EventDatePill,
  EventFormatBadge,
  EventLocationMeta,
  EventPricePill,
  QR_CODE_IMAGE,
} from './AdMeetParts';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

type TicketsSubTab = 'upcoming' | 'past';

const TicketPassCard = memo<{
  pass: AdMeetTicketPass;
  index: number;
  reduceMotion: boolean;
  onViewQr: (pass: AdMeetTicketPass) => void;
  onJoinSession: (eventId: string) => void;
}>(({ pass, index, reduceMotion, onViewQr, onJoinSession }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <Animated.View
      entering={
        reduceMotion
          ? undefined
          : FadeInDown.delay(Math.min(index * 45, 220)).duration(260)
      }
      style={styles.passCard}>
      <HapticPressable
        onPress={() => onJoinSession(pass.eventId)}>
        <Image
          source={ADMEET_COVERS[pass.coverVariant]}
          style={styles.passThumb}
          contentFit="cover"
        />
      </HapticPressable>

      <View style={styles.passCenter}>
        <View style={styles.topPills}>
          <EventDatePill label={pass.dateLabel} />
          <EventPricePill label={pass.tierName} />
        </View>
        <Text maxFontSizeMultiplier={1.2} style={styles.passTitle} numberOfLines={2}>
          {pass.eventTitle}
        </Text>
        <View style={styles.metaRow}>
          <EventFormatBadge label={pass.formatTag} />
          <EventLocationMeta city={pass.city} />
        </View>
      </View>

      <View style={styles.rightCol}>
        <HapticPressable
          haptic="light"
          scaleTo={0.95}
          borderRadius={10}
          onPress={() => onViewQr(pass)}
          accessibilityRole="button"
          accessibilityLabel={`View QR for ${pass.eventTitle}`}
          style={styles.qrBtn}>
          <Text maxFontSizeMultiplier={1.15} style={styles.qrBtnText}>
            View QR
          </Text>
        </HapticPressable>

        {pass.status === 'upcoming' && (
          <HapticPressable
            onPress={() => onJoinSession(pass.eventId)}
            style={styles.sessionLink}>
            <Text maxFontSizeMultiplier={1.15} style={styles.sessionLinkText}>
              Session Info
            </Text>
          </HapticPressable>
        )}
      </View>
    </Animated.View>
  );
});

interface MyTicketsViewProps {
  onBack: () => void;
  onOpenSessionInfo: (eventId: string) => void;
  onOpenCreateEvent: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 238:74 (My Tickets Upcoming/Past) & Figma 238:223 (Scan QR Code Modal). */
export const MyTicketsView: React.FC<MyTicketsViewProps> = ({
  onBack,
  onOpenSessionInfo,
  onOpenCreateEvent,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const sticky = useStickyBar(120);
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;
  const { tickets } = useAdMeetStore();

  const [subTab, setSubTab] = useState<TicketsSubTab>('upcoming');
  const [activePass, setActivePass] = useState<AdMeetTicketPass | null>(null);

  const visibleTickets = useMemo(
    () => tickets.filter((tk) => tk.status === subTab),
    [tickets, subTab],
  );

  const handleAddToCalendar = () => {
    if (!activePass) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const title = activePass.eventTitle;
    setActivePass(null);
    appToast.success(
      'Added to Calendar',
      `Reminder scheduled for ${title} (${activePass.dateLabel}).`,
    );
  };

  return (
    <View style={styles.root}>
      <StickyTopBar logo="admeet" sticky={sticky} title="AdMeet" onBack={onBack} onOpenMenu={onOpenMenu} />
      <Animated.FlatList ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        data={visibleTickets}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE,
        }}
        ListHeaderComponent={
          <AdMeetHeader
            showBackChevron
            onBack={onBack}
            onOpenMenu={onOpenMenu}
            onPressBrand={onPressBrand}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
            onPressRightPill={onOpenCreateEvent}
            rightPillLabel="Create Event"
            title="My Tickets"
            titleRight={
              <View style={styles.segTrack}>
                {(
                  [
                    { id: 'upcoming', label: 'Upcoming' },
                    { id: 'past', label: 'Past' },
                  ] as { id: TicketsSubTab; label: string }[]
                ).map((tItem) => {
                  const active = subTab === tItem.id;
                  return (
                    <HapticPressable
                      key={tItem.id}
                      haptic="selection"
                      scaleTo={0.96}
                      borderRadius={Radii.pill}
                      onPress={() => setSubTab(tItem.id)}
                      style={[styles.segPill, active && styles.segPillActive]}>
                      <Text
                        maxFontSizeMultiplier={1.15}
                        style={[styles.segText, active && styles.segTextActive]}>
                        {tItem.label}
                      </Text>
                    </HapticPressable>
                  );
                })}
              </View>
            }
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Ionicons name="ticket-outline" size={28} color={theme.textMuted} />
            <Text maxFontSizeMultiplier={1.2} style={styles.emptyTitle}>
              No {subTab} tickets yet
            </Text>
          </View>
        }
        ListFooterComponent={<PoweredBy />}
        renderItem={({ item, index }) => (
          <View style={styles.cardPad}>
            <TicketPassCard
              pass={item}
              index={index}
              reduceMotion={reduceMotion}
              onViewQr={setActivePass}
              onJoinSession={onOpenSessionInfo}
            />
          </View>
        )}
      />

      {/* Figma 238:223 — Scan QR Code Modal */}
      <CenterModal
        visible={!!activePass}
        onClose={() => setActivePass(null)}>
        {activePass && (
          <View style={styles.qrModalWrap}>
            <View style={styles.modalHeader}>
              <View style={{ width: 24 }} />
              <Text maxFontSizeMultiplier={1.2} style={styles.modalTitle}>
                Scan QR Code
              </Text>
              <HapticPressable
                onPress={() => setActivePass(null)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Close QR code">
                <Ionicons name="close" size={22} color={theme.textSecondary} />
              </HapticPressable>
            </View>

            <View style={styles.qrFrame}>
              <Image
                source={QR_CODE_IMAGE}
                style={styles.qrGraphic}
                contentFit="contain"
              />
            </View>

            <Text maxFontSizeMultiplier={1.2} style={styles.qrEventTitle}>
              {activePass.eventTitle}
            </Text>

            <View style={styles.qrMetaRow}>
              <EventDatePill label={activePass.dateLabel} />
              <EventFormatBadge label={activePass.formatTag} />
              <EventLocationMeta city={activePass.city} />
            </View>

            <HapticPressable
              haptic="medium"
              scaleTo={0.97}
              borderRadius={16}
              onPress={handleAddToCalendar}
              style={styles.calBtn}>
              <Text maxFontSizeMultiplier={1.2} style={styles.calBtnText}>
                Add to Calendar
              </Text>
            </HapticPressable>
          </View>
        )}
      </CenterModal>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADMEET_PALETTE.lightCanvas,
    },
    segTrack: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 3,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.8)',
      borderWidth: 1,
      borderColor: t.border,
      minWidth: 176,
    },
    segPill: {
      flex: 1,
      minHeight: 30,
      borderRadius: Radii.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segPillActive: {
      backgroundColor: ADMEET_PALETTE.accentRed,
    },
    segText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    segTextActive: {
      color: '#FFFFFF',
    },
    cardPad: {
      paddingHorizontal: 16,
      marginTop: 12,
    },
    passCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderRadius: 18,
      gap: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      ...iosShadow(Shadows.card),
    },
    passThumb: {
      width: 78,
      height: 82,
      borderRadius: 14,
    },
    passCenter: {
      flex: 1,
      gap: 6,
    },
    topPills: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 5,
    },
    passTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      lineHeight: 22,
      color: t.text,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    rightCol: {
      alignItems: 'flex-end',
      gap: 6,
    },
    qrBtn: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: ADMEET_PALETTE.accentRed,
    },
    qrBtnText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
    sessionLink: {
      paddingHorizontal: 4,
      paddingVertical: 2,
    },
    sessionLinkText: {
      fontSize: 11,
      fontFamily: SwitzerFonts.semibold,
      color: ADMEET_PALETTE.skyText,
    },
    emptyCard: {
      marginHorizontal: 16,
      marginTop: 16,
      padding: 24,
      borderRadius: 18,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      gap: 8,
    },
    emptyTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      color: t.text,
    },
    qrModalWrap: {
      alignItems: 'center',
      gap: 14,
    },
    modalHeader: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    modalTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      color: t.text,
    },
    qrFrame: {
      width: 210,
      height: 210,
      padding: 12,
      borderRadius: 18,
      backgroundColor: '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
      ...iosShadow(Shadows.card),
    },
    qrGraphic: {
      width: '100%',
      height: '100%',
    },
    qrEventTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 18,
      color: t.text,
      textAlign: 'center',
    },
    qrMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    calBtn: {
      width: '100%',
      minHeight: 48,
      borderRadius: 16,
      backgroundColor: ADMEET_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 4,
    },
    calBtnText: {
      fontSize: 15,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
  });
