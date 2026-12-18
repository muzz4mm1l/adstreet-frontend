import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { Text, TextInput, AnimatedText } from '@/components/ui/AppText';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, Radii, Shadows, iosShadow } from '@/constants/theme';
import {
  addPaymentMethod,
  removePaymentMethod,
  setDefaultPaymentMethod,
  toggleTwoFactorAuth,
  useAccountState,
} from '@/store/account';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { appToast } from '@/lib/toast';
import { AccountProfileHeader } from './AccountProfileHeader';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

interface SubViewProps {
  onBack: () => void;
  onEditProfile: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Payment Methods screen reachable from Account & Settings. */
export const PaymentMethodsView: React.FC<SubViewProps> = ({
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

  const [addOpen, setAddOpen] = useState(false);
  const [brand, setBrand] = useState('Visa');
  const [last4, setLast4] = useState('');
  const [expiry, setExpiry] = useState('');
  const [formErr, setFormErr] = useState<string | null>(null);

  const handleSaveCard = () => {
    const cleanDigits = last4.replace(/\D/g, '');
    if (cleanDigits.length < 4 || !expiry.trim()) {
      setFormErr('Enter at least 4 card digits and expiry (MM/YY).');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return;
    }
    setFormErr(null);
    const digits = cleanDigits.slice(-4);
    addPaymentMethod(brand, cleanDigits, expiry.trim());
    setLast4('');
    setExpiry('');
    setAddOpen(false);
    appToast.success('Card added', `${brand} ending in ${digits} is now your default method.`);
  };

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

        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Payment Methods</Text>
          <HapticPressable
            haptic="light"
            scaleTo={0.96}
            borderRadius={10}
            onPress={() => setAddOpen(true)}
            style={styles.addBtn}>
            <Text style={styles.addBtnText}>Add Card</Text>
          </HapticPressable>
        </View>

        <View style={styles.list}>
          {account.paymentMethods.map((pm) => (
            <HapticPressable
              key={pm.id}
              haptic="selection"
              scaleTo={0.985}
              borderRadius={10}
              onPress={() => setDefaultPaymentMethod(pm.id)}
              style={styles.cardRow}>
              <View style={styles.rowLeft}>
                <View style={styles.iconBox}>
                  <Ionicons name="card-outline" size={18} color={BrandColors.primary} />
                </View>
                <View style={styles.textCol}>
                  <Text style={styles.rowTitle}>
                    {pm.brand} ending in {pm.last4}
                  </Text>
                  <Text style={styles.rowSub}>
                    Expires {pm.expiry} {pm.isDefault ? '· Default' : ''}
                  </Text>
                </View>
              </View>

              <View style={styles.pmActions}>
                {pm.isDefault && (
                  <Ionicons name="checkmark-circle" size={20} color={BrandColors.primary} />
                )}
                <HapticPressable
                  haptic="light"
                  hitSlop={8}
                  borderRadius={10}
                  onPress={() => removePaymentMethod(pm.id)}>
                  <Ionicons name="trash-outline" size={17} color={theme.textMuted} />
                </HapticPressable>
              </View>
            </HapticPressable>
          ))}

          {account.paymentMethods.length === 0 && (
            <View style={styles.emptyCard}>
              <Text style={styles.rowSub}>
                No saved payment methods yet. Add a card to top up AdCoin faster.
              </Text>
            </View>
          )}
        </View>
        <PoweredBy />
      </Animated.ScrollView>
      <StickyTopBar sticky={sticky} title="Payment Methods" logo="adstreet" onBack={onBack} />

      <BottomSheet visible={addOpen} onClose={() => setAddOpen(false)}>
        <Text style={styles.sheetTitle}>Add Payment Card</Text>
        <View style={styles.brandPills}>
          {['Visa', 'Mastercard', 'PayPak'].map((b) => (
            <HapticPressable
              key={b}
              haptic="selection"
              borderRadius={Radii.pill}
              onPress={() => setBrand(b)}
              style={[styles.brandPill, brand === b && styles.brandPillActive]}>
              <Text style={[styles.brandText, brand === b && styles.brandTextActive]}>
                {b}
              </Text>
            </HapticPressable>
          ))}
        </View>

        <TextInput
          value={last4}
          onChangeText={setLast4}
          placeholder="Last 4 digits (e.g. 4242)"
          placeholderTextColor={theme.textMuted}
          keyboardType="number-pad"
          maxLength={4}
          style={styles.sheetInput}
        />
        <TextInput
          value={expiry}
          onChangeText={setExpiry}
          placeholder="Expiry (MM/YY)"
          placeholderTextColor={theme.textMuted}
          maxLength={5}
          style={styles.sheetInput}
        />
        {formErr && <Text style={styles.errText}>{formErr}</Text>}

        <HapticPressable
          haptic="medium"
          borderRadius={14}
          onPress={handleSaveCard}
          style={styles.primaryCta}>
          <Text style={styles.primaryCtaText}>Save Card</Text>
        </HapticPressable>
      </BottomSheet>
    </View>
  );
};

/** Security settings reachable from Account & Settings. */
export const SecuritySettingsView: React.FC<SubViewProps> = ({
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
  const [passwordSent, setPasswordSent] = useState(false);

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

        <Text style={styles.sectionTitle}>Security</Text>

        <View style={styles.list}>
          <View style={styles.cardRow}>
            <View style={styles.rowLeft}>
              <View style={styles.iconBox}>
                <Ionicons name="shield-checkmark-outline" size={18} color={BrandColors.primary} />
              </View>
              <View style={styles.textCol}>
                <Text style={styles.rowTitle}>Two-Factor Authentication</Text>
                <Text style={styles.rowSub}>Verify sign-ins with SMS OTP</Text>
              </View>
            </View>
            <Switch
              value={account.twoFactorEnabled}
              onValueChange={() => {
                Haptics.selectionAsync().catch(() => {});
                toggleTwoFactorAuth();
              }}
              trackColor={{ false: theme.surfaceAlt, true: '#34C759' }}
              thumbColor="#FFFFFF"
              ios_backgroundColor={theme.surfaceAlt}
              accessibilityLabel="Two-Factor Authentication"
            />
          </View>

          <HapticPressable
            haptic="light"
            scaleTo={0.985}
            borderRadius={10}
            onPress={() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
              setPasswordSent(true);
            }}
            style={styles.cardRow}>
            <View style={styles.rowLeft}>
              <View style={styles.iconBox}>
                <Ionicons name="key-outline" size={18} color={BrandColors.primary} />
              </View>
              <View style={styles.textCol}>
                <Text style={styles.rowTitle}>Change Password</Text>
                <Text style={styles.rowSub}>
                  {passwordSent
                    ? 'Password reset link sent to your email'
                    : 'Send a secure password reset link'}
                </Text>
              </View>
            </View>
            <Ionicons
              name={passwordSent ? 'checkmark-circle' : 'chevron-forward'}
              size={18}
              color={passwordSent ? '#10B981' : theme.textMuted}
            />
          </HapticPressable>

          <View style={styles.cardRow}>
            <View style={styles.rowLeft}>
              <View style={styles.iconBox}>
                <Ionicons name="phone-portrait-outline" size={18} color={BrandColors.primary} />
              </View>
              <View style={styles.textCol}>
                <Text style={styles.rowTitle}>Active Session</Text>
                <Text style={styles.rowSub}>This device · {account.city}</Text>
              </View>
            </View>
          </View>
        </View>
        <PoweredBy />
      </Animated.ScrollView>
      <StickyTopBar sticky={sticky} title="Security" logo="adstreet" onBack={onBack} />
    </View>
  );
};

