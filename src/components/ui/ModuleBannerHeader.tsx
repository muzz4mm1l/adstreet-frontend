import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HapticPressable } from '@/components/ui/HapticPressable';
import { HomeTopBar } from '@/features/home/HomeTopBar';
import { SwitzerFonts } from '@/constants/typography';

interface ModuleBannerHeaderProps {
  /** The module's card artwork (same image as its Home card). */
  art?: ImageSource | number;
  /** Used instead of `art` for modules without artwork: a brand gradient banner. */
  gradient?: readonly [string, string];
  /** Content drawn on the banner under the icon row (e.g. a wordmark), gradient banners only. */
  overlay?: React.ReactNode;
  /** Solid colour shown behind / while the artwork loads (matches the artwork). */
  bg: string;
  /** Which part of the artwork stays visible when it is cropped to the banner. */
  artTop?: `${number}%`;
  /** How the artwork fits inside the banner ('cover' default, or 'contain' to show full art). */
  artFit?: 'cover' | 'contain';
  accessibilityLabel: string;
  onBack?: () => void;
  onOpenNotifications?: () => void;
  /** Optional pill right under the banner (e.g. "My Courses"). */
  action?: { label: string; onPress: () => void };
  /** Rendered under the banner on the page canvas (hero text, search...). */
  children?: React.ReactNode;
}

const CHIP = 'rgba(255, 255, 255, 0.5)';
const ICON_INK = '#111111';

/**
 * Full-bleed artwork header used by the module landing pages (AdLeaks, AdBooks, AdMeet,
 * AdGuru, AdRead), mirroring the AdBazaar page: brand artwork behind the Home icon row,
 * rounded bottom corners, then the page content on the canvas.
 */
export const ModuleBannerHeader: React.FC<ModuleBannerHeaderProps> = ({
  art,
  gradient,
  overlay,
  bg,
  artTop = '50%',
  artFit = 'cover',
  accessibilityLabel,
  onBack,
  onOpenNotifications,
  action,
  children,
}) => {
  const insets = useSafeAreaInsets();
  const topPad = Math.max(insets.top, 16);
  // Same height as the AdBazaar header (icon row + logo + tagline), so every module page matches.
  const height = topPad + 194;

  return (
    <View>
      <View style={[styles.banner, { backgroundColor: bg, height }]}>
        {art ? (
          <Image
            source={art}
            style={StyleSheet.absoluteFill}
            contentFit={artFit}
            contentPosition={{ top: artTop }}
            accessibilityLabel={accessibilityLabel}
          />
        ) : gradient ? (
          <LinearGradient
            colors={[...gradient]}
            start={{ x: 0, y: 0.9 }}
            end={{ x: 1, y: 0.1 }}
            style={StyleSheet.absoluteFill}
            accessibilityLabel={accessibilityLabel}
          />
        ) : null}
        <View style={[styles.topRow, { paddingTop: topPad }]}>
          <HomeTopBar
            tone="onLight"
            ink={ICON_INK}
            chipColor={CHIP}
            minimal
            onBack={onBack}
            onOpenNotifications={onOpenNotifications}
          />
        </View>
        {overlay ? <View style={styles.overlay}>{overlay}</View> : null}
      </View>
      {action ? (
        <View style={styles.actionRow}>
          <HapticPressable
            haptic="light"
            scaleTo={0.96}
            borderRadius={14}
            onPress={action.onPress}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            style={styles.action}>
            <Text maxFontSizeMultiplier={1.2} style={styles.actionText}>
              {action.label}
            </Text>
          </HapticPressable>
        </View>
      ) : null}
      {children ? <View style={styles.content}>{children}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  topRow: {
    paddingHorizontal: 20,
  },
  overlay: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 22,
    justifyContent: 'flex-end',
  },
  actionRow: {
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  action: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#EC2029',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontSize: 13,
    fontFamily: SwitzerFonts.bold,
    color: '#FFFFFF',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
});
