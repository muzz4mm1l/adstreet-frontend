import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as DocumentPicker from 'expo-document-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInRight, ZoomIn, useReducedMotion } from 'react-native-reanimated';
import { Text, TextInput } from '@/components/ui/AppText';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import {
  SwipeBackContainer,
  SwipeBackHandle,
} from '@/components/navigation/SwipeBackContainer';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import {
  ADPRO_CATEGORIES,
  ADPRO_MONTHS,
  ADPRO_YEARS,
  AdProCategory,
  getDaysInMonth,
} from '@/constants/adproCategories';
import { BrandColors, Radii, Shadows } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { AppTheme, withAlpha } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  AdProBriefFile,
  submitAdProApplication,
} from '@/services/api/adpro.service';

export interface AdProApplyScreenProps {
  initialCategory?: AdProCategory;
  onBack: (source?: 'hardware' | 'button' | 'gesture', slid?: boolean) => void;
  onSubmitted?: () => void;
}

type ActivePicker = 'industry' | 'service' | 'day' | 'month' | 'year' | null;

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  companyName?: string;
  industry?: string;
  service?: string;
}

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return 'Attached';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const AdProApplyScreen: React.FC<AdProApplyScreenProps> = ({
  initialCategory,
  onBack,
  onSubmitted,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const swipeBackRef = useRef<SwipeBackHandle>(null);

  // Form fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState<AdProCategory | null>(
    initialCategory ?? null,
  );
  const [selectedService, setSelectedService] = useState<string>('');
  const [approxBudget, setApproxBudget] = useState('');
  const [links, setLinks] = useState('');
  const [briefFile, setBriefFile] = useState<AdProBriefFile | null>(null);

  // Timeline / Upto 3-column split dropdowns
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<string>('');

  // Pickers, validation, submission state
  const [activePicker, setActivePicker] = useState<ActivePicker>(null);
  const [industrySearch, setIndustrySearch] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    referenceId: string;
    industry: string;
    service: string;
  } | null>(null);

  const filteredIndustries = useMemo(() => {
    const q = industrySearch.trim().toLowerCase();
    if (!q) return ADPRO_CATEGORIES;
    return ADPRO_CATEGORIES.filter(
      (c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q),
    );
  }, [industrySearch]);

  const availableDays = useMemo(() => {
    const m = selectedMonth ?? 1;
    const y = selectedYear ? Number(selectedYear) : 2026;
    return getDaysInMonth(m, y);
  }, [selectedMonth, selectedYear]);

  const selectedMonthLabel = useMemo(
    () => ADPRO_MONTHS.find((m) => m.value === selectedMonth)?.label ?? '',
    [selectedMonth],
  );

  const handleSelectIndustry = (cat: AdProCategory) => {
    Haptics.selectionAsync().catch(() => {});
    if (selectedIndustry?.id !== cat.id) {
      setSelectedIndustry(cat);
      setSelectedService(''); // Reset dependent Services dropdown
    }
    setErrors((prev) => ({ ...prev, industry: undefined, service: undefined }));
    setIndustrySearch('');
    setActivePicker(null);
  };

  const handleSelectMonth = (monthVal: number) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedMonth(monthVal);
    const y = selectedYear ? Number(selectedYear) : 2026;
    const maxDay = getDaysInMonth(monthVal, y).length;
    if (selectedDay && Number(selectedDay) > maxDay) {
      setSelectedDay(String(maxDay).padStart(2, '0'));
    }
    setActivePicker(null);
  };

  const handleSelectYear = (yearVal: string) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedYear(yearVal);
    if (selectedMonth && selectedDay) {
      const maxDay = getDaysInMonth(selectedMonth, Number(yearVal)).length;
      if (Number(selectedDay) > maxDay) {
        setSelectedDay(String(maxDay).padStart(2, '0'));
      }
    }
    setActivePicker(null);
  };

  const handlePickBriefFile = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'image/*',
        ],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setBriefFile({
          name: asset.name,
          uri: asset.uri,
          size: asset.size,
          mimeType: asset.mimeType,
        });
      }
    } catch {
      // Gracefully ignore picker cancel/errors on unsupported environments
    }
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!name.trim()) next.name = 'Please enter your full name';
    if (!phone.trim() || phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Please enter a valid phone number';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address';
    }
    if (!companyName.trim()) next.companyName = 'Please enter your company or brand name';
    if (!selectedIndustry) next.industry = 'Please select an industry / category';
    if (!selectedService) next.service = 'Please select a service';

    setErrors(next);
    if (Object.keys(next).length > 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (submitting || !validate() || !selectedIndustry) return;
    setSubmitting(true);
    try {
      const timelineParts = [selectedDay, selectedMonthLabel, selectedYear].filter(Boolean);
      const res = await submitAdProApplication({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        companyName: companyName.trim(),
        industryId: selectedIndustry.id,
        industryLabel: selectedIndustry.title,
        service: selectedService,
        approxBudgetPkr: approxBudget.trim() || undefined,
        links: links.trim() || undefined,
        briefFile,
        timelineUpto: timelineParts.length > 0 ? timelineParts.join(' ') : undefined,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setConfirmation({
        referenceId: res.referenceId,
        industry: selectedIndustry.title,
        service: selectedService,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseConfirmation = () => {
    setConfirmation(null);
    if (onSubmitted) {
      onSubmitted();
    } else {
      swipeBackRef.current?.goBack();
    }
  };

  return (
    <View style={styles.overlay}>
      <SwipeBackContainer
        ref={swipeBackRef}
        onBack={onBack}
        previousMounted
        backgroundColor={theme.canvas}>
        <Animated.View
          entering={reduceMotion ? undefined : FadeInRight.duration(240)}
          style={[styles.root, { backgroundColor: theme.canvas }]}>
          <ScreenStatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />

          {/* Ambient Rose Top Wash */}
          <LinearGradient
            colors={[theme.washPink, theme.canvas]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={[styles.topWash, { height: insets.top + 160 }]}
            pointerEvents="none"
          />

          {/* Header */}
          <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
            <TouchableOpacity
              onPress={() => swipeBackRef.current?.goBack()}
              activeOpacity={0.75}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Back to AdPro Services"
              style={styles.backBtn}>
              <Ionicons name="chevron-back" size={20} color={theme.text} />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>Apply for AdPro</Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                {selectedIndustry ? selectedIndustry.title : 'Tell us about your project'}
              </Text>
            </View>
            <View style={styles.headerSpacer} />
          </View>

          <KeyboardAvoidingView
            style={styles.flexOne}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 12}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={[
                styles.scrollContent,
                { paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE },
              ]}>
              {/* 1. Name (Required) */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>
                  Name <Text style={styles.requiredMark}>*</Text>
                </Text>
                <TextInput
                  value={name}
                  onChangeText={(t) => {
                    setName(t);
                    if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                  }}
                  placeholder="Enter your full name"
                  placeholderTextColor={theme.textMuted}
                  autoCapitalize="words"
                  textContentType="name"
                  style={[styles.pillInput, errors.name && styles.inputError]}
                />
                {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
              </View>

              {/* 2. Phone Number (Required) */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>
                  Phone Number <Text style={styles.requiredMark}>*</Text>
                </Text>
                <TextInput
                  value={phone}
                  onChangeText={(t) => {
                    setPhone(t);
                    if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                  }}
                  placeholder="+92 300 1234567"
                  placeholderTextColor={theme.textMuted}
                  keyboardType="phone-pad"
                  textContentType="telephoneNumber"
                  style={[styles.pillInput, errors.phone && styles.inputError]}
                />
                {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}
              </View>

              {/* 3. Email Address (Required) */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>
                  Email Address <Text style={styles.requiredMark}>*</Text>
                </Text>
                <TextInput
                  value={email}
                  onChangeText={(t) => {
                    setEmail(t);
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  placeholder="you@company.com"
                  placeholderTextColor={theme.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="emailAddress"
                  style={[styles.pillInput, errors.email && styles.inputError]}
                />
                {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
              </View>

              {/* 4. Company Name (Required) */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>
                  Company Name <Text style={styles.requiredMark}>*</Text>
                </Text>
                <TextInput
                  value={companyName}
                  onChangeText={(t) => {
                    setCompanyName(t);
                    if (errors.companyName) setErrors((p) => ({ ...p, companyName: undefined }));
                  }}
                  placeholder="Enter your company or brand"
                  placeholderTextColor={theme.textMuted}
                  autoCapitalize="words"
                  textContentType="organizationName"
                  style={[styles.pillInput, errors.companyName && styles.inputError]}
                />
                {errors.companyName ? (
                  <Text style={styles.errorText}>{errors.companyName}</Text>
                ) : null}
              </View>

              {/* 5. Industry (Required Dropdown) */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>
                  Industry <Text style={styles.requiredMark}>*</Text>
                </Text>
                <HapticPressable
                  haptic="selection"
                  scaleTo={0.99}
                  borderRadius={999}
                  onPress={() => setActivePicker('industry')}
                  accessibilityRole="button"
                  accessibilityLabel="Select industry or category"
                  style={[styles.dropdownPill, errors.industry && styles.inputError]}>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.dropdownText,
                      !selectedIndustry && styles.dropdownPlaceholder,
                    ]}>
                    {selectedIndustry ? selectedIndustry.title : 'Select Industry / Category'}
                  </Text>
                  <Ionicons name="chevron-down" size={18} color={theme.textMuted} />
                </HapticPressable>
                {errors.industry ? <Text style={styles.errorText}>{errors.industry}</Text> : null}
              </View>

              {/* 6. Services (Required Dependent Dropdown) */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>
                  Services <Text style={styles.requiredMark}>*</Text>
                </Text>
                <HapticPressable
                  haptic="selection"
                  scaleTo={0.99}
                  borderRadius={999}
                  onPress={() => {
                    if (!selectedIndustry) {
                      setActivePicker('industry');
                      return;
                    }
                    setActivePicker('service');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Select service"
                  style={[
                    styles.dropdownPill,
                    !selectedIndustry && styles.dropdownDisabled,
                    errors.service && styles.inputError,
                  ]}>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.dropdownText,
                      !selectedService && styles.dropdownPlaceholder,
                    ]}>
                    {selectedService
                      ? selectedService
                      : selectedIndustry
                        ? 'Select a service'
                        : 'Choose an industry first'}
                  </Text>
                  <Ionicons name="chevron-down" size={18} color={theme.textMuted} />
                </HapticPressable>
                {errors.service ? <Text style={styles.errorText}>{errors.service}</Text> : null}
              </View>

              {/* 7. Approx Budget (Optional, inline PKR badge) */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Approx Budget</Text>
                <View style={styles.budgetRow}>
                  <View style={styles.pkrBadge}>
                    <Text style={styles.pkrBadgeText}>PKR</Text>
                  </View>
                  <TextInput
                    value={approxBudget}
                    onChangeText={(t) => setApproxBudget(t.replace(/[^0-9,]/g, ''))}
                    placeholder="e.g. 150,000"
                    placeholderTextColor={theme.textMuted}
                    keyboardType="numeric"
                    style={styles.budgetInput}
                  />
                </View>
              </View>

              {/* 8. Links (Optional) */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Links</Text>
                <TextInput
                  value={links}
                  onChangeText={setLinks}
                  placeholder="https://..."
                  placeholderTextColor={theme.textMuted}
                  keyboardType="url"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={styles.pillInput}
                />
              </View>

              {/* 9. Brief File (Optional Upload via expo-document-picker) */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Brief File</Text>
                {briefFile ? (
                  <View style={styles.fileSelectedCard}>
                    <View style={styles.fileIconWrap}>
                      <Ionicons name="document-text-outline" size={20} color={BrandColors.primary} />
                    </View>
                    <View style={styles.fileMetaCol}>
                      <Text style={styles.fileName} numberOfLines={1}>
                        {briefFile.name}
                      </Text>
                      <View style={styles.fileSizeBadge}>
                        <Text style={styles.fileSizeText}>{formatFileSize(briefFile.size)}</Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setBriefFile(null);
                      }}
                      activeOpacity={0.7}
                      accessibilityRole="button"
                      accessibilityLabel="Remove brief file"
                      style={styles.removeFileBtn}>
                      <Ionicons name="close" size={18} color={theme.textSecondary} />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <HapticPressable
                    haptic="light"
                    scaleTo={0.985}
                    borderRadius={18}
                    onPress={handlePickBriefFile}
                    accessibilityRole="button"
                    accessibilityLabel="Upload brief file"
                    style={styles.uploadBox}>
                    <View style={styles.uploadIconCircle}>
                      <Ionicons name="cloud-upload-outline" size={20} color={BrandColors.primary} />
                    </View>
                    <View style={styles.flexOne}>
                      <Text style={styles.uploadTitle}>Upload Project Brief</Text>
                      <Text style={styles.uploadHint}>PDF, DOC, DOCX, or Image</Text>
                    </View>
                    <Ionicons name="add-circle-outline" size={20} color={BrandColors.primary} />
                  </HapticPressable>
                )}
              </View>

              {/* 10. Timeline / Upto (3-Column Split Dropdown Row) */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Timeline / Upto</Text>
                <View style={styles.timelineRow}>
                  <HapticPressable
                    haptic="selection"
                    scaleTo={0.98}
                    borderRadius={999}
                    onPress={() => setActivePicker('day')}
                    accessibilityRole="button"
                    accessibilityLabel="Select day"
                    style={styles.timelinePill}>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.timelineText,
                        !selectedDay && styles.dropdownPlaceholder,
                      ]}>
                      {selectedDay || 'Day'}
                    </Text>
                    <Ionicons name="chevron-down" size={14} color={theme.textMuted} />
                  </HapticPressable>

                  <HapticPressable
                    haptic="selection"
                    scaleTo={0.98}
                    borderRadius={999}
                    onPress={() => setActivePicker('month')}
                    accessibilityRole="button"
                    accessibilityLabel="Select month"
                    style={styles.timelinePill}>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.timelineText,
                        !selectedMonthLabel && styles.dropdownPlaceholder,
                      ]}>
                      {selectedMonthLabel || 'Month'}
                    </Text>
                    <Ionicons name="chevron-down" size={14} color={theme.textMuted} />
                  </HapticPressable>

                  <HapticPressable
                    haptic="selection"
                    scaleTo={0.98}
                    borderRadius={999}
                    onPress={() => setActivePicker('year')}
                    accessibilityRole="button"
                    accessibilityLabel="Select year"
                    style={styles.timelinePill}>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.timelineText,
                        !selectedYear && styles.dropdownPlaceholder,
                      ]}>
                      {selectedYear || 'Year'}
                    </Text>
                    <Ionicons name="chevron-down" size={14} color={theme.textMuted} />
                  </HapticPressable>
                </View>
              </View>

              {/* 11. Submit CTA */}
              <HapticPressable
                haptic="medium"
                scaleTo={0.97}
                borderRadius={999}
                disabled={submitting}
                onPress={handleSubmit}
                accessibilityRole="button"
                accessibilityLabel="Submit Application"
                style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}>
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.submitBtnText}>Submit Application</Text>
                    <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
                  </>
                )}
              </HapticPressable>
            </ScrollView>
          </KeyboardAvoidingView>

          {/* Industry Searchable Bottom Sheet */}
          <BottomSheet
            visible={activePicker === 'industry'}
            onClose={() => {
              setIndustrySearch('');
              setActivePicker(null);
            }}>
            <View style={[styles.sheetBody, { backgroundColor: theme.surface }]}>
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>Select Industry / Category</Text>
                <TouchableOpacity
                  onPress={() => {
                    setIndustrySearch('');
                    setActivePicker(null);
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <Ionicons name="close" size={22} color={theme.textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.sheetSearchBox}>
                <Ionicons name="search-outline" size={16} color={BrandColors.primary} />
                <TextInput
                  value={industrySearch}
                  onChangeText={setIndustrySearch}
                  placeholder="Search 30 industries..."
                  placeholderTextColor={theme.textMuted}
                  style={styles.sheetSearchInput}
                  autoCorrect={false}
                />
              </View>

              <ScrollView
                style={styles.sheetList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled">
                {filteredIndustries.map((cat) => {
                  const selected = selectedIndustry?.id === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      activeOpacity={0.75}
                      onPress={() => handleSelectIndustry(cat)}
                      style={[styles.sheetOptionRow, selected && styles.sheetOptionSelected]}>
                      <Ionicons
                        name={cat.icon}
                        size={17}
                        color={selected ? BrandColors.primary : cat.accentColor}
                      />
                      <Text
                        style={[styles.sheetOptionText, selected && styles.sheetOptionTextSelected]}
                        numberOfLines={1}>
                        {cat.title}
                      </Text>
                      {selected ? (
                        <Ionicons name="checkmark-circle" size={18} color={BrandColors.primary} />
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </BottomSheet>

          {/* Dependent Services Bottom Sheet */}
          <BottomSheet
            visible={activePicker === 'service'}
            onClose={() => setActivePicker(null)}>
            <View style={[styles.sheetBody, { backgroundColor: theme.surface }]}>
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle} numberOfLines={1}>
                  {selectedIndustry ? `${selectedIndustry.title} Services` : 'Select Service'}
                </Text>
                <TouchableOpacity
                  onPress={() => setActivePicker(null)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <Ionicons name="close" size={22} color={theme.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.sheetList} showsVerticalScrollIndicator={false}>
                {(selectedIndustry?.services ?? []).map((srv) => {
                  const selected = selectedService === srv;
                  return (
                    <TouchableOpacity
                      key={srv}
                      activeOpacity={0.75}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setSelectedService(srv);
                        setErrors((prev) => ({ ...prev, service: undefined }));
                        setActivePicker(null);
                      }}
                      style={[styles.sheetOptionRow, selected && styles.sheetOptionSelected]}>
                      <Text
                        style={[styles.sheetOptionText, selected && styles.sheetOptionTextSelected]}>
                        {srv}
                      </Text>
                      {selected ? (
                        <Ionicons name="checkmark-circle" size={18} color={BrandColors.primary} />
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </BottomSheet>

          {/* Day / Month / Year Picker Bottom Sheet */}
          <BottomSheet
            visible={activePicker === 'day' || activePicker === 'month' || activePicker === 'year'}
            onClose={() => setActivePicker(null)}>
            <View style={[styles.sheetBody, { backgroundColor: theme.surface }]}>
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>
                  {activePicker === 'day'
                    ? 'Select Day'
                    : activePicker === 'month'
                      ? 'Select Month'
                      : 'Select Year'}
                </Text>
                <TouchableOpacity
                  onPress={() => setActivePicker(null)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <Ionicons name="close" size={22} color={theme.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.sheetList} showsVerticalScrollIndicator={false}>
                {activePicker === 'day'
                  ? availableDays.map((day) => {
                      const selected = selectedDay === day;
                      return (
                        <TouchableOpacity
                          key={day}
                          activeOpacity={0.75}
                          onPress={() => {
                            Haptics.selectionAsync().catch(() => {});
                            setSelectedDay(day);
                            setActivePicker(null);
                          }}
                          style={[styles.sheetOptionRow, selected && styles.sheetOptionSelected]}>
                          <Text
                            style={[
                              styles.sheetOptionText,
                              styles.tabularText,
                              selected && styles.sheetOptionTextSelected,
                            ]}>
                            {day}
                          </Text>
                          {selected ? (
                            <Ionicons name="checkmark-circle" size={18} color={BrandColors.primary} />
                          ) : null}
                        </TouchableOpacity>
                      );
                    })
                  : activePicker === 'month'
                    ? ADPRO_MONTHS.map((m) => {
                        const selected = selectedMonth === m.value;
                        return (
                          <TouchableOpacity
                            key={m.label}
                            activeOpacity={0.75}
                            onPress={() => handleSelectMonth(m.value)}
                            style={[styles.sheetOptionRow, selected && styles.sheetOptionSelected]}>
                            <Text
                              style={[
                                styles.sheetOptionText,
                                selected && styles.sheetOptionTextSelected,
                              ]}>
                              {m.label}
                            </Text>
                            {selected ? (
                              <Ionicons
                                name="checkmark-circle"
                                size={18}
                                color={BrandColors.primary}
                              />
                            ) : null}
                          </TouchableOpacity>
                        );
                      })
                    : ADPRO_YEARS.map((yr) => {
                        const selected = selectedYear === yr;
                        return (
                          <TouchableOpacity
                            key={yr}
                            activeOpacity={0.75}
                            onPress={() => handleSelectYear(yr)}
                            style={[styles.sheetOptionRow, selected && styles.sheetOptionSelected]}>
                            <Text
                              style={[
                                styles.sheetOptionText,
                                styles.tabularText,
                                selected && styles.sheetOptionTextSelected,
                              ]}>
                              {yr}
                            </Text>
                            {selected ? (
                              <Ionicons
                                name="checkmark-circle"
                                size={18}
                                color={BrandColors.primary}
                              />
                            ) : null}
                          </TouchableOpacity>
                        );
                      })}
              </ScrollView>
            </View>
          </BottomSheet>

          {/* Glassmorphic Confirmation Modal */}
          <Modal
            visible={Boolean(confirmation)}
            transparent
            animationType="fade"
            onRequestClose={handleCloseConfirmation}>
            <View style={styles.confirmBackdrop}>
              <Animated.View
                entering={reduceMotion ? undefined : ZoomIn.duration(220)}
                style={styles.confirmCardWrap}>
                <GlassSurface borderRadius={24} style={styles.confirmCard}>
                  <View style={styles.confirmIconCircle}>
                    <Ionicons name="checkmark" size={28} color="#FFFFFF" />
                  </View>
                  <Text style={styles.confirmTitle}>Application Submitted</Text>
                  <Text style={styles.confirmSubtitle}>
                    Our AdPro team has received your brief for{' '}
                    <Text style={styles.confirmBold}>{confirmation?.service}</Text> under{' '}
                    <Text style={styles.confirmBold}>{confirmation?.industry}</Text>. We will reach
                    out shortly.
                  </Text>
                  <View style={styles.refPill}>
                    <Text style={styles.refText}>Ref: {confirmation?.referenceId}</Text>
                  </View>
                  <HapticPressable
                    haptic="light"
                    scaleTo={0.97}
                    borderRadius={999}
                    onPress={handleCloseConfirmation}
                    style={styles.confirmBtn}>
                    <Text style={styles.confirmBtnText}>Back to AdPro Services</Text>
                  </HapticPressable>
                </GlassSurface>
              </Animated.View>
            </View>
          </Modal>
        </Animated.View>
      </SwipeBackContainer>
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    overlay: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      zIndex: 45,
    },
    root: {
      flex: 1,
    },
    flexOne: {
      flex: 1,
    },
    topWash: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingBottom: 12,
      gap: 12,
    },
    backBtn: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.card,
    },
    headerCenter: {
      flex: 1,
      alignItems: 'center',
    },
    headerTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 20,
      lineHeight: 26,
      letterSpacing: -0.6,
      color: t.text,
      includeFontPadding: false,
    },
    headerSub: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 12,
      lineHeight: 16,
      color: t.textMuted,
      marginTop: 2,
      includeFontPadding: false,
    },
    headerSpacer: {
      width: 38,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 8,
      gap: 14,
    },
    fieldGroup: {
      gap: 6,
    },
    label: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 13,
      lineHeight: 18,
      color: t.text,
      paddingStart: 4,
      includeFontPadding: false,
    },
    requiredMark: {
      color: BrandColors.primary,
    },
    pillInput: {
      height: 50,
      borderRadius: Radii.pill,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 18,
      fontFamily: SwitzerFonts.regular,
      fontSize: 14.5,
      color: t.text,
      includeFontPadding: false,
      ...Shadows.card,
    },
    inputError: {
      borderColor: BrandColors.primary,
    },
    errorText: {
      fontFamily: SwitzerFonts.medium,
      fontSize: 12,
      color: BrandColors.primary,
      paddingStart: 8,
      includeFontPadding: false,
    },
    dropdownPill: {
      height: 50,
      borderRadius: Radii.pill,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 18,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      ...Shadows.card,
    },
    dropdownDisabled: {
      opacity: 0.72,
    },
    dropdownText: {
      flex: 1,
      fontFamily: SwitzerFonts.medium,
      fontSize: 14.5,
      color: t.text,
      includeFontPadding: false,
    },
    dropdownPlaceholder: {
      fontFamily: SwitzerFonts.regular,
      color: t.textMuted,
    },
    budgetRow: {
      height: 50,
      borderRadius: Radii.pill,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      paddingStart: 8,
      paddingEnd: 18,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      ...Shadows.card,
    },
    pkrBadge: {
      height: 34,
      paddingHorizontal: 12,
      borderRadius: 999,
      backgroundColor: t.scheme === 'dark' ? t.primaryTint : '#FFF1F2',
      alignItems: 'center',
      justifyContent: 'center',
    },
    pkrBadgeText: {
      fontFamily: SwitzerFonts.bold,
      fontSize: 12,
      color: BrandColors.primary,
      letterSpacing: 0.4,
      includeFontPadding: false,
    },
    budgetInput: {
      flex: 1,
      fontFamily: SwitzerFonts.medium,
      fontSize: 14.5,
      color: t.text,
      fontVariant: ['tabular-nums'],
      paddingVertical: 0,
      includeFontPadding: false,
    },
    uploadBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderRadius: 18,
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: withAlpha(BrandColors.primary, 0.35),
      backgroundColor: t.surface,
    },
    uploadIconCircle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: t.scheme === 'dark' ? t.primaryTint : '#FFF1F2',
      alignItems: 'center',
      justifyContent: 'center',
    },
    uploadTitle: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 14,
      color: t.text,
      includeFontPadding: false,
    },
    uploadHint: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 12,
      color: t.textMuted,
      marginTop: 2,
      includeFontPadding: false,
    },
    fileSelectedCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingStart: 14,
      paddingEnd: 6,
      paddingVertical: 8,
      borderRadius: 18,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      ...Shadows.card,
    },
    fileIconWrap: {
      width: 38,
      height: 38,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.primaryTint : '#FFF1F2',
      alignItems: 'center',
      justifyContent: 'center',
    },
    fileMetaCol: {
      flex: 1,
      gap: 4,
    },
    fileName: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 13.5,
      color: t.text,
      includeFontPadding: false,
    },
    fileSizeBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
      backgroundColor: t.surfaceAlt,
    },
    fileSizeText: {
      fontFamily: SwitzerFonts.medium,
      fontSize: 11,
      color: t.textSecondary,
      fontVariant: ['tabular-nums'],
      includeFontPadding: false,
    },
    removeFileBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
    timelineRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    timelinePill: {
      flex: 1,
      height: 48,
      borderRadius: Radii.pill,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 4,
      ...Shadows.card,
    },
    timelineText: {
      flex: 1,
      fontFamily: SwitzerFonts.medium,
      fontSize: 13.5,
      color: t.text,
      fontVariant: ['tabular-nums'],
      includeFontPadding: false,
    },
    submitBtn: {
      marginTop: 10,
      height: 52,
      borderRadius: Radii.pill,
      backgroundColor: BrandColors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      ...Shadows.buttonGlow,
    },
    submitBtnDisabled: {
      opacity: 0.7,
    },
    submitBtnText: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 15.5,
      color: '#FFFFFF',
      includeFontPadding: false,
    },
    sheetBody: {
      padding: 20,
      maxHeight: 440,
      gap: 12,
    },
    sheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    sheetTitle: {
      flex: 1,
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 18,
      color: t.text,
      includeFontPadding: false,
    },
    sheetSearchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 42,
      borderRadius: 999,
      backgroundColor: t.surfaceAlt,
      paddingHorizontal: 14,
      gap: 8,
    },
    sheetSearchInput: {
      flex: 1,
      fontFamily: SwitzerFonts.regular,
      fontSize: 14,
      color: t.text,
      paddingVertical: 0,
      includeFontPadding: false,
    },
    sheetList: {
      maxHeight: 310,
    },
    sheetOptionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderRadius: 12,
      marginBottom: 6,
      backgroundColor: t.surfaceAlt,
    },
    sheetOptionSelected: {
      backgroundColor: t.scheme === 'dark' ? t.primaryTint : '#FFF1F2',
    },
    sheetOptionText: {
      flex: 1,
      fontFamily: SwitzerFonts.medium,
      fontSize: 14,
      color: t.text,
      includeFontPadding: false,
    },
    sheetOptionTextSelected: {
      fontFamily: SwitzerFonts.semibold,
      color: BrandColors.primary,
    },
    tabularText: {
      fontVariant: ['tabular-nums'],
    },
    confirmBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.5)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    confirmCardWrap: {
      width: '100%',
      maxWidth: 360,
    },
    confirmCard: {
      padding: 24,
      alignItems: 'center',
      backgroundColor: t.scheme === 'dark' ? 'rgba(24,24,27,0.92)' : 'rgba(255,255,255,0.94)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 12,
    },
    confirmIconCircle: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: '#10B981',
      alignItems: 'center',
      justifyContent: 'center',
    },
    confirmTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.6,
      color: t.text,
      textAlign: 'center',
      includeFontPadding: false,
    },
    confirmSubtitle: {
      fontFamily: SwitzerFonts.regular,
      fontSize: 14,
      lineHeight: 20,
      color: t.textSecondary,
      textAlign: 'center',
      includeFontPadding: false,
    },
    confirmBold: {
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    refPill: {
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: t.surfaceAlt,
    },
    refText: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 12.5,
      color: t.text,
      fontVariant: ['tabular-nums'],
      includeFontPadding: false,
    },
    confirmBtn: {
      marginTop: 6,
      width: '100%',
      height: 48,
      borderRadius: 999,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    confirmBtnText: {
      fontFamily: SwitzerFonts.semibold,
      fontSize: 15,
      color: '#FFFFFF',
      includeFontPadding: false,
    },
  });
