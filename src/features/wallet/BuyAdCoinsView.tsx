import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { HapticPressable } from '@/components/ui/HapticPressable';
import {
  BrandColors,
  iosShadow,
  Shadows,
  SignaturePastelGradient,
} from '@/constants/theme';
import { useUnreadNotificationsCount } from '@/store/notifications';
import { AppTheme } from '@/theme/colors';
import { useAppTheme, useThemedStyles } from '@/theme/useAppTheme';
import { AdCoinEmblem, TransactionRowCard } from './AdCoinsWalletView';
import {
  ADCOIN_PACKS,
  AdCoinPack,
  WALLET_PALETTE,
  purchaseAdCoinPack,
  useWalletStore,
} from './walletData';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import Animated from 'react-native-reanimated';
import { SuisseFonts, SwitzerFonts } from '@/constants/typography';

const BRAND_EMBLEM = require('@/assets/images/splash-logo-clean.png');

interface BuyAdCoinsViewProps {
  onBack: () => void;
  onPressBrand: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** Figma 342:176 — Buy AdCoins (Current Balance strip + Quick Top-Up Packs + Transaction History). */
export const BuyAdCoinsView: React.FC<BuyAdCoinsViewProps> = ({
  onBack,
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

  const washColors: readonly [string, string] = isDark
    ? [WALLET_PALETTE.darkTopWash, theme.canvas]
    : [WALLET_PALETTE.lightTopWash, WALLET_PALETTE.lightCanvas];

  const handleBuyPack = (pack: AdCoinPack) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    purchaseAdCoinPack(pack);
  };

  return (
    <View style={styles.root}>
      <StickyTopBar sticky={sticky} title="ADSTREET" onBack={onBack} />
      <Animated.FlatList ref={sticky.scrollRef} onScroll={sticky.onScroll} scrollEventThrottle={16} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled"
        data={wallet.transactions}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + FLOATING_BAR_CLEARANCE,
        }}
        ListFooterComponent={<PoweredBy />}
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
                    accessibilityLabel="Back to wallet"
                    style={styles.topCircleBtn}>
                    <Ionicons name="chevron-back" size={18} color={theme.text} />
                  </HapticPressable>

                  <HapticPressable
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
                  </HapticPressable>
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
                Buy AdCoins
              </Text>
            </LinearGradient>

            <View style={styles.bodyPad}>
              {/* AdCoins Balance Card */}
              <View style={styles.balanceStrip}>
                <View style={styles.balanceLeft}>
                  <AdCoinEmblem size={40} />
                  <Text maxFontSizeMultiplier={1.2} style={styles.balanceLabel}>
                    AdCoins Balance
                  </Text>
                </View>
                <Text maxFontSizeMultiplier={1.2} style={styles.balanceNum}>
                  {wallet.adCoins}
                </Text>
              </View>

              {/* Top-Up Coin Packs */}
              <View style={styles.packsRow}>
                {ADCOIN_PACKS.map((pack) => {
                  const isFeatured = pack.badge === 'Popular';
                  const content = (
                    <View style={styles.packInner}>
                      {pack.badge && (
                        <View style={styles.packBadge}>
                          <Text maxFontSizeMultiplier={1.1} style={styles.packBadgeText}>
                            {pack.badge}
                          </Text>
                        </View>
                      )}
                      <AdCoinEmblem size={30} />
                      <Text maxFontSizeMultiplier={1.15} style={styles.packCoins}>
                        +{pack.coins}
                      </Text>
                      <Text maxFontSizeMultiplier={1.15} style={styles.packPrice}>
                        {pack.priceLabel}
                      </Text>
                    </View>
                  );

                  return (
                    <HapticPressable
                      key={pack.id}
                      haptic="medium"
                      scaleTo={0.96}
                      borderRadius={16}
                      onPress={() => handleBuyPack(pack)}
                      accessibilityRole="button"
                      accessibilityLabel={`Buy ${pack.coins} AdCoins for ${pack.priceLabel}`}
                      style={[styles.packCard, isFeatured && styles.packCardFeatured]}>
                      {isFeatured && !isDark ? (
                        <LinearGradient
                          colors={SignaturePastelGradient.colors}
                          locations={SignaturePastelGradient.locations}
                          start={SignaturePastelGradient.start}
                          end={SignaturePastelGradient.end}
                          style={styles.packGradient}>
                          {content}
                        </LinearGradient>
                      ) : (
                        content
                      )}
                    </HapticPressable>
                  );
                })}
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
      minHeight: 22,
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
    bodyPad: {
      paddingHorizontal: 16,
      gap: 14,
    },
    balanceStrip: {
      minHeight: 70,
      borderRadius: 16,
      paddingHorizontal: 14,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.scheme === 'dark' ? t.border : 'rgba(255,255,255,0.92)',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      ...iosShadow(Shadows.card),
    },
    balanceLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    balanceLabel: {
      fontSize: 16,
      fontFamily: SwitzerFonts.medium,
      color: t.textSecondary,
    },
    balanceNum: {
      fontSize: 24,
      fontFamily: SwitzerFonts.bold,
      color: t.text,
    },
    packsRow: {
      flexDirection: 'row',
      gap: 8,
    },
    packCard: {
      flex: 1,
      borderRadius: 16,
      backgroundColor: t.scheme === 'dark' ? t.surface : 'rgba(255,255,255,0.82)',
      borderWidth: 1,
      borderColor: t.border,
      overflow: 'hidden',
      ...iosShadow(Shadows.card),
    },
    packCardFeatured: {
      borderColor: WALLET_PALETTE.accentRed,
    },
    packGradient: {
      flex: 1,
    },
    packInner: {
      paddingVertical: 12,
      paddingHorizontal: 8,
      alignItems: 'center',
      gap: 5,
    },
    packBadge: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 8,
      backgroundColor: WALLET_PALETTE.accentRed,
    },
    packBadgeText: {
      fontSize: 10,
      fontFamily: SwitzerFonts.bold,
      color: '#FFFFFF',
    },
    packCoins: {
      fontSize: 17,
      fontFamily: SwitzerFonts.bold,
      color: t.text,
    },
    packPrice: {
      fontSize: 12,
      fontFamily: SwitzerFonts.semibold,
      color: t.textSecondary,
    },
    historyTitle: {
      fontFamily: SuisseFonts.worksMedium,
      fontSize: 22,
      color: t.text,
      marginTop: 6,
      marginBottom: 4,
    },
    txPad: {
      paddingHorizontal: 16,
      marginBottom: 10,
    },
  });
