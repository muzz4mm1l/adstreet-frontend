import React, { memo, useState } from 'react';
import { FlatList, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { CenterModal } from '@/components/ui/CenterModal';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { BrandColors, iosShadow, Radii, Shadows } from '@/constants/theme';
import { appToast } from '@/lib/toast';
import { useUnreadNotificationsCount } from '@/store/notifications';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import {
  WALLET_PALETTE,
  WalletTransaction,
  redeemAdPointsForCoins,
  useWalletStore,
} from './walletData';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const BRAND_EMBLEM = require('@/assets/images/splash-logo-clean.png');
export const ADCOIN_COIN_BG = require('@/assets/images/wallet/adcoin-icon.png');
export const ADCOIN_A_GLYPH = require('@/assets/images/wallet/adcoin-a.png');
export const ADPOINT_BG = require('@/assets/images/wallet/adpoint-icon.png');
export const ADPOINT_P_GLYPH = require('@/assets/images/wallet/adpoint-p.png');
export const LEVEL_STAR = require('@/assets/images/wallet/level-star.png');
export const TX_IN_ICON = require('@/assets/images/wallet/tx-in.png');
export const TX_OUT_ICON = require('@/assets/images/wallet/tx-out.png');

export const AdCoinEmblem: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
    <Image source={ADCOIN_COIN_BG} style={{ width: size, height: size }} contentFit="contain" />
    <Image
      source={ADCOIN_A_GLYPH}
      style={{ position: 'absolute', width: size * 0.45, height: size * 0.45 }}
      contentFit="contain"
    />
  </View>
);

export const AdPointEmblem: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
    <Image source={ADPOINT_BG} style={{ width: size, height: size }} contentFit="contain" />
    <Image
      source={ADPOINT_P_GLYPH}
      style={{ position: 'absolute', width: size * 0.34, height: size * 0.45 }}
      contentFit="contain"
    />
  </View>
);

export const TransactionRowCard = memo<{
  tx: WalletTransaction;
  index: number;
  reduceMotion: boolean;
}>(({ tx, index, reduceMotion }) => {
  const styles = useThemedStyles(createStyles);
  const isCredit = tx.kind === 'credit';
  return (
    <Animated.View
      entering={
        reduceMotion
          ? undefined
          : FadeInDown.delay(Math.min(index * 45, 220)).duration(240)
      }
      style={styles.txCard}>
      <View style={styles.txIconTile}>
        <Image
          source={isCredit ? TX_IN_ICON : TX_OUT_ICON}
          style={[
            styles.txArrowImg,
            { transform: [{ rotate: isCredit ? '90deg' : '-90deg' }] },
          ]}
          contentFit="contain"
        />
      </View>

      <View style={styles.txTextCol}>
        <Text maxFontSizeMultiplier={1.2} style={styles.txTitle} numberOfLines={1}>
          {tx.title}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.txTime} numberOfLines={1}>
          {tx.timestampLabel}
        </Text>
      </View>

      <Text maxFontSizeMultiplier={1.2} style={styles.txAmount}>
        {tx.amountLabel}
      </Text>
    </Animated.View>
  );
});

