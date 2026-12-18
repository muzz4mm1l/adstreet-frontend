import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { Shadows, iosShadow } from '@/constants/theme';
import {
  CalendarPickerSheet,
  formatValidTillDate,
} from '@/features/jobpost/CalendarPickerSheet';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { ADLEAKS_PALETTE, AdLeaksArticle } from './adLeaksData';
import { AdLeaksHeader } from './AdLeaksHeader';
import { SwitzerFonts } from '@/constants/typography';

interface AdLeaksSubmitViewProps {
  onBack: () => void;
  onSubmitArticle: (article: AdLeaksArticle) => void;
  onOpenMenu?: () => void;
  onOpenProfile?: () => void;
  onPressBrand?: () => void;
  onOpenNotifications?: () => void;
}

type FocusedInput = 'title' | 'facebook' | 'linkedin' | 'twitter' | 'body' | null;

/** AdLeaks Submit Article screen (Figma 07 - AdLeaks - 03 / node 230:2745). */
export const AdLeaksSubmitView: React.FC<AdLeaksSubmitViewProps> = ({
  onBack,
  onSubmitArticle,
  onOpenMenu,
  onOpenProfile,
  onPressBrand,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const sticky = useStickyBar(150);
  const isDark = theme.scheme === 'dark';

  const [coverUri, setCoverUri] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => formatValidTillDate(new Date()));
  const [facebook, setFacebook] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [twitter, setTwitter] = useState('');
  const [body, setBody] = useState('');

  const [focusedField, setFocusedField] = useState<FocusedInput>(null);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const shakeX = useSharedValue(0);
  const formShakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    if (!reduceMotion) {
      shakeX.value = withSequence(
        withTiming(-8, { duration: 55 }),
        withTiming(8, { duration: 55 }),
        withTiming(-5, { duration: 50 }),
        withTiming(4, { duration: 50 }),
        withTiming(0, { duration: 50 }),
      );
    }
  };

  const handlePickImage = async () => {
    Haptics.selectionAsync().catch(() => {});
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        triggerError('Allow photo library access to upload a cover image.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.85,
      });
      if (!res.canceled && res.assets[0]?.uri) {
        setErrorMsg(null);
        setCoverUri(res.assets[0].uri);
      }
    } catch {
      triggerError('Unable to open photo picker on this device.');
    }
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      triggerError('Please enter an Article Title.');
      return;
    }
    if (!date.trim()) {
      triggerError('Please select a publication Date.');
      return;
    }
    if (!facebook.trim() && !linkedin.trim() && !twitter.trim()) {
      triggerError('Please add at least one social link (Facebook, LinkedIn, or Twitter).');
      return;
    }
    if (!body.trim()) {
      triggerError('Please add Body Content for your article.');
      return;
    }

    setErrorMsg(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

    const cleanBody = body.trim();
    const paragraphs = cleanBody
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const created: AdLeaksArticle = {
      id: `leak-${Date.now()}`,
      title: title.trim(),
      summary: cleanBody,
      paragraphs: paragraphs.length > 0 ? paragraphs : [cleanBody],
      categoryId: 'agency-news',
      tagLabel: 'Community',
      tagColor: ADLEAKS_PALETTE.orangeAccent,
      tagBg: ADLEAKS_PALETTE.orangeTint,
      timeAgo: 'Just now',
      author: 'Community Author',
      image: coverUri ? { uri: coverUri } : require('@/assets/images/leaks/top-story-cover.png'),
      socialLinks: {
        facebook: facebook.trim() || undefined,
        linkedin: linkedin.trim() || undefined,
        twitter: twitter.trim() || undefined,
      },
    };

    onSubmitArticle(created);
  };

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: isDark ? theme.canvas : ADLEAKS_PALETTE.lightCanvas },
      ]}>
      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Animated.ScrollView keyboardDismissMode="on-drag"
          ref={sticky.scrollRef}
          onScroll={sticky.onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE }}>
          <AdLeaksHeader
            onOpenMenu={onOpenMenu}
            onPressBrand={onPressBrand}
            onOpenNotifications={onOpenNotifications}
            showBackChevron
            onBack={onBack}>
            {/* Image Upload Dropzone */}
            <HapticPressable
              haptic="light"
              scaleTo={0.985}
              borderRadius={16}
              onPress={handlePickImage}
              accessibilityRole="button"
              accessibilityLabel={coverUri ? 'Change article cover image' : 'Upload an image'}
              style={styles.uploadZone}>
              {coverUri ? (
                <>
                  <Image
                    source={{ uri: coverUri }}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                  />
                  <View style={styles.uploadedBadge}>
                    <Ionicons name="camera-outline" size={16} color={ADLEAKS_PALETTE.accent} />
                    <Text maxFontSizeMultiplier={1.2} style={styles.uploadedBadgeText}>
                      Change Image
                    </Text>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.cameraIconBox}>
                    <Ionicons name="camera-outline" size={18} color={ADLEAKS_PALETTE.accent} />
                  </View>
                  <Text maxFontSizeMultiplier={1.25} style={styles.uploadLabel}>
                    Upload an image
                  </Text>
                </>
              )}
            </HapticPressable>
          </AdLeaksHeader>

          <Animated.View style={[styles.formStack, formShakeStyle]}>
            {/* 1. Article Title * */}
            <View
              style={[
                styles.pillField,
                focusedField === 'title' && styles.pillFieldFocused,
              ]}>
              <TextInput
                value={title}
                onChangeText={(text) => {
                  if (errorMsg) setErrorMsg(null);
                  setTitle(text);
                }}
                onFocus={() => setFocusedField('title')}
                onBlur={() => setFocusedField(null)}
                placeholder="Article Title *"
                placeholderTextColor={isDark ? theme.textMuted : ADLEAKS_PALETTE.placeholder}
                returnKeyType="next"
                autoComplete="off"
                style={styles.textInput}
                accessibilityLabel="Article Title"
              />
            </View>

            {/* 2. Date * */}
            <HapticPressable
              haptic="selection"
              scaleTo={0.99}
              borderRadius={50}
              onPress={() => setDatePickerOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Select article date"
              style={styles.pillField}>
              <Text style={[styles.pickerText, !date && styles.placeholderText]} numberOfLines={1}>
                {date || 'Date *'}
              </Text>
              <Ionicons name="calendar-outline" size={17} color={ADLEAKS_PALETTE.accent} />
            </HapticPressable>

            {/* 3. Facebook Link * */}
            <View
              style={[
                styles.pillField,
                focusedField === 'facebook' && styles.pillFieldFocused,
              ]}>
              <TextInput
                value={facebook}
                onChangeText={(text) => {
                  if (errorMsg) setErrorMsg(null);
                  setFacebook(text);
                }}
                onFocus={() => setFocusedField('facebook')}
                onBlur={() => setFocusedField(null)}
                placeholder="Facebook Link *"
                placeholderTextColor={isDark ? theme.textMuted : ADLEAKS_PALETTE.placeholder}
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="URL"
                returnKeyType="next"
                style={styles.textInput}
                accessibilityLabel="Facebook Link"
              />
            </View>

            {/* 4. LinkedIn Link * */}
            <View
              style={[
                styles.pillField,
                focusedField === 'linkedin' && styles.pillFieldFocused,
              ]}>
              <TextInput
                value={linkedin}
                onChangeText={(text) => {
                  if (errorMsg) setErrorMsg(null);
                  setLinkedin(text);
                }}
                onFocus={() => setFocusedField('linkedin')}
                onBlur={() => setFocusedField(null)}
                placeholder="LinkedIn Link *"
                placeholderTextColor={isDark ? theme.textMuted : ADLEAKS_PALETTE.placeholder}
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="URL"
                returnKeyType="next"
                style={styles.textInput}
                accessibilityLabel="LinkedIn Link"
              />
            </View>

            {/* 5. Twitter Link * */}
            <View
              style={[
                styles.pillField,
                focusedField === 'twitter' && styles.pillFieldFocused,
              ]}>
              <TextInput
                value={twitter}
                onChangeText={(text) => {
                  if (errorMsg) setErrorMsg(null);
                  setTwitter(text);
                }}
                onFocus={() => setFocusedField('twitter')}
                onBlur={() => setFocusedField(null)}
                placeholder="Twitter Link *"
                placeholderTextColor={isDark ? theme.textMuted : ADLEAKS_PALETTE.placeholder}
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="URL"
                returnKeyType="next"
                style={styles.textInput}
                accessibilityLabel="Twitter Link"
              />
            </View>

            {/* 6. Body Content * */}
            <View
              style={[
                styles.multilineField,
                focusedField === 'body' && styles.pillFieldFocused,
              ]}>
              <TextInput
                value={body}
                onChangeText={(text) => {
                  if (errorMsg) setErrorMsg(null);
                  setBody(text);
                }}
                onFocus={() => setFocusedField('body')}
                onBlur={() => setFocusedField(null)}
                placeholder="Body Content *"
                placeholderTextColor={isDark ? theme.textMuted : ADLEAKS_PALETTE.placeholder}
                multiline
                textAlignVertical="top"
                style={styles.multilineInput}
                accessibilityLabel="Article Body Content"
              />
            </View>

            {/* Inline Validation Error */}
            {errorMsg ? (
              <Animated.View
                entering={reduceMotion ? undefined : FadeInDown.duration(180)}
                style={styles.errorRow}>
                <Ionicons name="alert-circle" size={16} color={ADLEAKS_PALETTE.accent} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </Animated.View>
            ) : null}

            {/* Primary Submit CTA */}
            <HapticPressable
              haptic="none"
              scaleTo={0.97}
              borderRadius={16}
              onPress={handleSubmit}
              accessibilityRole="button"
              accessibilityLabel="Submit article"
              style={styles.submitBtn}>
              <Text maxFontSizeMultiplier={1.3} style={styles.submitBtnText}>
                Submit
              </Text>
            </HapticPressable>
          </Animated.View>
          <PoweredBy />
        </Animated.ScrollView>
      </KeyboardAvoidingView>
      <StickyTopBar logo="adleaks" sticky={sticky} title="Submit Article" onBack={onBack} />

      <CalendarPickerSheet
        visible={datePickerOpen}
        value={date}
        onSelect={(formatted) => {
          if (errorMsg) setErrorMsg(null);
          setDate(formatted);
        }}
        onClose={() => setDatePickerOpen(false)}
      />
    </View>
  );
};

