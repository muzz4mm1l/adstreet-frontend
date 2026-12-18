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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, iosShadow, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  AVAILABLE_CHAT_CONTACTS,
  CHAT_PALETTE,
  ChatConversation,
  createGroupConversation,
} from './chatData';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import Animated from 'react-native-reanimated';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const CHAT_AVATAR = require('@/assets/images/chat/chat-avatar.png');
const BRAND_EMBLEM = require('@/assets/images/splash-logo-clean.png');

interface CreateGroupChatViewProps {
  onBack: () => void;
  onCreatedGroup: (conversation: ChatConversation) => void;
  onPressBrand: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 338:3259 — Create Group Chat (Avatar upload, Group Name *, Removable member chips & Create CTA). */
export const CreateGroupChatView: React.FC<CreateGroupChatViewProps> = ({
  onBack,
  onCreatedGroup,
  onPressBrand,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  const [avatarUri, setAvatarUri] = useState<string | undefined>(undefined);
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([
    'Imran Sidat',
    'Zain Ali',
  ]);

  const handlePickPhoto = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        appToast.warning('Photo permission needed', 'Allow photo library access to upload a group image.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });
      if (!res.canceled && res.assets[0]?.uri) {
        setAvatarUri(res.assets[0].uri);
      }
    } catch {
      appToast.info('Picker unavailable', 'Using default group image.');
    }
  };

  const toggleMember = (name: string) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedMembers((prev) => {
      if (prev.includes(name)) {
        return prev.length > 1 ? prev.filter((m) => m !== name) : prev;
      }
      return [...prev, name];
    });
  };

  const handleCreate = () => {
    if (!groupName.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      appToast.warning('Group name required', 'Enter a group name before creating.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const created = createGroupConversation({
      groupName,
      members: selectedMembers,
      customAvatarUri: avatarUri,
    });
    appToast.success('Group chat created', `${created.title} is ready.`);
    onCreatedGroup(created);
  };