interface AdCoinsWalletViewProps {
  onBack: () => void;
  onOpenBuyCoins: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 338:4681 — My Wallet (AdCoins + AdPoints cards, Level progress bar, Transaction History). */
export const AdCoinsWalletView: React.FC<AdCoinsWalletViewProps> = ({
  onBack,
  onOpenBuyCoins,
  onPressBrand,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const sticky = useStickyBar(120);
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion() ?? false;
  const unreadCount = useUnreadNotificationsCount();
  const wallet = useWalletStore();
  const isDark = theme.scheme === 'dark';

  const [redeemOpen, setRedeemOpen] = useState(false);

  const washColors: readonly [string, string] = isDark
    ? [WALLET_PALETTE.darkTopWash, theme.canvas]
    : [WALLET_PALETTE.lightTopWash, WALLET_PALETTE.lightCanvas];

  const handleRedeem = () => {
    const ok = redeemAdPointsForCoins(100, 10);
    if (!ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      appToast.warning('Need 100 AdPoints', 'Earn more AdPoints through campaigns or coin packs.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setRedeemOpen(false);
  };

  return (
    <View style={styles.root}>
      <StickyTopBar sticky={sticky} title="ADSTREET" onBack={onBack} />
      <Animated.FlatList ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        data={wallet.transactions}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={Platform.OS === 'android'}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        contentContainerStyle={{
          paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE,
        }}
        ListHeaderComponent={
          <View>
            <LinearGradient
              colors={washColors}
              locations={[0, 1]}
              style={[
                styles.headerWash,
                { paddingTop: Math.max(insets.top, 12) + 4 },
              ]}>
              <View style={styles.topBar}>
                <View style={styles.topLeftGroup}>
                  <HapticPressable
                    haptic="light"
                    scaleTo={0.93}
                    borderRadius={18}
                    onPress={onBack}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                    style={styles.topCircleBtn}>
                    <Ionicons name="chevron-back" size={18} color={theme.text} />
                  </HapticPressable>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={onPressBrand}
                    accessibilityRole="button"
                    accessibilityLabel="AdStreet Home"
                    style={styles.brandBadge}>
                    <View style={styles.brandPill}>
                      <Text maxFontSizeMultiplier={1.2} style={styles.brandText}>
                        <Text style={styles.brandTextAd}>AD</Text>
                        <Text style={styles.brandTextStreet}>STREET</Text>
                      </Text>
                    </View>
                    <Image
                      source={BRAND_EMBLEM}
                      style={styles.brandEmblem}
                      contentFit="contain"
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.topRightGroup}>
                  {onOpenSearch && (
                    <HapticPressable
                      haptic="selection"
                      scaleTo={0.93}
                      borderRadius={18}
                      onPress={onOpenSearch}
                      hitSlop={6}
                      accessibilityRole="button"
                      accessibilityLabel="Search"
                      style={styles.topCircleBtn}>
                      <Ionicons name="search-outline" size={18} color={theme.text} />
                    </HapticPressable>
                  )}

                  {onOpenNotifications && (
                    <HapticPressable
                      haptic="light"
                      scaleTo={0.93}
                      borderRadius={18}
                      onPress={onOpenNotifications}
                      hitSlop={6}
                      accessibilityRole="button"
                      accessibilityLabel="Notifications"
                      style={styles.topCircleBtn}>
                      <Ionicons name="notifications-outline" size={18} color={theme.text} />
                      {unreadCount > 0 && <View style={styles.bellUnreadDot} />}
                    </HapticPressable>
                  )}
                </View>
              </View>

              <Text maxFontSizeMultiplier={1.2} style={styles.pageTitle}>
                My Wallet
              </Text>
            </LinearGradient>

            {/* AdCoins + AdPoints Twin Cards */}
            <View style={styles.metricsSection}>
              <View style={styles.twinRow}>
                <HapticPressable
                  haptic="light"
                  scaleTo={0.98}
                  borderRadius={16}
                  onPress={onOpenBuyCoins}
                  accessibilityRole="button"
                  accessibilityLabel="Buy AdCoins"
                  style={styles.metricCard}>
                  <View style={styles.metricLeft}>
                    <AdCoinEmblem size={40} />
                    <View style={styles.metricTextCol}>
                      <Text maxFontSizeMultiplier={1.15} style={styles.metricLabel}>
                        AdCoins
                      </Text>
                      <Text maxFontSizeMultiplier={1.2} style={styles.metricValue}>
                        {wallet.adCoins}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.plusCircle}>
                    <Ionicons name="add" size={16} color={theme.text} />
                  </View>
                </HapticPressable>

                <HapticPressable
                  haptic="light"
                  scaleTo={0.98}
                  borderRadius={16}
                  onPress={() => setRedeemOpen(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Convert AdPoints"
                  style={styles.metricCard}>
                  <View style={styles.metricLeft}>
                    <AdPointEmblem size={40} />
                    <View style={styles.metricTextCol}>
                      <Text maxFontSizeMultiplier={1.15} style={styles.metricLabel}>
                        AdPoints
                      </Text>
                      <Text maxFontSizeMultiplier={1.2} style={styles.metricValue}>
                        {wallet.adPoints}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.plusCircle}>
                    <Ionicons name="add" size={16} color={theme.text} />
                  </View>
                </HapticPressable>
              </View>

              {/* Level Progress Card */}
              <View style={styles.levelCard}>
                <Image source={LEVEL_STAR} style={styles.levelStar} contentFit="contain" />
                <View style={styles.levelBody}>
                  <View style={styles.levelTopLine}>
                    <Text maxFontSizeMultiplier={1.2} style={styles.levelTitle}>
                      Level {wallet.level}
                    </Text>
                    <Text maxFontSizeMultiplier={1.2} style={styles.levelRatio}>
                      <Text style={styles.levelRatioRed}>{wallet.levelXp}</Text>
                      /{wallet.levelTarget}
                    </Text>
                  </View>
                  <View style={styles.levelTrack}>
                    <View
                      style={[
                        styles.levelFill,
                        {
                          width: `${Math.min(
                            100,
                            Math.max(8, Math.round((wallet.levelXp / wallet.levelTarget) * 100)),
                          )}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>

              <Text maxFontSizeMultiplier={1.25} style={styles.historyTitle}>
                Transaction History
              </Text>
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <View style={styles.txPad}>
            <TransactionRowCard
              tx={item}
              index={index}
              reduceMotion={reduceMotion}
            />
          </View>
        )}
      />

      {/* Convert AdPoints Modal */}
      <CenterModal visible={redeemOpen} onClose={() => setRedeemOpen(false)}>
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text maxFontSizeMultiplier={1.2} style={styles.modalTitle}>
              Redeem AdPoints
            </Text>
            <TouchableOpacity onPress={() => setRedeemOpen(false)} hitSlop={10}>
              <Ionicons name="close" size={22} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
          <Text maxFontSizeMultiplier={1.3} style={styles.modalSubtitle}>
            Convert 100 AdPoints into +10 AdCoins to boost listings and book Gurus faster.
          </Text>
          <HapticPressable
            haptic="medium"
            scaleTo={0.97}
            borderRadius={14}
            onPress={handleRedeem}
            style={styles.redeemBtn}>
            <Text maxFontSizeMultiplier={1.2} style={styles.redeemBtnText}>
              Convert 100 AdPoints → +10 AdCoins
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
      backgroundColor: t.scheme === 'dark' ? t.canvas : WALLET_PALETTE.lightCanvas,
    },
    headerWash: {
      paddingHorizontal: 16,
      paddingBottom: 14,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
    },
    topLeftGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    topRightGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    topCircleBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: t.scheme === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.75)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.92)',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      ...iosShadow(Shadows.card),
    },
    bellUnreadDot: {
      position: 'absolute',
      top: 5,
      end: 6,
      width: 7,
      height: 7,
      borderRadius: 3.5,
      backgroundColor: WALLET_PALETTE.accentRed,
    },
    brandBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 28,
      paddingStart: 20,
    },
    brandEmblem: {
      position: 'absolute',
      start: 0,
      width: 24,
      height: 24,
      zIndex: 2,
    },
    brandPill: {
      backgroundColor: t.surface,
      borderRadius: 4,
      paddingStart: 10,
      paddingEnd: 8,
      height: 22,
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: 'rgba(227, 30, 36, 0.25)',
    },
    brandText: {
      fontSize: 12,
      fontFamily: SwitzerFonts.black,
      letterSpacing: 1.4,
    },
    brandTextAd: {
      color: t.text,
    },
    brandTextStreet: {
      color: BrandColors.primary,
    },
    pageTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 25,
      color: t.text,
    },
    metricsSection: {
      paddingHorizontal: 16,
      gap: 10,
    },
    twinRow: {
      flexDirection: 'row',
      gap: 8,
    },
    metricCard: {
      flex: 1,
      height: 72,
      borderRadius: 16,
      paddingHorizontal: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      ...iosShadow(Shadows.card),
    },
    metricLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
    },
    metricTextCol: {
      gap: 2,
    },
    metricLabel: {
      fontSize: 14,
      color: t.textSecondary,
      fontFamily: SwitzerFonts.medium,
    },
    metricValue: {
      fontSize: 22,
      fontFamily: SwitzerFonts.bold,
      color: t.text,
    },
    plusCircle: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : '#FFFFFF',
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
      ...iosShadow(Shadows.card),
    },
    levelCard: {
      height: 70,
      borderRadius: 16,
      paddingHorizontal: 12,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.78)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      ...iosShadow(Shadows.card),
    },
    levelStar: {
      width: 38,
      height: 38,
    },
    levelBody: {
      flex: 1,
      gap: 8,
    },
    levelTopLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    levelTitle: {
      fontSize: 16,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    levelRatio: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    levelRatioRed: {
      color: WALLET_PALETTE.accentRed,
    },
    levelTrack: {
      height: 15,
      borderRadius: Radii.pill,
      backgroundColor:
        t.scheme === 'dark' ? t.surfaceAlt : WALLET_PALETTE.progressTrack,
      overflow: 'hidden',
    },
    levelFill: {
      height: '100%',
      borderRadius: Radii.pill,
      backgroundColor: WALLET_PALETTE.accentRed,
    },
    historyTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      color: t.text,
      marginTop: 14,
      marginBottom: 4,
    },
    txPad: {
      paddingHorizontal: 16,
      marginBottom: 10,
    },
    txCard: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 64,
      paddingHorizontal: 10,
      borderRadius: 12,
      gap: 10,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.72)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      ...iosShadow(Shadows.card),
    },
    txIconTile: {
      width: 44,
      height: 44,
      borderRadius: 10,
      backgroundColor: t.scheme === 'dark' ? t.surfaceAlt : '#FFFFFF',
      borderWidth: 1,
      borderColor: t.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    txArrowImg: {
      width: 22,
      height: 22,
    },
    txTextCol: {
      flex: 1,
      gap: 3,
    },
    txTitle: {
      fontSize: 14,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    txTime: {
      fontSize: 12,
      color: t.textSecondary,
    },
    txAmount: {
      fontSize: 16,
      fontFamily: SwitzerFonts.semibold,
      color: t.text,
    },
    modalWrap: {
      gap: 12,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    modalTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 20,
      color: t.text,
    },
    modalSubtitle: {
      fontSize: 14,
      lineHeight: 20,
      color: t.textSecondary,
    },
    redeemBtn: {
      height: 46,
      borderRadius: 14,
      backgroundColor: WALLET_PALETTE.accentRed,
      alignItems: 'center',
      justifyContent: 'center',
    },
    redeemBtnText: {
      fontSize: 14,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
  });