const createStyles = (t: AppTheme) => {
  const isDark = t.scheme === 'dark';
  const ink = isDark ? t.text : ADLEAKS_PALETTE.ink;
  const fieldBg = isDark ? t.surface : 'rgba(255, 255, 255, 0.56)';
  const fieldBorder = isDark ? t.border : ADLEAKS_PALETTE.inputBorder;

  return StyleSheet.create({
    root: {
      flex: 1,
    },
    flexOne: {
      flex: 1,
    },
    uploadZone: {
      minHeight: 178,
      borderRadius: 16,
      backgroundColor: isDark ? t.surface : 'rgba(255, 255, 255, 0.25)',
      borderWidth: 1,
      borderColor: fieldBorder,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      overflow: 'hidden',
    },
    cameraIconBox: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: isDark ? t.surfaceAlt : 'rgba(255, 255, 255, 0.65)',
      borderWidth: 1,
      borderColor: fieldBorder,
      alignItems: 'center',
      justifyContent: 'center',
      ...iosShadow(Shadows.card),
    },
    uploadLabel: {
      fontSize: 12,
      color: isDark ? t.textSecondary : ADLEAKS_PALETTE.muted,
    },
    uploadedBadge: {
      position: 'absolute',
      bottom: 12,
      end: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 12,
      backgroundColor: isDark ? t.surface : 'rgba(255, 255, 255, 0.92)',
      ...iosShadow(Shadows.card),
    },
    uploadedBadgeText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: ink,
    },
    formStack: {
      paddingHorizontal: 16,
      paddingTop: 8,
      gap: 10,
    },
    pillField: {
      minHeight: 50,
      borderRadius: 50,
      borderWidth: 1,
      borderColor: fieldBorder,
      backgroundColor: fieldBg,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    pillFieldFocused: {
      borderColor: ADLEAKS_PALETTE.accent,
    },
    textInput: {
      flex: 1,
      fontSize: 16,
      color: ink,
      paddingVertical: 0,
    },
    pickerText: {
      flex: 1,
      fontSize: 16,
      color: ink,
    },
    placeholderText: {
      color: isDark ? t.textMuted : ADLEAKS_PALETTE.placeholder,
    },
    multilineField: {
      minHeight: 92,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: fieldBorder,
      backgroundColor: fieldBg,
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    multilineInput: {
      minHeight: 64,
      fontSize: 16,
      color: ink,
      paddingVertical: 0,
    },
    errorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 4,
      marginTop: 2,
    },
    errorText: {
      fontSize: 13,
      color: ADLEAKS_PALETTE.accent,
      fontFamily: SwitzerFonts.medium,
      flex: 1,
    },
    submitBtn: {
      minHeight: 56,
      borderRadius: 16,
      backgroundColor: ADLEAKS_PALETTE.accent,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 4,
      shadowColor: ADLEAKS_PALETTE.accent,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 10,
      elevation: 6,
    },
    submitBtnText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontFamily: SwitzerFonts.semibold,
    },
  });
};
