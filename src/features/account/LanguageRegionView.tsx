import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Radii, Shadows, iosShadow } from '@/constants/theme';
import {
  addAccountLanguage,
  setAccountLanguage,
  updateAccountProfile,
  useAccountState,
} from '@/store/account';
import { REGIONS, setRegion, useRegion } from '@/theme/regionStore';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { AccountProfileHeader } from './AccountProfileHeader';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const EXTRA_LANGUAGES = ['Français', 'Español', 'Deutsch', 'Türkçe', 'Bahasa Melayu'];

interface LanguageRegionViewProps {
  onBack: () => void;
  onEditProfile: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 286:68 — Language radio list + Add Language + Region selector. */
export const LanguageRegionView: React.FC<LanguageRegionViewProps> = ({
  onBack,
  onEditProfile,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const account = useAccountState();
  const activeRegion = useRegion();

  const [addLangOpen, setAddLangOpen] = useState(false);
  const [regionSheetOpen, setRegionSheetOpen] = useState(false);

  const sticky = useStickyBar(160);

  return (
    <View style={styles.root}>
      <Animated.ScrollView keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        ref={sticky.scrollRef}
        onScroll={sticky.onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
        ]}>
        {/* Header scrolls away with the page; the slim sticky bar takes over */}
        <View style={styles.headerBleed}>
          <AccountProfileHeader
          rightAction="edit"
          onBack={onBack}
          onOpenMenu={onOpenMenu}
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          onPressEdit={onEditProfile}
          />
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Languages</Text>

          <HapticPressable
            haptic="light"
            scaleTo={0.96}
            borderRadius={10}
            onPress={() => setAddLangOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Add Language"
            style={styles.addBtn}>
            <Text maxFontSizeMultiplier={1.25} style={styles.addBtnText}>
              Add Language
            </Text>
          </HapticPressable>
        </View>

        <View style={styles.langList}>
          {account.availableLanguages.map((lang) => {
            const selected = account.language === lang;
            return (
              <HapticPressable
                key={lang}
                haptic="selection"
                scaleTo={0.985}
                borderRadius={10}
                onPress={() => setAccountLanguage(lang)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={lang}
                style={styles.langCard}>
                <Text maxFontSizeMultiplier={1.3} style={styles.langLabel}>
                  {lang}
                </Text>

                {selected ? (
                  <Ionicons name="checkmark-circle" size={22} color={BrandColors.primary} />
                ) : (
                  <View style={styles.radioRing} />
                )}
              </HapticPressable>
            );
          })}
        </View>

        <Text style={[styles.sectionTitle, styles.regionHeading]}>Region</Text>

        <View style={styles.regionCard}>
          <HapticPressable
            haptic="selection"
            scaleTo={0.985}
            borderRadius={Radii.pill}
            onPress={() => setRegionSheetOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Region: ${activeRegion.city}, ${account.country}`}
            style={styles.regionSelector}>
            <Text style={styles.regionValue} numberOfLines={2}>
              {activeRegion.flag}  {account.country} · {activeRegion.city}
            </Text>
            <Ionicons name="chevron-down" size={16} color={theme.textSecondary} />
          </HapticPressable>

          <View style={styles.hintRow}>
            <Ionicons name="information-circle-outline" size={14} color={BrandColors.primary} />
            <Text maxFontSizeMultiplier={1.3} style={styles.hintText}>
              Affects Home feed personalization
            </Text>
          </View>
        </View>
        <PoweredBy />
      </Animated.ScrollView>
      <StickyTopBar sticky={sticky} title="Language & Region" logo="adstreet" onBack={onBack} />

      {/* Add Language Sheet */}
      <BottomSheet visible={addLangOpen} onClose={() => setAddLangOpen(false)}>
        <Text style={styles.sheetTitle}>Add Language</Text>
        <View style={styles.sheetList}>
          {EXTRA_LANGUAGES.map((lang) => {
            const added = account.availableLanguages.includes(lang);
            return (
              <HapticPressable
                key={lang}
                haptic="selection"
                borderRadius={12}
                onPress={() => {
                  addAccountLanguage(lang);
                  setAddLangOpen(false);
                }}
                style={[styles.sheetRow, added && styles.sheetRowActive]}>
                <Text style={[styles.sheetRowText, added && styles.sheetRowTextActive]}>
                  {lang}
                </Text>
                {added && <Ionicons name="checkmark" size={18} color={BrandColors.primary} />}
              </HapticPressable>
            );
          })}
        </View>
      </BottomSheet>

      {/* Region Sheet */}
      <BottomSheet visible={regionSheetOpen} onClose={() => setRegionSheetOpen(false)}>
        <Text style={styles.sheetTitle}>Select Feed Region</Text>
        <View style={styles.sheetList}>
          {REGIONS.map((reg) => {
            const active = reg.id === activeRegion.id;
            const countryLabel =
              reg.country === 'Pk'
                ? 'Pakistan'
                : reg.country === 'Ae'
                  ? 'United Arab Emirates'
                  : reg.country === 'Sa'
                    ? 'Saudi Arabia'
                    : 'United Kingdom';
            return (
              <HapticPressable
                key={reg.id}
                haptic="selection"
                borderRadius={12}
                onPress={() => {
                  setRegion(reg);
                  updateAccountProfile({ city: reg.city, country: countryLabel });
                  setRegionSheetOpen(false);
                }}
                style={[styles.sheetRow, active && styles.sheetRowActive]}>
                <Text style={styles.sheetFlag}>{reg.flag}</Text>
                <Text style={[styles.sheetRowText, active && styles.sheetRowTextActive]}>
                  {reg.city}, {countryLabel}
                </Text>
                {active && <Ionicons name="checkmark" size={18} color={BrandColors.primary} />}
              </HapticPressable>
            );
          })}
        </View>
      </BottomSheet>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : '#F9F2F2',
    },
    // cancels scrollContent's padding so the header spans the full width at the very top
    headerBleed: { marginHorizontal: -16, marginTop: -18, marginBottom: 18 },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 18,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
    },
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.5,
      color: t.text,
    },
    regionHeading: {
      marginTop: 22,
      marginBottom: 12,
    },
    addBtn: {
      minHeight: 30,
      paddingHorizontal: 12,
      borderRadius: 10,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.buttonGlow,
    },
    addBtnText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
    langList: {
      gap: 10,
    },
    langCard: {
      minHeight: 48,
      paddingHorizontal: 12,
      paddingVertical: 13,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.92)',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      ...iosShadow(Shadows.card),
    },
    langLabel: {
      fontSize: 16,
      color: t.text,
    },
    radioRing: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 1.5,
      borderColor: t.textMuted,
    },
    regionCard: {
      padding: 12,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.92)',
      gap: 12,
      ...iosShadow(Shadows.card),
    },
    regionSelector: {
      minHeight: 50,
      paddingHorizontal: 16,
      borderRadius: Radii.pill,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : 'rgba(255, 255, 255, 0.7)',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    regionValue: {
      fontSize: 16,
      fontFamily: SwitzerFonts.medium,
      color: t.text,
      flexShrink: 1,
    },
    hintRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    hintText: {
      fontSize: 13,
      color: t.textSecondary,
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
  });
