import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StyleSheet,
  View,
  Alert, Linking,
} from 'react-native';
import { Text, TextInput, AnimatedText } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { ProfileShowcase, SOCIAL_BRAND } from './ProfileShowcase';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Radii, Shadows } from '@/constants/theme';
import { AvatarPickerSheet } from '@/features/auth/AvatarPickerSheet';
import { AvatarCropper } from '@/features/auth/AvatarCropper';
import { AvatarImage, prepareSourceImage } from '@/features/auth/avatarImage';
import {
  PortfolioAttachment,
  UploadPortfolioModal,
} from '@/features/auth/UploadPortfolioModal';
import {
  AccountPortfolioItem,
  AccountServiceItem,
  ProfileVisibility,
  SocialLinkItem,
  updateAccountProfile,
  useAccountState,
} from '@/store/account';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { appToast } from '@/lib/toast';
import { AccountProfileHeader } from './AccountProfileHeader';
import { SwitzerFonts } from '@/constants/typography';

const BIO_MAX = 280;
const DEFAULT_AVATAR = require('@/assets/images/account/profile-avatar.png');
const PORTFOLIO_BUNDLED = {
  thumb: require('@/assets/images/account/portfolio-thumb.png'),
  sample1: require('@/assets/images/portfolio-sample-1.png'),
  sample2: require('@/assets/images/portfolio-sample-2.png'),
};

const COUNTRIES = [
  { name: 'Pakistan', city: 'Karachi', flag: '🇵🇰' },
  { name: 'United Arab Emirates', city: 'Dubai', flag: '🇦🇪' },
  { name: 'Saudi Arabia', city: 'Riyadh', flag: '🇸🇦' },
  { name: 'United Kingdom', city: 'London', flag: '🇬🇧' },
];

const CATEGORIES = [
  'Designing',
  'Content Creators',
  'PR Agencies',
  'Architecture + Design',
  'Digital Marketing',
  'AI Campaigns',
];

const SUGGESTED_SKILLS = [
  'Design',
  'Prototype',
  'Branding',
  'Motion',
  'Copywriting',
  'Social Ads',
  'Figma',
];

