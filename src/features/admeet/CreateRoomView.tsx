import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADMEET_PALETTE,
  AdMeetEvent,
  createLiveRoomEvent,
} from './adMeetData';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { AdMeetHeader } from './AdMeetHeader';
import { HOST_AVATAR } from './AdMeetParts';
import { SwitzerFonts } from '@/constants/typography';

const TIERS = ['Free Open Room', 'Ticketed VIP', 'Invite Only'] as const;

interface CreateRoomViewProps {
  onBack: () => void;
  onCreatedRoom: (event: AdMeetEvent) => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 332:2550 — Create Live Audio/Video Room Form. */
export const CreateRoomView: React.FC<CreateRoomViewProps> = ({
  onBack,
  onCreatedRoom,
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

  const [imageUri, setImageUri] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [hosts, setHosts] = useState<string[]>(['Imran Sidat', 'Zain Ali']);
  const [dateLabel, setDateLabel] = useState('Aug 30');
  const [roomTier, setRoomTier] = useState<string>('Free Open Room');
  const [tierMenuOpen, setTierMenuOpen] = useState(false);

  const handlePickImage = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        appToast.warning('Photo permission needed', 'Allow photo access to upload room artwork.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 10],
        quality: 0.85,
      });
      if (!res.canceled && res.assets[0]?.uri) {
        setImageUri(res.assets[0].uri);
      }
    } catch {
      appToast.info('Picker unavailable', 'Using default room banner.');
    }
  };

  const removeHost = (name: string) => {
    Haptics.selectionAsync().catch(() => {});
    setHosts((prev) => (prev.length > 1 ? prev.filter((h) => h !== name) : prev));
  };

  const handleCreate = () => {
    if (!title.trim() || !dateLabel.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      appToast.warning('Room title required', 'Enter a room topic and date before launching.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const roomEvent = createLiveRoomEvent({
      title: title.trim(),
      dateLabel: dateLabel.trim(),
      tier: roomTier,
      hosts,
      customCoverUri: imageUri,
    });
    appToast.success('Live room created', `Joining ${roomEvent.title} now.`);
    onCreatedRoom(roomEvent);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StickyTopBar logo="admeet" sticky={sticky} title="AdMeet" onBack={onBack} onOpenMenu={onOpenMenu} />
      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
          title="Create Room"
        />

        <View style={styles.formPad}>
          {/* Upload Cover Dropzone */}
          <HapticPressable
            haptic="light"
            scaleTo={0.985}
            borderRadius={18}
            onPress={handlePickImage}
            style={styles.uploadBox}>
            {imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={styles.uploadedImg}
                contentFit="cover"
              />
            ) : (
              <View style={styles.uploadPlaceholder}>
                <View style={styles.cameraIconTile}>
                  <Ionicons name="camera-outline" size={20} color={BrandColors.primary} />
                </View>
                <Text maxFontSizeMultiplier={1.2} style={styles.uploadHint}>
                  Upload an image
                </Text>
              </View>
            )}
          </HapticPressable>

          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Room Title *"
            placeholderTextColor={theme.textMuted}
            style={styles.pillInput}
          />

          {/* Co-hosts Chip Row */}
          <View style={styles.hostsBar}>
            {hosts.map((hostName) => (
              <View key={hostName} style={styles.hostChip}>
                <Image source={HOST_AVATAR} style={styles.hostChipImg} contentFit="cover" />
                <Text maxFontSizeMultiplier={1.15} style={styles.hostChipName}>
                  {hostName}
                </Text>
                <HapticPressable
                  onPress={() => removeHost(hostName)}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${hostName}`}>
                  <Ionicons name="close" size={14} color={BrandColors.primary} />
                </HapticPressable>
              </View>
            ))}
          </View>

          <View style={styles.dateRow}>
            <TextInput
              value={dateLabel}
              onChangeText={setDateLabel}
              placeholder="Date *"
              placeholderTextColor={theme.textMuted}
              style={styles.dateInner}
            />
            <Ionicons name="calendar-outline" size={18} color={BrandColors.primary} />
          </View>

          {/* Room Tier Selector */}
          <HapticPressable
            haptic="selection"
            scaleTo={0.99}
            borderRadius={Radii.pill}
            onPress={() => setTierMenuOpen((v) => !v)}
            style={styles.tierRow}>
            <Text maxFontSizeMultiplier={1.2} style={styles.tierText}>
              {roomTier}
            </Text>
            <Ionicons
              name={tierMenuOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={theme.textSecondary}
            />
          </HapticPressable>

          {tierMenuOpen && (
            <Animated.View
              entering={reduceMotion ? undefined : FadeInDown.duration(180)}
              style={styles.tierDropdown}>
              {TIERS.map((tierOpt) => {
                const active = roomTier === tierOpt;
                return (
                  <HapticPressable
                    key={tierOpt}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setRoomTier(tierOpt);
                      setTierMenuOpen(false);
                    }}
                    style={[styles.tierChip, active && styles.tierChipActive]}>
                    <Text
                      maxFontSizeMultiplier={1.2}
                      style={[styles.tierChipText, active && styles.tierChipTextActive]}>
                      {tierOpt}
                    </Text>
                  </HapticPressable>
                );
              })}
            </Animated.View>
          )}

          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={16}
            onPress={handleCreate}
            style={styles.createBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.createText}>
              Create Room
            </Text>
          </HapticPressable>
        </View>
        <PoweredBy />
      </Animated.ScrollView>
    </KeyboardAvoidingView>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADMEET_PALETTE.lightCanvas,
    },
    formPad: {
      paddingHorizontal: 16,
      gap: 12,
      marginTop: 2,
    },
    uploadBox: {
      height: 158,
      borderRadius: 18,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      ...iosShadow(Shadows.card),
    },
    uploadedImg: {
      width: '100%',
      height: '100%',
    },
    uploadPlaceholder: {
      alignItems: 'center',
      gap: 10,
    },
    cameraIconTile: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: t.surfaceAlt,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    uploadHint: {
      fontSize: 13,
      color: t.textSecondary,
    },
    pillInput: {
      minHeight: 46,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 16,
      fontSize: 14,
      color: t.text,
    },
    hostsBar: {
      minHeight: 46,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      padding: 6,
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    hostChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: Radii.pill,
      backgroundColor: t.primaryTint,
    },
    hostChipImg: {
      width: 22,
      height: 22,
      borderRadius: 11,
    },
    hostChipName: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 46,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 16,
      gap: 8,
    },
    dateInner: {
      flex: 1,
      fontSize: 14,
      color: t.text,
      paddingVertical: 0,
    },
    tierRow: {
      minHeight: 46,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    tierText: {
      fontSize: 14,
      color: t.text,
    },
    tierDropdown: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      padding: 10,
      borderRadius: 14,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
    },
    tierChip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: Radii.pill,
      backgroundColor: t.surfaceAlt,
      borderWidth: 1,
      borderColor: t.border,
    },
    tierChipActive: {
      backgroundColor: 'rgba(227, 30, 36, 0.10)',
      borderColor: BrandColors.primary,
    },
    tierChipText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: t.textSecondary,
    },
    tierChipTextActive: {
      color: BrandColors.primary,
    },
    createBtn: {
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
    createText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
  });
