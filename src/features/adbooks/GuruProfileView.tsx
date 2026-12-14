import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Text, TextInput } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { CenterModal } from '@/components/ui/CenterModal';
import { HapticPressable } from '@/components/ui/HapticPressable';
import {
  iosShadow,
  BrandColors,
  Radii,
  Shadows,
  SignaturePastelGradient,
} from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  ADBOOKS_PALETTE,
  AdBooksGuru,
  AdBooksPortfolioItem,
  addGuruAchievement,
  addGuruPortfolioItem,
  updateGuruCareerHistory,
} from './adBooksData';
import { AdBooksHeader } from './AdBooksHeader';
import {
  GuruAvatarTile,
  PORTFOLIO_IMAGES,
  RateStripCard,
  VERIFIED_BADGE,
} from './AdBooksParts';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

type GuruProfileTab = 'overview' | 'portfolio';

interface GuruProfileViewProps {
  guru: AdBooksGuru;
  initialSubTab?: GuruProfileTab;
  onBack: () => void;
  onBookGuru: () => void;
  onOpenAddCompany: () => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
}

/**
 * Figma 223:1139 (Guru Profile: Career History + Achievements),
 * Figma 304:4235 (Company Portfolio),
 * Figma 304:4421 (Portfolio Detail Modal),
 * Figma 320:23 (Career History Edit Modal).
 */
