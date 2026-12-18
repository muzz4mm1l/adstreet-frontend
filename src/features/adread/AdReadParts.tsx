import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { CenterModal } from '@/components/ui/CenterModal';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { ADREAD_PALETTE, AdReadEpisode, submitCompanyPitch } from './adReadData';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

export const HOST_AVATAR = require('@/assets/images/adread/host-avatar.png');
export const VERIFIED_BADGE = require('@/assets/images/adread/verified-badge.png');

export const ADREAD_COVERS: Record<AdReadEpisode['coverVariant'], any> = {
  hero: require('@/assets/images/adread/episode-cover.png'),
  listing1: require('@/assets/images/listings/brand-developer.webp'),
  listing2: require('@/assets/images/listings/copywriting.webp'),
  listing3: require('@/assets/images/listings/social-media.webp'),
  listing4: require('@/assets/images/listings/app-development.webp'),
};

export const ADREAD_CHIP_ICONS = {
  interviews: require('@/assets/images/adread/cat-interviews.png'),
  articles: require('@/assets/images/adread/cat-articles.png'),
  profile: require('@/assets/images/adread/cat-profile.png'),
  pov: require('@/assets/images/adread/cat-pov.png'),
} as const;

export const HostOverlayCard: React.FC<{ role: string; name: string }> = ({
  role,
  name,
}) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.hostGlassBox}>
      <Image source={HOST_AVATAR} style={styles.hostAvatar} contentFit="cover" />
      <View style={styles.hostTextCol}>
        <Text maxFontSizeMultiplier={1.2} style={styles.hostRole} numberOfLines={2}>
          {role}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.hostName} numberOfLines={2}>
          {name}
        </Text>
      </View>
    </View>
  );
};

export const AgeBadge: React.FC<{ label: string }> = ({ label }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.agePill}>
      <Text maxFontSizeMultiplier={1.2} style={styles.ageText} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

export const TopicTagPill: React.FC<{ label: string }> = ({ label }) => {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.topicPill}>
      <Text maxFontSizeMultiplier={1.2} style={styles.topicText} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

interface AddCompanyModalProps {
  visible: boolean;
  onClose: () => void;
}

export const AddCompanyModal: React.FC<AddCompanyModalProps> = ({
  visible,
  onClose,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const [companyName, setCompanyName] = useState('');
  const [topic, setTopic] = useState('');

  const handleSubmit = () => {
    const cleanCompany = companyName.trim();
    const cleanTopic = topic.trim();
    if (!cleanCompany || !cleanTopic) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      appToast.warning('Details required', 'Enter both a company name and story topic.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    submitCompanyPitch(cleanCompany, cleanTopic);
    setCompanyName('');
    setTopic('');
    onClose();
    appToast.success(
      'Company pitch received',
      `${cleanCompany} has been queued for our AdRead editorial team.`,
    );
  };

  return (
    <CenterModal visible={visible} onClose={onClose}>
      <View style={styles.modalCard}>
        <Text maxFontSizeMultiplier={1.2} style={styles.modalTitle}>
          Feature a Company
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.modalSubtitle}>
          Nominate a brand story, agency profile, or campaign debrief for AdRead.
        </Text>

        <Text maxFontSizeMultiplier={1.2} style={styles.inputLabel}>
          Company or Agency Name
        </Text>
        <TextInput
          value={companyName}
          onChangeText={setCompanyName}
          placeholder="e.g. Sidat Creative Studio"
          placeholderTextColor={theme.textMuted}
          style={styles.modalInput}
        />

        <Text maxFontSizeMultiplier={1.2} style={styles.inputLabel}>
          Episode or Article Angle
        </Text>
        <TextInput
          value={topic}
          onChangeText={setTopic}
          placeholder="e.g. Packaging nostalgia & retail storytelling"
          placeholderTextColor={theme.textMuted}
          multiline
          style={[styles.modalInput, styles.modalTextarea]}
        />

        <View style={styles.modalActions}>
          <HapticPressable
            haptic="light"
            scaleTo={0.96}
            borderRadius={Radii.md}
            onPress={onClose}
            style={styles.cancelBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.cancelText}>
              Cancel
            </Text>
          </HapticPressable>

          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={Radii.md}
            onPress={handleSubmit}
            style={styles.submitBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.submitText}>
              Submit Pitch
            </Text>
          </HapticPressable>
        </View>
      </View>
    </CenterModal>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    hostGlassBox: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: 'rgba(24, 28, 36, 0.56)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.45)',
      gap: 8,
    },
    hostAvatar: {
      width: 24,
      height: 24,
      borderRadius: 6,
    },
    hostTextCol: {
      gap: 1,
      maxWidth: 120,
    },
    hostRole: {
      fontSize: 10,
      color: '#E5E7EB',
      fontFamily: SwitzerFonts.medium,
    },
    hostName: {
      fontSize: 13,
      fontFamily: SuisseFonts.worksMedium,
      color: '#FFFFFF',
    },
    agePill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      backgroundColor: ADREAD_PALETTE.amberBg,
      borderWidth: 1,
      borderColor: ADREAD_PALETTE.amberBorder,
    },
    ageText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: ADREAD_PALETTE.amberText,
    },
    topicPill: {
      alignSelf: 'flex-start',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      backgroundColor: ADREAD_PALETTE.skyBg,
    },
    topicText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: ADREAD_PALETTE.skyText,
    },
    modalCard: {
      width: '100%',
    },
    modalTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 20,
      color: t.text,
      marginBottom: 6,
    },
    modalSubtitle: {
      fontSize: 13,
      lineHeight: 19,
      color: t.textSecondary,
      marginBottom: 16,
    },
    inputLabel: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
      marginBottom: 6,
    },
    modalInput: {
      minHeight: 44,
      borderRadius: 12,
      backgroundColor: t.surfaceAlt,
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 12,
      fontSize: 14,
      color: t.text,
      marginBottom: 14,
    },
    modalTextarea: {
      height: 82,
      paddingTop: 10,
      textAlignVertical: 'top',
    },
    modalActions: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 4,
    },
    cancelBtn: {
      flex: 1,
      minHeight: 44,
      borderRadius: Radii.md,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.textSecondary,
    },
    submitBtn: {
      flex: 1.3,
      minHeight: 44,
      borderRadius: Radii.md,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    submitText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
  });
