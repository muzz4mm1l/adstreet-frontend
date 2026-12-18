import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { iosShadow, BrandColors, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';
import { ADBOOKS_PALETTE, AdBooksCompany } from './adBooksData';
import { AdBooksHeader } from './AdBooksHeader';
import { CompanyLogoTile } from './AdBooksParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SuisseFonts } from '@/constants/typography';

interface CompanyDetailViewProps {
  company: AdBooksCompany;
  onBack: () => void;
  onOpenAddCompany: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 220:365 — Company Detail (Hero Logo + Contact Details + About Company). */
export const CompanyDetailView: React.FC<CompanyDetailViewProps> = ({
  company,
  onBack,
  onOpenAddCompany,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;

  const notifyField = (label: string, value: string) => {
    appToast.info(label, value);
  };

  return (
    <View style={styles.root}>
      <StickyTopBar logo="adbooks" sticky={sticky} title="adbooks" onBack={onBack} onOpenMenu={onOpenMenu} />
      <Animated.ScrollView ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE,
        }}>
        <AdBooksHeader
          showBadge={false}
          showBackChevron
          onBack={onBack}
          onOpenMenu={onOpenMenu}
          onPressBrand={onPressBrand}
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          onPressAddCompany={onOpenAddCompany}>
          <View style={styles.companyHeroRow}>
            <CompanyLogoTile company={company} size={65} />
            <View style={styles.heroTextCol}>
              <Text
                maxFontSizeMultiplier={1.2}
                style={styles.companyTitle}
                numberOfLines={2}>
                {company.name}
              </Text>
              <View style={styles.cityRow}>
                <Ionicons name="location-sharp" size={13} color={BrandColors.primary} />
                <Text maxFontSizeMultiplier={1.2} style={styles.cityText}>
                  {company.city}
                </Text>
              </View>
            </View>
          </View>
        </AdBooksHeader>

        <Animated.View
          entering={reduceMotion ? undefined : FadeInDown.duration(260)}
          style={styles.bodyPad}>
          <Text maxFontSizeMultiplier={1.25} style={styles.sectionHeading}>
            Contact Details
          </Text>

          <View style={styles.rowsStack}>
            <HapticPressable
              haptic="selection"
              scaleTo={0.99}
              borderRadius={16}
              onPress={() => notifyField('Email Address', company.email)}
              style={styles.infoRowCard}>
              <Text maxFontSizeMultiplier={1.2} style={styles.infoLabel}>
                Email Address
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.infoValue}>
                {company.email}
              </Text>
            </HapticPressable>

            <HapticPressable
              haptic="selection"
              scaleTo={0.99}
              borderRadius={16}
              onPress={() => notifyField('Phone Number', company.phone)}
              style={styles.infoRowCard}>
              <Text maxFontSizeMultiplier={1.2} style={styles.infoLabel}>
                Phone Number
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.infoValue}>
                {company.phone}
              </Text>
            </HapticPressable>

            <HapticPressable
              haptic="selection"
              scaleTo={0.99}
              borderRadius={16}
              onPress={() => notifyField('Office Address', company.address)}
              style={styles.infoRowCard}>
              <Text maxFontSizeMultiplier={1.2} style={styles.infoLabel}>
                Address
              </Text>
              <Text maxFontSizeMultiplier={1.25} style={styles.infoValueAddress}>
                {company.address}
              </Text>
            </HapticPressable>
          </View>

          <Text maxFontSizeMultiplier={1.25} style={styles.aboutHeading}>
            About Company
          </Text>

          <View style={styles.aboutStack}>
            {company.aboutParagraphs.map((para, i) => (
              <Text key={i} maxFontSizeMultiplier={1.3} style={styles.aboutBody}>
                {para}
              </Text>
            ))}
          </View>
        </Animated.View>
        <PoweredBy />
      </Animated.ScrollView>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADBOOKS_PALETTE.lightCanvas,
    },
    companyHeroRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginTop: 12,
    },
    heroTextCol: {
      flex: 1,
      gap: 4,
    },
    companyTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 20,
      lineHeight: 26,
      color: t.text,
    },
    cityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    cityText: {
      fontSize: 14,
      color: t.textSecondary,
    },
    bodyPad: {
      paddingHorizontal: 16,
      marginTop: 8,
    },
    sectionHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 21,
      color: t.text,
      marginBottom: 12,
    },
    rowsStack: {
      gap: 10,
      marginBottom: 24,
    },
    infoRowCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 15,
      borderRadius: 16,
      gap: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      ...iosShadow(Shadows.card),
    },
    infoLabel: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      color: t.text,
    },
    infoValue: {
      fontSize: 15,
      color: t.text,
      textAlign: 'right',
    },
    infoValueAddress: {
      flex: 1,
      fontSize: 15,
      lineHeight: 22,
      color: t.text,
      textAlign: 'right',
    },
    aboutHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 21,
      color: t.text,
      marginBottom: 10,
    },
    aboutStack: {
      gap: 12,
    },
    aboutBody: {
      fontSize: 15,
      lineHeight: 22,
      color: t.textSecondary,
    },
  });