  const availableSuggestions = AVAILABLE_CHAT_CONTACTS.filter(
    (c) => !selectedMembers.includes(c),
  );

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StickyTopBar sticky={sticky} title="ADSTREET" onBack={onBack} />
      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, 12) + 4,
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE,
        }}>
        {/* TopNav */}
        <View style={styles.topBar}>
          <View style={styles.topLeftGroup}>
            <HapticPressable
              haptic="light"
              scaleTo={0.93}
              borderRadius={18}
              onPress={onBack}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Back to chats"
              style={styles.topCircleBtn}>
              <Ionicons name="chevron-back" size={18} color={theme.text} />
            </HapticPressable>

            <HapticPressable
              onPress={onPressBrand}
              accessibilityRole="button"
              accessibilityLabel="AdStreet Home"
              style={styles.brandBadge}>
              <View style={styles.brandPill}>
                <Text maxFontSizeMultiplier={1.2} style={styles.brandText}>
                  <Text style={styles.brandTextAd}>AD</Text>
                  <Text style={styles.brandTextStreet}>STREET</Text>
                </Text>
              </View>
              <Image
                source={BRAND_EMBLEM}
                style={styles.brandEmblem}
                contentFit="contain"
              />
            </HapticPressable>
          </View>

          <HapticPressable
            haptic="light"
            scaleTo={0.93}
            borderRadius={18}
            onPress={onOpenNotifications}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            style={styles.topCircleBtn}>
            <Ionicons name="notifications-outline" size={18} color={theme.text} />
            <View style={styles.bellUnreadDot} />
          </HapticPressable>
        </View>

        <Text maxFontSizeMultiplier={1.2} style={styles.pageTitle}>
          Create Group Chat
        </Text>

        {/* Photo Preview + Camera Upload Button */}
        <View style={styles.photoRow}>
          <Image
            source={avatarUri ? { uri: avatarUri } : CHAT_AVATAR}
            style={styles.photoPreview}
            contentFit="cover"
          />
          <HapticPressable
            haptic="light"
            scaleTo={0.94}
            borderRadius={10}
            onPress={handlePickPhoto}
            accessibilityRole="button"
            accessibilityLabel="Upload group photo"
            style={styles.cameraBtn}>
            <Ionicons name="camera-outline" size={18} color={BrandColors.primary} />
          </HapticPressable>
        </View>

        <TextInput
          value={groupName}
          onChangeText={setGroupName}
          placeholder="Group Name *"
          placeholderTextColor={theme.textMuted}
          style={styles.pillInput}
        />

        {/* Selected Member Chips */}
        <View style={styles.membersBox}>
          {selectedMembers.map((member) => (
            <View key={member} style={styles.memberChip}>
              <Image source={CHAT_AVATAR} style={styles.memberChipImg} contentFit="cover" />
              <Text maxFontSizeMultiplier={1.15} style={styles.memberChipName}>
                {member}
              </Text>
              <HapticPressable
                onPress={() => toggleMember(member)}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${member}`}>
                <Ionicons name="close" size={14} color={BrandColors.primary} />
              </HapticPressable>
            </View>
          ))}
        </View>

        {/* Quick-Add Suggestions */}
        {availableSuggestions.length > 0 && (
          <View style={styles.suggestionsSection}>
            <Text maxFontSizeMultiplier={1.2} style={styles.suggestionsLabel}>
              Add Members
            </Text>
            <View style={styles.suggestionsWrap}>
              {availableSuggestions.map((contact) => (
                <HapticPressable
                  key={contact}
                  haptic="selection"
                  scaleTo={0.96}
                  borderRadius={Radii.pill}
                  onPress={() => toggleMember(contact)}
                  style={styles.suggestionPill}>
                  <Ionicons name="add" size={14} color={BrandColors.primary} />
                  <Text maxFontSizeMultiplier={1.15} style={styles.suggestionText}>
                    {contact}
                  </Text>
                </HapticPressable>
              ))}
            </View>
          </View>
        )}

        <HapticPressable
          haptic="medium"
          scaleTo={0.97}
          borderRadius={16}
          onPress={handleCreate}
          accessibilityRole="button"
          accessibilityLabel="Create Group Chat"
          style={styles.createBtn}>
          <Text maxFontSizeMultiplier={1.2} style={styles.createBtnText}>
            Create
          </Text>
        </HapticPressable>
        <PoweredBy />
      </Animated.ScrollView>
    </KeyboardAvoidingView>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : CHAT_PALETTE.lightCanvas,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    topLeftGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    topCircleBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: t.scheme === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.75)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.92)',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      ...iosShadow(Shadows.card),
    },
    bellUnreadDot: {
      position: 'absolute',
      top: 5,
      end: 6,
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: CHAT_PALETTE.accentRed,
    },
    brandBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 28,
      paddingStart: 20,
    },
    brandEmblem: {
      position: 'absolute',
      start: 0,
      width: 24,
      height: 24,
      zIndex: 2,
    },
    brandPill: {
      backgroundColor: t.surface,
      borderRadius: 4,
      paddingStart: 10,
      paddingEnd: 8,
      minHeight: 22,
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: 'rgba(227, 30, 36, 0.25)',
    },
    brandText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.black,
      letterSpacing: 1.4,
    },
    brandTextAd: {
      color: t.text,
    },
    brandTextStreet: {
      color: BrandColors.primary,
    },
    pageTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 24,
      color: t.text,
      marginBottom: 16,
    },
    photoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 16,
    },
    photoPreview: {
      width: 82,
      height: 86,
      borderRadius: 16,
    },
    cameraBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
      ...iosShadow(Shadows.card),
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
      marginBottom: 12,
    },
    membersBox: {
      minHeight: 46,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      padding: 6,
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 14,
    },
    memberChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: Radii.pill,
      backgroundColor: t.primaryTint,
    },
    memberChipImg: {
      width: 22,
      height: 22,
      borderRadius: 11,
    },
    memberChipName: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    suggestionsSection: {
      gap: 8,
      marginBottom: 18,
    },
    suggestionsLabel: {
      fontSize: 13,
      fontFamily: SwitzerFonts.semibold,
      color: t.textSecondary,
    },
    suggestionsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    suggestionPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: Radii.pill,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
    },
    suggestionText: {
      fontSize: 13,
      fontFamily: SwitzerFonts.medium,
      color: t.text,
    },
    createBtn: {
      minHeight: 50,
      borderRadius: 16,
      backgroundColor: CHAT_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: CHAT_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 10,
      elevation: 4,
    },
    createBtnText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
  });
