import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/AppText';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FLOATING_BAR_CLEARANCE } from '@/components/navigation/FloatingTabBarOverlay';
import { StickyTopBar, useStickyBar } from '@/components/navigation/StickyTopBar';
import { PoweredBy } from '@/components/ui/PoweredBy';
import { SuisseFonts } from '@/constants/typography';
import { AppTheme } from '@/theme/colors';
import { useThemedStyles } from '@/theme/useAppTheme';
import { AccountProfileHeader } from './AccountProfileHeader';
import { ProfileReviews } from './ProfileReviews';

interface MyReviewsViewProps {
  onBack: () => void;
  onEditProfile: () => void;
  onOpenMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
}

/** My Reviews: rating summary and the reviews clients left. */
export const MyReviewsView: React.FC<MyReviewsViewProps> = ({
  onBack,
  onEditProfile,
  onOpenMenu,
  onOpenSearch,
  onOpenNotifications,
}) => {
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const sticky = useStickyBar(160);

  return (
    <View style={styles.root}>
      <Animated.ScrollView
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

        <ProfileReviews hideHeading />
        <PoweredBy />
      </Animated.ScrollView>
      <StickyTopBar sticky={sticky} title="My Reviews" logo="adstreet" onBack={onBack} />
    </View>
  );
};

const createStyles = (t: AppTheme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.scheme === 'dark' ? t.canvas : '#F9F2F2' },
    // cancels scrollContent's padding so the header spans the full width at the very top
    headerBleed: { marginHorizontal: -16, marginTop: -18, marginBottom: 18 },
    scrollContent: { paddingHorizontal: 16, paddingTop: 18 },
    title: { fontFamily: SuisseFonts.worksMedium, fontSize: 24, color: t.text },
  });