export const GuruProfileView: React.FC<GuruProfileViewProps> = ({
  guru,
  initialSubTab = 'overview',
  onBack,
  onBookGuru,
  onOpenAddCompany,
  onOpenMenu,
  onPressBrand,
  onOpenSearch,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;
  const isDark = theme.scheme === 'dark';

  const [subTab, setSubTab] = useState<GuruProfileTab>(initialSubTab);
  const [careerExpanded, setCareerExpanded] = useState(false);

  // Career History Edit Modal (Figma 320:23)
  const [editCareerOpen, setEditCareerOpen] = useState(false);
  const [careerDraft, setCareerDraft] = useState(guru.careerHistory);

  // Portfolio Detail Modal (Figma 304:4421)
  const [activePortfolio, setActivePortfolio] =
    useState<AdBooksPortfolioItem | null>(null);

  // Add Project Modal (Figma 304:4235 "Add Project")
  const [addProjectOpen, setAddProjectOpen] = useState(false);
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDesc, setProjectDesc] = useState('');

  // Add Achievement Modal
  const [addAchOpen, setAddAchOpen] = useState(false);
  const [achTitle, setAchTitle] = useState('');
  const [achOrg, setAchOrg] = useState('');
  const [achYear, setAchYear] = useState('2025');

  const handleSaveCareer = () => {
    const clean = careerDraft.trim();
    if (!clean) {
      appToast.warning('Career history required', 'Enter a short bio before saving.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    updateGuruCareerHistory(guru.id, clean);
    setEditCareerOpen(false);
    appToast.success('Career history updated', 'Changes saved to this profile.');
  };

  const handleSaveProject = () => {
    if (!projectTitle.trim() || !projectDesc.trim()) {
      appToast.warning('Missing fields', 'Enter a project title and short summary.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    addGuruPortfolioItem(guru.id, projectTitle, projectDesc);
    setProjectTitle('');
    setProjectDesc('');
    setAddProjectOpen(false);
    appToast.success('Project added', 'Updated the company portfolio.');
  };

  const handleSaveAchievement = () => {
    if (!achTitle.trim() || !achOrg.trim()) {
      appToast.warning('Missing fields', 'Enter both an award title and organization.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    addGuruAchievement(guru.id, {
      kind: 'Award',
      title: achTitle.trim(),
      organization: achOrg.trim(),
      year: achYear.trim() || '2025',
    });
    setAchTitle('');
    setAchOrg('');
    setAddAchOpen(false);
    appToast.success('Achievement added', 'Listed under Achievements.');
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
          onPressAddCompany={onOpenAddCompany}>
          <View style={styles.heroRow}>
            <GuruAvatarTile guru={guru} size={65} />
            <View style={styles.heroTextCol}>
              <View style={styles.nameRow}>
                <Text maxFontSizeMultiplier={1.2} style={styles.guruName}>
                  {guru.name}
                </Text>
                {guru.isVerified && (
                  <View style={styles.verifiedChip}>
                    <Image
                      source={VERIFIED_BADGE}
                      style={styles.verifiedImg}
                      contentFit="contain"
                    />
                  </View>
                )}
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.guruRole}>
                {guru.fullRole}
              </Text>
            </View>
          </View>
        </AdBooksHeader>

        <View style={styles.contentPad}>
          {/* Book This Guru CTA */}
          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={14}
            onPress={onBookGuru}
            accessibilityRole="button"
            accessibilityLabel={`Book ${guru.name}`}
            style={styles.bookBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.bookBtnText}>
              Book This Guru
            </Text>
          </HapticPressable>

          {/* Overview | Portfolio Tab Bar */}
          <View style={styles.tabBar}>
            {(
              [
                { id: 'overview', label: 'Career & Awards' },
                { id: 'portfolio', label: 'Company Portfolio' },
              ] as { id: GuruProfileTab; label: string }[]
            ).map((tItem) => {
              const active = subTab === tItem.id;
              return (
                <HapticPressable
                  key={tItem.id}
                  haptic="selection"
                  scaleTo={0.97}
                  borderRadius={10}
                  onPress={() => setSubTab(tItem.id)}
                  style={[styles.tabPill, active && styles.tabPillActive]}>
                  <Text
                    maxFontSizeMultiplier={1.2}
                    style={[styles.tabText, active && styles.tabTextActive]}>
                    {tItem.label}
                  </Text>
                </HapticPressable>
              );
            })}
          </View>

          {subTab === 'overview' ? (
            <Animated.View
              entering={reduceMotion ? undefined : FadeIn.duration(220)}
              style={styles.stackGap}>
              <RateStripCard
                bookingsOpen={guru.bookingsOpen}
                rateLabel={guru.sessionRateLabel}
              />

              {/* Career History Header + Edit Button */}
              <View style={styles.sectionHeaderRow}>
                <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
                  Career History
                </Text>
                <HapticPressable
                  haptic="light"
                  scaleTo={0.92}
                  borderRadius={10}
                  onPress={() => {
                    setCareerDraft(guru.careerHistory);
                    setEditCareerOpen(true);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Edit career history"
                  style={styles.pencilBtn}>
                  <Ionicons name="pencil-outline" size={16} color={BrandColors.primary} />
                </HapticPressable>
              </View>

              <Text
                maxFontSizeMultiplier={1.3}
                style={styles.careerBody}
                numberOfLines={careerExpanded ? undefined : 5}>
                {guru.careerHistory}
              </Text>

              <HapticPressable
                haptic="selection"
                scaleTo={0.96}
                borderRadius={Radii.pill}
                onPress={() => setCareerExpanded((v) => !v)}
                style={styles.readMorePill}>
                <Text maxFontSizeMultiplier={1.2} style={styles.readMoreText}>
                  {careerExpanded ? 'Show less' : 'Read more'}
                </Text>
                <Ionicons
                  name={careerExpanded ? 'chevron-up' : 'chevron-down'}
                  size={14}
                  color={BrandColors.primary}
                />
              </HapticPressable>

              {/* Achievements Header + Edit Button */}
              <View style={styles.sectionHeaderRow}>
                <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
                  Achievements
                </Text>
                <HapticPressable
                  haptic="light"
                  scaleTo={0.92}
                  borderRadius={10}
                  onPress={() => setAddAchOpen(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Add achievement"
                  style={styles.pencilBtn}>
                  <Ionicons name="pencil-outline" size={16} color={BrandColors.primary} />
                </HapticPressable>
              </View>

              <View style={styles.achList}>
                {guru.achievements.map((ach, idx) => {
                  const initials = ach.title
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0]?.toUpperCase() ?? '')
                    .join('');
                  const rowBody = (
                    <View style={styles.achInnerRow}>
                      <LinearGradient
                        colors={['#F59E0B', '#FBBF24']}
                        style={styles.achBadgeTile}>
                        <Text maxFontSizeMultiplier={1.15} style={styles.achInitials}>
                          {initials}
                        </Text>
                      </LinearGradient>

                      <View style={styles.achCenterCol}>
                        <Text maxFontSizeMultiplier={1.15} style={styles.achKind}>
                          {ach.kind}
                        </Text>
                        <Text
                          maxFontSizeMultiplier={1.2}
                          style={styles.achTitle}
                          numberOfLines={1}>
                          {ach.title}
                        </Text>
                        <Text
                          maxFontSizeMultiplier={1.2}
                          style={styles.achOrg}
                          numberOfLines={1}>
                          {ach.organization}
                        </Text>
                      </View>

                      <View style={styles.yearRow}>
                        <Ionicons
                          name="calendar-outline"
                          size={13}
                          color={BrandColors.primary}
                        />
                        <Text maxFontSizeMultiplier={1.2} style={styles.yearText}>
                          {ach.year}
                        </Text>
                      </View>
                    </View>
                  );

                  return idx === 0 && !isDark ? (
                    <LinearGradient
                      key={ach.id}
                      colors={SignaturePastelGradient.colors}
                      locations={SignaturePastelGradient.locations}
                      start={SignaturePastelGradient.start}
                      end={SignaturePastelGradient.end}
                      style={styles.achCard}>
                      {rowBody}
                    </LinearGradient>
                  ) : (
                    <View key={ach.id} style={styles.achCard}>
                      {rowBody}
                    </View>
                  );
                })}
              </View>
            </Animated.View>
          ) : (
            /* Figma 304:4235 — Company Portfolio 2x2 Grid */
            <Animated.View
              entering={reduceMotion ? undefined : FadeIn.duration(220)}
              style={styles.stackGap}>
              <View style={styles.sectionHeaderRow}>
                <Text maxFontSizeMultiplier={1.25} style={styles.sectionTitle}>
                  Company Portfolio
                </Text>
                <HapticPressable
                  haptic="light"
                  scaleTo={0.95}
                  borderRadius={12}
                  onPress={() => setAddProjectOpen(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Add Project"
                  style={styles.addProjectBtn}>
                  <Text maxFontSizeMultiplier={1.2} style={styles.addProjectText}>
                    Add Project
                  </Text>
                </HapticPressable>
              </View>

              <View style={styles.portfolioGrid}>
                {guru.portfolio.map((pf) => (
                  <HapticPressable
                    key={pf.id}
                    haptic="light"
                    scaleTo={0.97}
                    borderRadius={16}
                    onPress={() => setActivePortfolio(pf)}
                    accessibilityRole="button"
                    accessibilityLabel={`Inspect ${pf.title}`}
                    style={styles.portfolioCell}>
                    <Image
                      source={PORTFOLIO_IMAGES[pf.imageVariant]}
                      style={styles.portfolioThumb}
                      contentFit="cover"
                    />
                    <Text
                      maxFontSizeMultiplier={1.2}
                      style={styles.portfolioCaption}
                      numberOfLines={1}>
                      {pf.title}
                    </Text>
                  </HapticPressable>
                ))}
              </View>
            </Animated.View>
          )}
        </View>
      </Animated.ScrollView>

      {/* Figma 304:4421 — Portfolio Detail Modal */}
      <CenterModal
        visible={!!activePortfolio}
        onClose={() => setActivePortfolio(null)}>
        {activePortfolio && (
          <View style={styles.modalWrap}>
            <View style={styles.modalHeaderRow}>
              <View style={{ width: 24 }} />
              <Text
                maxFontSizeMultiplier={1.2}
                style={styles.modalHeading}
                numberOfLines={1}>
                {activePortfolio.title}
              </Text>
              <TouchableOpacity
                onPress={() => setActivePortfolio(null)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Close preview">
                <Ionicons name="close" size={22} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.portfolioPreviewFrame}>
              <Image
                source={PORTFOLIO_IMAGES[activePortfolio.imageVariant]}
                style={styles.portfolioPreviewImg}
                contentFit="cover"
              />
            </View>

            <Text maxFontSizeMultiplier={1.3} style={styles.modalDesc}>
              {activePortfolio.description}
            </Text>
          </View>
        )}
      </CenterModal>

      {/* Figma 320:23 — Career History Edit Modal */}
      <CenterModal
        visible={editCareerOpen}
        onClose={() => setEditCareerOpen(false)}>
        <View style={styles.modalWrap}>
          <View style={styles.modalHeaderRow}>
            <View style={{ width: 24 }} />
            <View style={styles.modalTitleWithIcon}>
              <Ionicons name="pencil-outline" size={18} color={BrandColors.primary} />
              <Text maxFontSizeMultiplier={1.2} style={styles.modalHeading}>
                Career History
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setEditCareerOpen(false)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Close editor">
              <Ionicons name="close" size={22} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <TextInput
            value={careerDraft}
            onChangeText={setCareerDraft}
            multiline
            placeholder="Write career milestones and expertise..."
            placeholderTextColor={theme.textMuted}
            style={styles.careerTextarea}
          />

          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={14}
            onPress={handleSaveCareer}
            style={styles.saveModalBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.saveModalText}>
              Save
            </Text>
          </HapticPressable>
        </View>
      </CenterModal>

      {/* Add Portfolio Project Modal */}
      <CenterModal
        visible={addProjectOpen}
        onClose={() => setAddProjectOpen(false)}>
        <View style={styles.modalWrap}>
          <View style={styles.modalHeaderRow}>
            <Text maxFontSizeMultiplier={1.2} style={styles.modalHeading}>
              Add Project
            </Text>
            <TouchableOpacity onPress={() => setAddProjectOpen(false)} hitSlop={10}>
              <Ionicons name="close" size={22} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
          <TextInput
            value={projectTitle}
            onChangeText={setProjectTitle}
            placeholder="Project title"
            placeholderTextColor={theme.textMuted}
            style={styles.singleInput}
          />
          <TextInput
            value={projectDesc}
            onChangeText={setProjectDesc}
            multiline
            placeholder="Describe creative goals and impact..."
            placeholderTextColor={theme.textMuted}
            style={styles.careerTextarea}
          />
          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={14}
            onPress={handleSaveProject}
            style={styles.saveModalBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.saveModalText}>
              Save Project
            </Text>
          </HapticPressable>
        </View>
      </CenterModal>

      {/* Add Achievement Modal */}
      <CenterModal visible={addAchOpen} onClose={() => setAddAchOpen(false)}>
        <View style={styles.modalWrap}>
          <View style={styles.modalHeaderRow}>
            <Text maxFontSizeMultiplier={1.2} style={styles.modalHeading}>
              Add Achievement
            </Text>
            <TouchableOpacity onPress={() => setAddAchOpen(false)} hitSlop={10}>
              <Ionicons name="close" size={22} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
          <TextInput
            value={achTitle}
            onChangeText={setAchTitle}
            placeholder="Award or feature title"
            placeholderTextColor={theme.textMuted}
            style={styles.singleInput}
          />
          <TextInput
            value={achOrg}
            onChangeText={setAchOrg}
            placeholder="Organization or publication"
            placeholderTextColor={theme.textMuted}
            style={styles.singleInput}
          />
          <TextInput
            value={achYear}
            onChangeText={setAchYear}
            placeholder="Year (e.g. 2025)"
            placeholderTextColor={theme.textMuted}
            keyboardType="number-pad"
            style={styles.singleInput}
          />
          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={14}
            onPress={handleSaveAchievement}
            style={styles.saveModalBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.saveModalText}>
              Save
            </Text>
          </HapticPressable>
        </View>
      </CenterModal>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : ADBOOKS_PALETTE.lightCanvas,
    },
    heroRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginTop: 12,
    },
    heroTextCol: {
      flex: 1,
      gap: 4,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    guruName: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 21,
      color: t.text,
    },
    verifiedChip: {
      width: 24,
      height: 24,
      borderRadius: 7,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : 'rgba(255,255,255,0.75)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    verifiedImg: {
      width: 15,
      height: 15,
    },
    guruRole: {
      fontSize: 14,
      color: t.textSecondary,
    },
    contentPad: {
      paddingHorizontal: 16,
      marginTop: 8,
    },
    bookBtn: {
      height: 46,
      borderRadius: 14,
      backgroundColor: ADBOOKS_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
      shadowColor: ADBOOKS_PALETTE.accentRed,
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.28,
      shadowRadius: 8,
      elevation: 4,
    },
    bookBtnText: {
      fontSize: 15,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
    tabBar: {
      flexDirection: 'row',
      padding: 4,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderWidth: 1,
      borderColor: t.border,
      marginBottom: 16,
    },
    tabPill: {
      flex: 1,
      height: 36,
      borderRadius: 9,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tabPillActive: {
      backgroundColor: ADBOOKS_PALETTE.accentRed,
    },
    tabText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.textSecondary,
    },
    tabTextActive: {
      color: '#FFFFFF',
    },
    stackGap: {
      gap: 14,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 4,
    },
    sectionTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 21,
      color: t.text,
    },
    pencilBtn: {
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
    careerBody: {
      fontSize: 15,
      lineHeight: 21,
      color: t.textSecondary,
    },
    readMorePill: {
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: Radii.pill,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      ...iosShadow(Shadows.card),
    },
    readMoreText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    achList: {
      gap: 10,
    },
    achCard: {
      borderRadius: 16,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      padding: 12,
      ...iosShadow(Shadows.card),
    },
    achInnerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    achBadgeTile: {
      width: 48,
      height: 48,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    achInitials: {
      fontSize: 16,
      fontFamily: SwitzerFonts.black,
      color: '#FFFFFF',
    },
    achCenterCol: {
      flex: 1,
      gap: 2,
    },
    achKind: {
      fontSize: 12,
      color: t.textSecondary,
    },
    achTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 16,
      color: t.text,
    },
    achOrg: {
      fontSize: 13,
      color: t.textSecondary,
    },
    yearRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    yearText: {
      fontSize: 14,
      color: t.textSecondary,
      fontFamily: SwitzerFonts.medium,
    },
    addProjectBtn: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 12,
      backgroundColor: ADBOOKS_PALETTE.accentRed,
    },
    addProjectText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
    portfolioGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    portfolioCell: {
      width: '48%',
      gap: 6,
    },
    portfolioThumb: {
      width: '100%',
      height: 122,
      borderRadius: 14,
      backgroundColor: '#111827',
    },
    portfolioCaption: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 15,
      color: t.text,
    },
    modalWrap: {
      gap: 14,
    },
    modalHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    modalTitleWithIcon: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    modalHeading: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 20,
      color: t.text,
      flexShrink: 1,
    },
    portfolioPreviewFrame: {
      width: '100%',
      height: 196,
      borderRadius: 14,
      overflow: 'hidden',
      backgroundColor: '#1F2024',
    },
    portfolioPreviewImg: {
      width: '100%',
      height: '100%',
    },
    modalDesc: {
      fontSize: 15,
      lineHeight: 21,
      color: t.textSecondary,
    },
    singleInput: {
      height: 44,
      borderRadius: 12,
      backgroundColor: t.surfaceAlt,
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 12,
      fontSize: 15,
      color: t.text,
    },
    careerTextarea: {
      minHeight: 136,
      borderRadius: 14,
      backgroundColor: t.surfaceAlt,
      borderWidth: 1,
      borderColor: t.border,
      padding: 12,
      fontSize: 15,
      lineHeight: 21,
      color: t.text,
      textAlignVertical: 'top',
    },
    saveModalBtn: {
      height: 46,
      borderRadius: 14,
      backgroundColor: ADBOOKS_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
    },
    saveModalText: {
      fontSize: 15,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
  });
