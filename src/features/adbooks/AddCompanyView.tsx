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
import { iosShadow, BrandColors, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADBOOKS_PALETTE,
  AdBooksCompany,
  addCompanyListing,
} from './adBooksData';
import { AdBooksHeader } from './AdBooksHeader';
import { GURU_IMRAN_PHOTO } from './AdBooksParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import Animated from 'react-native-reanimated';
import { SwitzerFonts } from '@/constants/typography';

const DIAL_CODES = ['+92', '+971', '+44', '+1'] as const;

interface AddCompanyViewProps {
  onBack: () => void;
  onCreated: (company: AdBooksCompany) => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 223:767 — Add Company Listing Form with photo picker, dial code & validation. */
export const AddCompanyView: React.FC<AddCompanyViewProps> = ({
  onBack,
  onCreated,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
  const [companyTitle, setCompanyTitle] = useState('');
  const [fullName, setFullName] = useState('');
  const [dialIndex, setDialIndex] = useState(0);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  const dialCode = DIAL_CODES[dialIndex];

  const handlePickPhoto = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        appToast.warning('Photo permission needed', 'Allow photo library access to pick a company logo.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });
      if (!res.canceled && res.assets[0]?.uri) {
        setPhotoUri(res.assets[0].uri);
      }
    } catch {
      appToast.info('Picker unavailable', 'Using default company preview image.');
    }
  };

  const handleSubmit = () => {
    if (!companyTitle.trim() || !fullName.trim() || !email.trim() || !address.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      appToast.warning('Missing details', 'Please fill Company Title, Full Name, Email, and Address.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const created = addCompanyListing({
      title: companyTitle,
      contactName: fullName,
      phone: `${dialCode} ${phone.trim() || '334-524789'}`,
      email,
      address,
      customPhotoUri: photoUri,
    });
    appToast.success('Company added', `${created.name} is now listed in AdBooks.`);
    onCreated(created);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StickyTopBar logo="adbooks" sticky={sticky} title="adbooks" onBack={onBack} onOpenMenu={onOpenMenu} />
      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE,
        }}>
        <AdBooksHeader
          showBadge
          showBackChevron
          onBack={onBack}
          onOpenMenu={onOpenMenu}
          onPressBrand={onPressBrand}
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          onPressAddCompany={() => {}}
          title="Add Company"
        />

        <View style={styles.formPad}>
          {/* Avatar + Camera Picker Row */}
          <View style={styles.photoRow}>
            <Image
              source={photoUri ? { uri: photoUri } : GURU_IMRAN_PHOTO}
              style={styles.photoPreview}
              contentFit="cover"
            />
            <HapticPressable
              haptic="light"
              scaleTo={0.94}
              borderRadius={10}
              onPress={handlePickPhoto}
              accessibilityRole="button"
              accessibilityLabel="Upload company photo"
              style={styles.cameraBtn}>
              <Ionicons name="camera-outline" size={18} color={BrandColors.primary} />
            </HapticPressable>
          </View>

          <TextInput
            value={companyTitle}
            onChangeText={setCompanyTitle}
            placeholder="Company Title *"
            placeholderTextColor={theme.textMuted}
            style={styles.pillInput}
          />

          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Full Name *"
            placeholderTextColor={theme.textMuted}
            style={styles.pillInput}
          />

          <View style={styles.phoneRow}>
            <HapticPressable
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setDialIndex((i) => (i + 1) % DIAL_CODES.length);
              }}
              accessibilityRole="button"
              accessibilityLabel="Change country code"
              style={styles.dialPill}>
              <View style={styles.flagDot}>
                <Ionicons name="globe-outline" size={13} color="#FFFFFF" />
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.dialText}>
                {dialCode}
              </Text>
              <Ionicons name="chevron-down" size={14} color={theme.textSecondary} />
            </HapticPressable>

            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="334-524789"
              placeholderTextColor={theme.textMuted}
              keyboardType="phone-pad"
              style={[styles.pillInput, styles.phoneInput]}
            />
          </View>

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email Address *"
            placeholderTextColor={theme.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.pillInput}
          />

          <TextInput
            value={address}
            onChangeText={setAddress}
            placeholder="Address *"
            placeholderTextColor={theme.textMuted}
            multiline
            style={[styles.pillInput, styles.addressArea]}
          />

          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={16}
            onPress={handleSubmit}
            accessibilityRole="button"
            accessibilityLabel="Submit company"
            style={styles.submitBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.submitText}>
              Submit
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
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADBOOKS_PALETTE.lightCanvas,
    },
    formPad: {
      paddingHorizontal: 16,
      gap: 12,
      marginTop: 4,
    },
    photoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 4,
    },
    photoPreview: {
      width: 78,
      height: 82,
      borderRadius: 16,
    },
    cameraBtn: {
      width: 34,
      height: 34,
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
      fontSize: 15,
      color: t.text,
    },
    phoneRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    dialPill: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 46,
      paddingHorizontal: 12,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 6,
    },
    flagDot: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: '#059669',
      alignItems: 'center',
      justifyContent: 'center',
    },
    dialText: {
      fontSize: 15,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    phoneInput: {
      flex: 1,
    },
    addressArea: {
      minHeight: 92,
      borderRadius: 16,
      paddingTop: 12,
      textAlignVertical: 'top',
    },
    submitBtn: {
      minHeight: 50,
      borderRadius: 16,
      backgroundColor: ADBOOKS_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 6,
      shadowColor: ADBOOKS_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 10,
      elevation: 4,
    },
    submitText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
  });