interface EditProfileViewProps {
  onBack: () => void;
  onSaved: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 278:2850 — Edit Profile form with avatar picker, skills chips & portfolio upload. */
export const EditProfileView: React.FC<EditProfileViewProps> = ({
  onBack,
  onSaved,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const account = useAccountState();

  const [avatarUri, setAvatarUri] = useState<string | null>(account.avatarUri);
  const [name, setName] = useState(account.name);
  const [bio, setBio] = useState(account.bio);
  const [country, setCountry] = useState(account.country);
  const [city, setCity] = useState(account.city);
  const [category, setCategory] = useState(account.category);
  const [skills, setSkills] = useState<string[]>(account.skills);
  const [skillInput, setSkillInput] = useState('');
  const [portfolio, setPortfolio] = useState<AccountPortfolioItem[]>(account.portfolio);
  const [socials, setSocials] = useState<SocialLinkItem[]>(account.socials);
  const [visibility, setVisibility] = useState<ProfileVisibility>(account.profileVisibility);
  const [services, setServices] = useState<AccountServiceItem[]>(account.services ?? []);
  const [serviceSheetOpen, setServiceSheetOpen] = useState(false);
  const [svcTitle, setSvcTitle] = useState('');
  const [svcDesc, setSvcDesc] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  const [avatarSheetOpen, setAvatarSheetOpen] = useState(false);
  // Same flow as sign-up: pick -> crop (AvatarCropper). `avatarSource` is the uncropped original.
  const [avatarSource, setAvatarSource] = useState<AvatarImage | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [cropSession, setCropSession] = useState(0);
  const [countrySheetOpen, setCountrySheetOpen] = useState(false);
  const [categorySheetOpen, setCategorySheetOpen] = useState(false);
  const [skillsSheetOpen, setSkillsSheetOpen] = useState(false);
  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);

  // The system picker/camera can't present while the sheet is still animating away: launching it
  // right after closing the sheet freezes the app (iOS) or never returns (Android).
  const afterSheetCloses = (action: () => Promise<void>) => {
    setAvatarSheetOpen(false);
    setTimeout(() => {
      void action();
    }, 380);
  };

  const openCropper = (image: AvatarImage) => {
    setAvatarSource(image);
    setCropSession((n) => n + 1);
    setCropOpen(true);
  };

  const cropPickedAsset = async (asset: ImagePicker.ImagePickerAsset) => {
    try {
      const prepared = await prepareSourceImage({
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
      });
      openCropper(prepared);
    } catch {
      Alert.alert('Photo unavailable', "We couldn't open that photo. Please try another one.");
    }
  };

  const pickImageFromLibrary = () =>
    afterSheetCloses(async () => {
      try {
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: 'images',
          allowsEditing: false,
          quality: 1,
        });
        if (!res.canceled && res.assets[0]) await cropPickedAsset(res.assets[0]);
      } catch {
        Alert.alert('Photos unavailable', "We couldn't open your photo library.");
      }
    });

  const takePhotoWithCamera = () =>
    afterSheetCloses(async () => {
      try {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          Alert.alert(
            'Camera access needed',
            'Allow camera access in Settings to take a profile photo.',
            [
              { text: 'Not now', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() },
            ],
          );
          return;
        }
        const res = await ImagePicker.launchCameraAsync({
          mediaTypes: 'images',
          allowsEditing: false,
          quality: 1,
        });
        if (!res.canceled && res.assets[0]) await cropPickedAsset(res.assets[0]);
      } catch {
        Alert.alert('Camera unavailable', "We couldn't open the camera on this device.");
      }
    });

  const adjustCurrentPhoto = () => {
    if (!avatarSource) {
      pickImageFromLibrary();
      return;
    }
    afterSheetCloses(async () => openCropper(avatarSource));
  };

  const handleCropDone = (result: AvatarImage, croppedFrom: AvatarImage) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setAvatarUri(result.uri);
    setAvatarSource(croppedFrom);
    setCropOpen(false);
  };

  const handleRemoveSkill = (target: string) => {
    Haptics.selectionAsync().catch(() => {});
    setSkills((prev) => prev.filter((s) => s !== target));
  };

  const handleAddSkill = (value: string) => {
    const clean = value.trim();
    if (!clean) return;
    if (!skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      Haptics.selectionAsync().catch(() => {});
      setSkills((prev) => [...prev, clean]);
    }
    setSkillInput('');
  };

  const handleUploadPortfolio = (attachments: PortfolioAttachment[], caption: string) => {
    const mapped: AccountPortfolioItem[] = attachments.map((a, idx) => ({
      id: `port-${Date.now()}-${idx}`,
      title: caption.trim() || a.title || 'Portfolio Item',
      bundledAsset: idx % 2 === 0 ? 'sample1' : 'sample2',
    }));
    if (mapped.length > 0) {
      setPortfolio((prev) => [...prev, ...mapped]);
    }
    setPortfolioModalOpen(false);
  };

  const handleRemovePortfolio = (id: string) => {
    Haptics.selectionAsync().catch(() => {});
    setPortfolio((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAddService = () => {
    const title = svcTitle.trim();
    if (!title) return;
    Haptics.selectionAsync().catch(() => {});
    setServices((prev) => [
      ...prev,
      { id: `svc-${Date.now()}`, title, description: svcDesc.trim() },
    ]);
    setSvcTitle('');
    setSvcDesc('');
    setServiceSheetOpen(false);
  };

  const handleRemoveService = (id: string) => {
    Haptics.selectionAsync().catch(() => {});
    setServices((prev) => prev.filter((x) => x.id !== id));
  };

  const handleSave = () => {
    const cleanName = name.trim();
    if (!cleanName) {
      setNameError('Please enter your display name.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }
    setNameError(null);
    updateAccountProfile({
      avatarUri,
      name: cleanName,
      bio: bio.trim() || account.bio,
      country,
      city,
      category,
      skills,
      portfolio,
      services,
      socials: socials.map((x) => ({ ...x, url: x.url.trim() })),
      profileVisibility: visibility,
    });
    appToast.success('Profile updated', 'Your public profile details are now live.');
    onSaved();
  };

  const activeCountryFlag = COUNTRIES.find((c) => c.name === country)?.flag ?? '🌐';

  const sticky = useStickyBar(160);

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Animated.ScrollView keyboardDismissMode="on-drag"
          ref={sticky.scrollRef}
          onScroll={sticky.onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
          ]}>
          {/* Header scrolls away with the page; the slim sticky bar takes over (like the other pages) */}
          <View style={styles.headerBleed}>
            <AccountProfileHeader
              compact
              rightAction="none"
              onBack={onBack}
              onOpenMenu={onOpenMenu}
              onOpenSearch={onOpenSearch}
              onOpenNotifications={onOpenNotifications}
            />
          </View>

          {/* Avatar + Square Edit Trigger */}
          <View style={styles.avatarRow}>
            <Image
              source={avatarUri ? { uri: avatarUri } : DEFAULT_AVATAR}
              style={styles.avatarPreview}
              contentFit="cover"
            />
            <HapticPressable
              haptic="light"
              scaleTo={0.94}
              borderRadius={12}
              hitSlop={6}
              onPress={() => setAvatarSheetOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
              style={styles.avatarEditBtn}>
              <Ionicons name="pencil-outline" size={18} color={theme.text} />
            </HapticPressable>
            <HapticPressable
              haptic="selection"
              scaleTo={0.96}
              borderRadius={Radii.pill}
              hitSlop={6}
              onPress={() => setVisibility((v) => (v === 'public' ? 'connections' : 'public'))}
              accessibilityRole="button"
              accessibilityLabel={`Profile visibility: ${visibility === 'public' ? 'Public' : 'Connections only'}. Tap to change.`}
              style={styles.visPill}>
              <Ionicons
                name={visibility === 'public' ? 'globe-outline' : 'people-outline'}
                size={16}
                color={BrandColors.primary}
              />
              <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={styles.visPillText}>
                {visibility === 'public' ? 'Public' : 'Connections'}
              </Text>
            </HapticPressable>
          </View>

          <View style={styles.fieldsStack}>
            {/* Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Full Name</Text>
              <TextInput
                value={name}
                onChangeText={(txt) => {
                  setName(txt);
                  if (nameError) setNameError(null);
                }}
                placeholder="Your name"
                placeholderTextColor={theme.textMuted}
                textContentType="name"
                autoComplete="name"
                returnKeyType="next"
                style={[styles.pillInput, nameError && styles.pillInputError]}
              />
              {nameError && (
                <AnimatedText entering={FadeInDown.duration(180)} style={styles.errorText}>
                  {nameError}
                </AnimatedText>
              )}
            </View>

            {/* Bio */}
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.fieldLabel}>Bio</Text>
                <Text style={styles.counterText}>
                  {bio.length}/{BIO_MAX}
                </Text>
              </View>
              <TextInput
                value={bio}
                onChangeText={setBio}
                placeholder="Write a short bio"
                placeholderTextColor={theme.textMuted}
                multiline
                maxLength={BIO_MAX}
                textAlignVertical="top"
                style={styles.bioInput}
              />
            </View>

            {/* Country selector */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Country</Text>
              <HapticPressable
                haptic="selection"
                scaleTo={0.985}
                borderRadius={Radii.pill}
                onPress={() => setCountrySheetOpen(true)}
                accessibilityRole="button"
                accessibilityLabel={`Country: ${country}`}
                style={styles.selectorRow}>
                <View style={styles.selectorLead}>
                  <Text style={styles.flagText}>{activeCountryFlag}</Text>
                  <Text style={styles.selectorValue} numberOfLines={2}>
                    {country}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={16} color={theme.textSecondary} />
              </HapticPressable>
            </View>

            {/* City */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>City</Text>
              <TextInput
                value={city}
                onChangeText={setCity}
                placeholder="Your city"
                placeholderTextColor={theme.textMuted}
                autoComplete="off"
                returnKeyType="done"
                style={styles.pillInput}
              />
            </View>

            {/* Category selector */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Category</Text>
              <HapticPressable
                haptic="selection"
                scaleTo={0.985}
                borderRadius={Radii.pill}
                onPress={() => setCategorySheetOpen(true)}
                accessibilityRole="button"
                accessibilityLabel={`Category: ${category}`}
                style={styles.selectorRow}>
                <Text style={styles.selectorValue} numberOfLines={2}>
                  {category}
                </Text>
                <Ionicons name="chevron-down" size={16} color={theme.textSecondary} />
              </HapticPressable>
            </View>

            {/* Skills Chips + Select Skills */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Skills</Text>
              <View style={styles.skillsContainer}>
                {skills.map((skill) => (
                  <HapticPressable
                    key={skill}
                    haptic="selection"
                    scaleTo={0.95}
                    borderRadius={Radii.pill}
                    onPress={() => handleRemoveSkill(skill)}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove skill ${skill}`}
                    style={styles.skillPill}>
                    <Text style={styles.skillPillText} numberOfLines={1}>
                      {skill}
                    </Text>
                    <Ionicons name="close" size={13} color={theme.text} />
                  </HapticPressable>
                ))}

                <HapticPressable
                  haptic="selection"
                  scaleTo={0.97}
                  borderRadius={Radii.pill}
                  onPress={() => setSkillsSheetOpen(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Select Skills"
                  style={styles.addSkillTrigger}>
                  <Text style={styles.addSkillPlaceholder} numberOfLines={1}>
                    {skills.length === 0 ? 'Select Skills' : '+ Add more'}
                  </Text>
                </HapticPressable>
              </View>
            </View>

            {/* Social links */}
            {socials.map((soc) => {
              const brand = SOCIAL_BRAND[soc.id];
              return (
                <View key={soc.id} style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>{soc.label}</Text>
                  <View style={styles.socialInputRow}>
                    <Ionicons name={brand.icon} size={20} color={brand.color} />
                    <TextInput
                      value={soc.url}
                      onChangeText={(txt) =>
                        setSocials((prev) => prev.map((x) => (x.id === soc.id ? { ...x, url: txt } : x)))
                      }
                      placeholder={`${soc.label} profile link`}
                      placeholderTextColor={theme.textMuted}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                      returnKeyType="done"
                      style={styles.socialInput}
                    />
                  </View>
                </View>
              );
            })}
          </View>

          {/* About / Services / Activity / Reviews sections (reflect the edits above live) */}
          <View style={styles.showcaseWrap}>
            <ProfileShowcase
              portfolio={portfolio}
              services={services}
              onAddService={() => setServiceSheetOpen(true)}
              onRemoveService={handleRemoveService}
              onAddPortfolio={() => setPortfolioModalOpen(true)}
              onRemovePortfolio={handleRemovePortfolio}
              category={category}
              city={city}
              country={country}
            />
          </View>

          <HapticPressable
            haptic="medium"
            scaleTo={0.98}
            borderRadius={Radii.lg}
            onPress={handleSave}
            accessibilityRole="button"
            accessibilityLabel="Save profile changes"
            style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Save</Text>
          </HapticPressable>
          <PoweredBy />
        </Animated.ScrollView>
      </KeyboardAvoidingView>
      <StickyTopBar sticky={sticky} title="Edit Profile" logo="adstreet" onBack={onBack} />

      {/* Avatar Picker Sheet */}
      <AvatarPickerSheet
        visible={avatarSheetOpen}
        hasPhoto={!!avatarUri}
        onClose={() => setAvatarSheetOpen(false)}
        onTakePhoto={takePhotoWithCamera}
        onChooseLibrary={pickImageFromLibrary}
        onAdjustCurrent={adjustCurrentPhoto}
        onRemove={() => {
          setAvatarSheetOpen(false);
          setAvatarUri(null);
          setAvatarSource(null);
        }}
      />

      {avatarSource && (
        <AvatarCropper
          key={cropSession}
          visible={cropOpen}
          image={avatarSource}
          shape="square"
          onCancel={() => setCropOpen(false)}
          onDone={handleCropDone}
        />
      )}

      {/* Country Selector Sheet */}
      <BottomSheet visible={countrySheetOpen} onClose={() => setCountrySheetOpen(false)}>
        <Text style={styles.sheetTitle}>Select Country</Text>
        <View style={styles.sheetList}>
          {COUNTRIES.map((c) => {
            const active = c.name === country;
            return (
              <HapticPressable
                key={c.name}
                haptic="selection"
                borderRadius={12}
                onPress={() => {
                  setCountry(c.name);
                  setCity(c.city);
                  setCountrySheetOpen(false);
                }}
                style={[styles.sheetRow, active && styles.sheetRowActive]}>
                <Text style={styles.sheetFlag}>{c.flag}</Text>
                <Text style={[styles.sheetRowText, active && styles.sheetRowTextActive]}>
                  {c.name} ({c.city})
                </Text>
                {active && <Ionicons name="checkmark" size={18} color={BrandColors.primary} />}
              </HapticPressable>
            );
          })}
        </View>
      </BottomSheet>

      {/* Category Selector Sheet */}
      <BottomSheet visible={categorySheetOpen} onClose={() => setCategorySheetOpen(false)}>
        <Text style={styles.sheetTitle}>Select Category</Text>
        <View style={styles.sheetList}>
          {CATEGORIES.map((cat) => {
            const active = cat === category;
            return (
              <HapticPressable
                key={cat}
                haptic="selection"
                borderRadius={12}
                onPress={() => {
                  setCategory(cat);
                  setCategorySheetOpen(false);
                }}
                style={[styles.sheetRow, active && styles.sheetRowActive]}>
                <Text style={[styles.sheetRowText, active && styles.sheetRowTextActive]}>
                  {cat}
                </Text>
                {active && <Ionicons name="checkmark" size={18} color={BrandColors.primary} />}
              </HapticPressable>
            );
          })}
        </View>
      </BottomSheet>

      {/* Add Service Sheet */}
      <BottomSheet visible={serviceSheetOpen} onClose={() => setServiceSheetOpen(false)}>
        <Text style={styles.sheetTitle}>Add Service</Text>
        <TextInput
          value={svcTitle}
          onChangeText={setSvcTitle}
          placeholder="Service name, e.g. Brand Identity"
          placeholderTextColor={theme.textMuted}
          returnKeyType="next"
          style={styles.pillInput}
        />
        <TextInput
          value={svcDesc}
          onChangeText={setSvcDesc}
          placeholder="Describe what you offer"
          placeholderTextColor={theme.textMuted}
          multiline
          textAlignVertical="top"
          style={[styles.bioInput, { marginTop: 10 }]}
        />
        <HapticPressable
          haptic="medium"
          scaleTo={0.98}
          borderRadius={Radii.lg}
          onPress={handleAddService}
          accessibilityRole="button"
          accessibilityLabel="Add service"
          style={[styles.saveBtn, { marginTop: 14 }, !svcTitle.trim() && { opacity: 0.5 }]}>
          <Text style={styles.saveBtnText}>Add Service</Text>
        </HapticPressable>
      </BottomSheet>

      {/* Skills Picker Sheet */}
      <BottomSheet visible={skillsSheetOpen} onClose={() => setSkillsSheetOpen(false)}>
        <Text style={styles.sheetTitle}>Add Skills</Text>
        <View style={styles.customSkillRow}>
          <TextInput
            value={skillInput}
            onChangeText={setSkillInput}
            placeholder="Type a custom skill..."
            placeholderTextColor={theme.textMuted}
            returnKeyType="done"
            onSubmitEditing={() => handleAddSkill(skillInput)}
            style={styles.customSkillInput}
          />
          <HapticPressable
            haptic="light"
            borderRadius={12}
            onPress={() => handleAddSkill(skillInput)}
            style={styles.customSkillAddBtn}>
            <Text style={styles.customSkillAddText}>Add</Text>
          </HapticPressable>
        </View>
        <View style={styles.suggestedGrid}>
          {SUGGESTED_SKILLS.map((sk) => {
            const selected = skills.some((s) => s.toLowerCase() === sk.toLowerCase());
            return (
              <HapticPressable
                key={sk}
                haptic="selection"
                borderRadius={Radii.pill}
                onPress={() => (selected ? handleRemoveSkill(sk) : handleAddSkill(sk))}
                style={[styles.suggestedPill, selected && styles.suggestedPillActive]}>
                <Text
                  style={[styles.suggestedText, selected && styles.suggestedTextActive]}>
                  {sk}
                </Text>
              </HapticPressable>
            );
          })}
        </View>
      </BottomSheet>

      {/* Portfolio Upload Modal */}
      <UploadPortfolioModal
        visible={portfolioModalOpen}
        onClose={() => setPortfolioModalOpen(false)}
        onUpload={handleUploadPortfolio}
      />
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : '#F9F2F2',
    },
    flexOne: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 24,
    },
    // cancels scrollContent's padding so the header spans the full width at the very top
    headerBleed: { marginHorizontal: -16, marginTop: -24, marginBottom: 24 },
    avatarRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      marginBottom: 22,
    },
    avatarPreview: {
      width: 100,
      height: 100,
      borderRadius: 20,
      backgroundColor: t.surfaceAlt,
    },
    visPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 40,
      paddingHorizontal: 12,
      borderRadius: Radii.pill,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.7)',
    },
    visPillText: { fontSize: 14, fontFamily: SwitzerFonts.semibold, color: t.text },
    avatarEditBtn: {
      width: 40,
      height: 40,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.7)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    fieldsStack: {
      gap: 10,
      marginBottom: 20,
    },
    fieldGroup: { gap: 8 },
    fieldLabel: {
      marginStart: 6,
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    labelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    counterText: {
      marginEnd: 6,
      fontSize: 12,
      color: t.textMuted,
    },
    socialInputRow: {
      minHeight: 50,
      borderRadius: Radii.pill,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.75)',
      paddingHorizontal: 18,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    socialInput: {
      flex: 1,
      fontSize: 15,
      color: t.text,
      paddingVertical: 0,
    },
    pillInput: {
      minHeight: 50,
      borderRadius: Radii.pill,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.75)',
      paddingHorizontal: 18,
      fontSize: 16,
      color: t.text,
    },
    pillInputError: {
      borderColor: BrandColors.primary,
    },
    errorText: {
      marginTop: 5,
      marginStart: 14,
      fontSize: 13,
      color: BrandColors.primary,
    },
    bioInput: {
      minHeight: 74,
      maxHeight: 120,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.75)',
      paddingHorizontal: 18,
      paddingVertical: 14,
      fontSize: 15,
      lineHeight: 20,
      color: t.text,
    },
    selectorRow: {
      minHeight: 50,
      borderRadius: Radii.pill,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.75)',
      paddingHorizontal: 18,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    selectorLead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      flex: 1,
    },
    flagText: {
      fontSize: 16,
    },
    selectorValue: {
      fontSize: 16,
      color: t.text,
      flexShrink: 1,
    },
    skillsContainer: {
      minHeight: 50,
      borderRadius: 26,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.75)',
      padding: 6,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 6,
    },
    skillPill: {
      minHeight: 36,
      paddingHorizontal: 12,
      borderRadius: Radii.pill,
      backgroundColor: t.scheme === 'dark' ? t.primaryTint : '#FFF4F4',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    skillPillText: {
      fontSize: 14,
      color: t.text,
    },
    addSkillTrigger: {
      minHeight: 36,
      paddingHorizontal: 10,
      justifyContent: 'center',
    },
    addSkillPlaceholder: {
      fontSize: 15,
      color: t.textMuted,
    },
    portfolioCard: {
      borderRadius: 16,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.75)',
      padding: 8,
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 10,
    },
    portfolioThumbs: {
      flexDirection: 'row',
      gap: 8,
    },
    thumbWrap: {
      width: 100,
      height: 69,
      borderRadius: 8,
      overflow: 'hidden',
      backgroundColor: t.surfaceAlt,
    },
    thumbImg: {
      width: '100%',
      height: '100%',
    },
    thumbRemove: {
      position: 'absolute',
      top: 5,
      right: 5,
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: 'rgba(0,0,0,0.62)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    uploadBtn: {
      minHeight: 38,
      paddingHorizontal: 14,
      borderRadius: Radii.pill,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    uploadBtnText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
    showcaseWrap: { marginTop: 28, marginBottom: 32 },
    saveBtn: {
      minHeight: 58,
      borderRadius: Radii.lg,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.buttonGlow,
    },
    saveBtnText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
    sheetTitle: {
      fontSize: 18,
      fontFamily: SwitzerFonts.bold,
      color: t.text,
      marginBottom: 12,
    },
    sheetList: {
      gap: 8,
    },
    sheetRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 13,
      paddingHorizontal: 14,
      borderRadius: 12,
      backgroundColor: t.surfaceAlt,
      gap: 10,
    },
    sheetRowActive: {
      backgroundColor: t.primaryTint,
    },
    sheetFlag: {
      fontSize: 18,
    },
    sheetRowText: {
      flex: 1,
      fontSize: 15,
      color: t.text,
    },
    sheetRowTextActive: {
      color: BrandColors.primary,
      fontFamily: SwitzerFonts.semibold,
    },
    customSkillRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 14,
    },
    customSkillInput: {
      flex: 1,
      minHeight: 44,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.surfaceAlt,
      paddingHorizontal: 14,
      fontSize: 15,
      color: t.text,
    },
    customSkillAddBtn: {
      minHeight: 44,
      paddingHorizontal: 18,
      borderRadius: 12,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    customSkillAddText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
    suggestedGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    suggestedPill: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: Radii.pill,
      backgroundColor: t.surfaceAlt,
    },
    suggestedPillActive: {
      backgroundColor: BrandColors.primary,
    },
    suggestedText: {
      fontSize: 14,
      color: t.text,
    },
    suggestedTextActive: {
      color: '#FFFFFF',
      fontFamily: SwitzerFonts.semibold,
    },
  });
