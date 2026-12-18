import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInRight, ZoomIn, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, TextInput } from '@/components/ui/AppText';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SwipeBackContainer, SwipeBackHandle } from '@/components/navigation/SwipeBackContainer';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HomeTopBar } from '@/features/home/HomeTopBar';
import { BrandColors } from '@/constants/theme';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { AdTalentJob } from './adTalentData';
import { CoinCostPill } from './CoinCostPill';
import { appToast } from '@/lib/toast';
import { getAdCoinBalance, spendAdCoins } from '@/features/wallet/walletData';

interface Props {
  job: AdTalentJob;
  onBack: (source?: 'hardware' | 'button' | 'gesture', slid?: boolean) => void;
  /** Called after the application is submitted, when the user taps "Back to jobs". */
  onDone: () => void;
  onSubmitted: () => void;
}

const Field: React.FC<{
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  error?: string;
  keyboardType?: React.ComponentProps<typeof TextInput>['keyboardType'];
  multiline?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words';
}> = ({ label, value, onChangeText, placeholder, error, keyboardType, multiline, autoCapitalize }) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[styles.input, multiline && styles.inputMulti, !!error && styles.inputError]}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

/** Application form: contact details, resume and a short cover note, then a confirmation. */
export const AdTalentApplyView: React.FC<Props> = ({ job, onBack, onDone, onSubmitted }) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const swipeBackRef = useRef<SwipeBackHandle>(null);
  const sticky = useStickyBar(180);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [resume, setResume] = useState(false);
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);

  const errors = {
    name: name.trim() ? '' : 'Enter your full name',
    phone: phone.trim().length >= 7 ? '' : 'Enter a valid phone number',
    email: /\S+@\S+\.\S+/.test(email.trim()) ? '' : 'Enter a valid email',
    resume: resume ? '' : 'Attach your resume',
  };
  const valid = !errors.name && !errors.phone && !errors.email && !errors.resume;

  const submit = () => {
    setTried(true);
    if (!valid) return;
    if (!spendAdCoins(job.coinCost, `Applied to ${job.title}`)) {
      appToast.warning(
        'Insufficient AdCoins',
        `You need ${job.coinCost - getAdCoinBalance()} more AdCoins to apply. Top up from My Wallet.`,
      );
      return;
    }
    setSent(true);
    onSubmitted();
  };

  return (
    <SwipeBackContainer
      ref={swipeBackRef}
      onBack={onBack}
      backgroundColor={theme.canvas}
      previousMounted
      renderPrevious={() => null}>
      <Animated.View
        entering={reduceMotion ? undefined : FadeInRight.duration(240)}
        style={[styles.root, { backgroundColor: theme.canvas }]}>
        <ScreenStatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
        <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Animated.ScrollView
            ref={sticky.scrollRef}
            onScroll={sticky.onScroll}
            scrollEventThrottle={16}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE }}>
            <LinearGradient
              colors={[theme.washPink, theme.canvas]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
              <HomeTopBar
                tone="onLight"
                hideBrandAndSearch
                hideBell
                onBack={() => swipeBackRef.current?.goBack()}
              />
              <Text style={styles.screenTitle} accessibilityRole="header">
                {sent ? 'Application sent' : 'Apply to this job'}
              </Text>
              <View style={styles.summary}>
                <LinearGradient
                  colors={job.avatarColors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.avatar}>
                  <Text style={styles.avatarText}>{job.initials}</Text>
                </LinearGradient>
                <View style={styles.summaryText}>
                  <Text style={styles.summaryTitle}>{job.title}</Text>
                  <Text style={styles.summaryCompany}>
                    {job.company} · {job.location}
                  </Text>
                </View>
              </View>
            </LinearGradient>

            {sent ? (
              <Animated.View entering={reduceMotion ? undefined : ZoomIn.duration(260)} style={styles.successWrap}>
                <View style={styles.successIcon}>
                  <Ionicons name="checkmark" size={34} color="#FFFFFF" />
                </View>
                <Text style={styles.successTitle}>You’re all set!</Text>
                <Text style={styles.successSub}>
                  {job.company} has received your application for {job.title}. We’ll notify you when they respond.
                </Text>
                <HapticPressable
                  haptic="medium"
                  scaleTo={0.97}
                  borderRadius={18}
                  onPress={onDone}
                  accessibilityRole="button"
                  style={styles.primaryBtn}>
                  <Text style={styles.primaryText}>Back to jobs</Text>
                </HapticPressable>
              </Animated.View>
            ) : (
              <View style={styles.form}>
                <Field
                  label="Full name"
                  value={name}
                  onChangeText={setName}
                  placeholder="Your name"
                  autoCapitalize="words"
                  error={tried ? errors.name : ''}
                />
                <Field
                  label="Phone number"
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="03XX XXXXXXX"
                  keyboardType="phone-pad"
                  error={tried ? errors.phone : ''}
                />
                <Field
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  error={tried ? errors.email : ''}
                />

                <View style={styles.field}>
                  <Text style={styles.label}>Resume</Text>
                  <HapticPressable
                    haptic="selection"
                    scaleTo={0.98}
                    borderRadius={14}
                    onPress={() => setResume((v) => !v)}
                    accessibilityRole="button"
                    accessibilityLabel={resume ? 'Remove resume' : 'Attach resume'}
                    style={[styles.upload, tried && !!errors.resume && styles.inputError]}>
                    <Ionicons
                      name={resume ? 'document-text' : 'cloud-upload-outline'}
                      size={20}
                      color={BrandColors.primary}
                    />
                    <Text style={styles.uploadText} numberOfLines={1}>
                      {resume ? 'Resume.pdf attached' : 'Upload your resume (PDF)'}
                    </Text>
                    {resume ? <Ionicons name="close-circle" size={18} color={theme.textMuted} /> : null}
                  </HapticPressable>
                  {tried && errors.resume ? <Text style={styles.errorText}>{errors.resume}</Text> : null}
                </View>

                <Field
                  label="Cover note (optional)"
                  value={note}
                  onChangeText={setNote}
                  placeholder="Tell them why you’re a great fit"
                  multiline
                />

                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 13, color: theme.textMuted }}>AdCoins cost</Text>
                  <CoinCostPill cost={job.coinCost} />
                </View>

                <HapticPressable
                  haptic="medium"
                  scaleTo={0.97}
                  borderRadius={18}
                  onPress={submit}
                  accessibilityRole="button"
                  accessibilityLabel="Submit application"
                  style={styles.primaryBtn}>
                  <Text style={styles.primaryText}>Submit Application</Text>
                </HapticPressable>
              </View>
            )}
            <PoweredBy />
          </Animated.ScrollView>
        </KeyboardAvoidingView>
        <StickyTopBar
          logo="adtalent"
          sticky={sticky}
          title="Apply"
          onBack={() => swipeBackRef.current?.goBack()}
        />
      </Animated.View>
    </SwipeBackContainer>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: { flex: 1 },
    header: { paddingHorizontal: 20, paddingBottom: 16, gap: 14 },
    screenTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.5,
      includeFontPadding: false,
      color: t.text,
    },
    summary: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: t.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: t.border,
      padding: 12,
    },
    avatar: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: '#FFFFFF', fontSize: 15, fontFamily: SwitzerFonts.black },
    summaryText: { flex: 1, minWidth: 0 },
    summaryTitle: { fontFamily: SuisseFonts.worksMedium, fontSize: 16, color: t.text },
    summaryCompany: { fontSize: 12, color: t.textMuted, marginTop: 2 },
    form: { paddingHorizontal: 20, paddingTop: 8, gap: 14 },
    field: { gap: 6 },
    label: { fontSize: 13, fontFamily: SwitzerFonts.medium, color: t.text },
    input: {
      minHeight: 48,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.surface,
      paddingHorizontal: 14,
      fontFamily: SwitzerFonts.regular,
      fontSize: 14,
      color: t.text,
    },
    inputMulti: { minHeight: 110, paddingTop: 12 },
    inputError: { borderColor: BrandColors.primary },
    errorText: { fontSize: 12, color: BrandColors.primary },
    upload: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      minHeight: 48,
      borderRadius: 14,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: t.border,
      backgroundColor: t.surface,
      paddingHorizontal: 14,
    },
    uploadText: { flex: 1, fontSize: 14, color: t.text },
    primaryBtn: {
      minHeight: 52,
      borderRadius: 18,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'stretch',
      marginTop: 6,
    },
    primaryText: { fontSize: 16, fontFamily: SwitzerFonts.bold, color: '#FFFFFF' },
    successWrap: { alignItems: 'center', paddingHorizontal: 28, paddingTop: 36, gap: 12 },
    successIcon: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: '#0E9F6E',
      alignItems: 'center',
      justifyContent: 'center',
    },
    successTitle: { fontFamily: SuisseFonts.worksMedium, fontSize: 22, color: t.text },
    successSub: { fontSize: 14, lineHeight: 20, color: t.textMuted, textAlign: 'center', marginBottom: 12 },
  });