const FAQ_ITEMS = [
  {
    q: 'How does AdCoin work on AdStreet?',
    a: 'AdCoins let you feature your posted ads on AdBazaar and highlight proposals to verified brands.',
  },
  {
    q: 'How can I verify my profile badge?',
    a: 'Complete your portfolio, link at least one active social channel, and verify your phone number.',
  },
  {
    q: 'How do payments and escrow milestones stay protected?',
    a: 'Funds are released once both the ad creator and service provider confirm milestone delivery.',
  },
];

/** Help & Support screen reachable from Account & Settings and the SideDrawer. */
export const HelpSupportView: React.FC<SubViewProps> = ({
  onBack,
  onEditProfile,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = () => {
    if (!message.trim()) {
      appToast.error('Message required', 'Please describe your question before sending.');
      return;
    }
    setMessage('');
    setSent(true);
    appToast.success('Request submitted', 'Our Karachi support team will reply within 24h.');
  };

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

          <Text style={styles.sectionTitle}>Help & Support</Text>

          <View style={styles.list}>
            {FAQ_ITEMS.map((faq, i) => {
              const expanded = openFaq === i;
              return (
                <HapticPressable
                  key={faq.q}
                  haptic="light"
                  scaleTo={0.99}
                  borderRadius={10}
                  onPress={() => setOpenFaq(expanded ? null : i)}
                  style={styles.faqCard}>
                  <View style={styles.faqHeader}>
                    <Text style={styles.rowTitle}>{faq.q}</Text>
                    <Ionicons
                      name={expanded ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color={theme.textMuted}
                    />
                  </View>
                  {expanded && (
                    <AnimatedText entering={FadeInDown.duration(180)} style={styles.faqAnswer}>
                      {faq.a}
                    </AnimatedText>
                  )}
                </HapticPressable>
              );
            })}

            <View style={styles.supportCard}>
              <Text style={styles.rowTitle}>Message AdStreet Support</Text>
              <TextInput
                value={message}
                onChangeText={(txt) => {
                  setMessage(txt);
                  if (sent) setSent(false);
                }}
                placeholder="Describe your question or issue..."
                placeholderTextColor={theme.textMuted}
                multiline
                textAlignVertical="top"
                style={styles.supportInput}
              />
              {sent && (
                <Text style={styles.sentText}>
                  Ticket submitted. Our Karachi support team will reply within 24 hours.
                </Text>
              )}
              <HapticPressable
                haptic="medium"
                borderRadius={14}
                onPress={handleSubmit}
                style={styles.primaryCta}>
                <Text style={styles.primaryCtaText}>Send Message</Text>
              </HapticPressable>
            </View>
          </View>
          <PoweredBy />
        </Animated.ScrollView>
      </KeyboardAvoidingView>
      <StickyTopBar sticky={sticky} title="Help & Support" logo="adstreet" onBack={onBack} />
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: t.scheme === 'dark' ? t.canvas : '#F9F2F2',
    },
    flexOne: { flex: 1 },
    // cancels scrollContent's padding so the header spans the full width at the very top
    headerBleed: { marginHorizontal: -16, marginTop: -18, marginBottom: 18 },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 18,
    },
    headerRow: {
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
      marginBottom: 14,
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
    list: {
      gap: 10,
    },
    cardRow: {
      padding: 12,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.92)',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      ...iosShadow(Shadows.card),
    },
    rowLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
    },
    iconBox: {
      width: 36,
      height: 36,
      borderRadius: 9,
      backgroundColor: t.primaryTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textCol: {
      flex: 1,
      gap: 2,
    },
    rowTitle: {
      fontSize: 15,
      fontFamily: SwitzerFonts.medium,
      color: t.text,
      flexShrink: 1,
    },
    rowSub: {
      fontSize: 13,
      color: t.textSecondary,
    },
    pmActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    emptyCard: {
      padding: 18,
      borderRadius: 10,
      backgroundColor: t.surface,
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
    },
    sheetTitle: {
      fontSize: 18,
      fontFamily: SwitzerFonts.bold,
      color: t.text,
      marginBottom: 12,
    },
    brandPills: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 12,
    },
    brandPill: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: Radii.pill,
      backgroundColor: t.surfaceAlt,
    },
    brandPillActive: {
      backgroundColor: BrandColors.primary,
    },
    brandText: {
      fontSize: 14,
      color: t.text,
    },
    brandTextActive: {
      color: '#FFFFFF',
      fontFamily: SwitzerFonts.semibold,
    },
    sheetInput: {
      minHeight: 46,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.surfaceAlt,
      paddingHorizontal: 14,
      fontSize: 15,
      color: t.text,
      marginBottom: 10,
    },
    errText: {
      fontSize: 13,
      color: BrandColors.primary,
      marginBottom: 10,
    },
    primaryCta: {
      minHeight: 50,
      borderRadius: 14,
      backgroundColor: BrandColors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.buttonGlow,
    },
    primaryCtaText: {
      fontSize: 16,
      fontFamily: SwitzerFonts.semibold,
      color: '#FFFFFF',
    },
    faqCard: {
      padding: 13,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255, 255, 255, 0.92)',
      gap: 8,
      ...iosShadow(Shadows.card),
    },
    faqHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    faqAnswer: {
      fontSize: 14,
      lineHeight: 20,
      color: t.textSecondary,
    },
    supportCard: {
      padding: 14,
      borderRadius: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255, 255, 255, 0.85)',
      borderWidth: 1,
      borderColor: t.border,
      gap: 10,
      marginTop: 4,
      ...iosShadow(Shadows.card),
    },
    supportInput: {
      minHeight: 88,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: t.border,
      backgroundColor: t.surfaceAlt,
      padding: 12,
      fontSize: 15,
      color: t.text,
    },
    sentText: {
      fontSize: 13,
      color: '#10B981',
      fontFamily: SwitzerFonts.medium,
    },
  });
