import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInLeft,
  FadeInRight,
  FadeOut,
  FadeOutLeft,
  FadeOutRight,
  useReducedMotion,
} from 'react-native-reanimated';
import { ScreenStatusBar } from '@/components/navigation/ScreenStatusBar';
import {
  BackSource,
  SwipeBackContainer,
  SwipeBackHandle,
} from '@/components/navigation/SwipeBackContainer';
import { resetAccountState } from '@/store/account';
import { setHomeMenuOpen } from '@/store/homeMenu';
import { appToast } from '@/lib/toast';
import { useAppTheme } from '@/theme/useAppTheme';
import {
  HelpSupportView,
  PaymentMethodsView,
  SecuritySettingsView,
} from './AccountExtrasView';
import { AccountSettingsView, AccountSubRoute } from './AccountSettingsView';
import { EditProfileView } from './EditProfileView';
import { LanguageRegionView } from './LanguageRegionView';
import { MyJobsView } from './MyJobsView';
import { MyProjectsView } from './MyProjectsView';
import { MyReviewsView } from './MyReviewsView';
import { MyProfileView } from './MyProfileView';
import { NotificationPrefsView } from './NotificationPrefsView';
import { PrivacySettingsView } from './PrivacySettingsView';

interface AccountFlowViewProps {
  initialStep?: AccountSubRoute;
  onBack: () => void;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  onLogoutComplete?: () => void;
  /** My Profile "View all" shortcuts (handled by the app shell). */
  onOpenListings?: () => void;
  onOpenJobs?: () => void;
  /** Opens one AdTalent job (from the My Jobs page). */
  onOpenJob?: (jobId: string) => void;
  onOpenProposals?: () => void;
  onOpenWallet?: () => void;
  renderPreviousScreen?: () => React.ReactNode;
}

/**
 * Unified Account, My Profile & Settings navigation flow implementing Figma nodes:
 * - 278:2372 My Profile
 * - 278:2850 Edit Profile
 * - 278:3027 Account & Settings
 * - 279:3338 Notification Preferences
 * - 286:68   Language & Region
 * - 290:431  Privacy
 * - 292:1022 Log out confirmation modal
 * - 299:1220 Delete Your Account confirmation modal
 */
export const AccountFlowView: React.FC<AccountFlowViewProps> = ({
  initialStep = 'profile',
  onBack,
  onOpenSearch,
  onOpenNotifications,
  onLogoutComplete,
  onOpenListings,
  onOpenJobs,
  onOpenJob,
  onOpenProposals,
  onOpenWallet,
  renderPreviousScreen,
}) => {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion() ?? false;
  const swipeBackRef = useRef<SwipeBackHandle>(null);

  const [step, setStep] = useState<AccountSubRoute>(initialStep);
  const [history, setHistory] = useState<AccountSubRoute[]>([]);
  const [navDir, setNavDir] = useState<'forward' | 'back'>('forward');
  const [instant, setInstant] = useState(false);

  // Sync if caller switches entry route while mounted (e.g., from SideDrawer)
  useEffect(() => {
    setStep(initialStep);
    setHistory([]);
    setNavDir('forward');
    setInstant(false);
  }, [initialStep]);

  const navigateForward = useCallback(
    (next: AccountSubRoute) => {
      if (next === step) return;
      setNavDir('forward');
      setInstant(false);
      setHistory((prev) => [...prev, step]);
      setStep(next);
    },
    [step],
  );

  const previousStep: AccountSubRoute | null =
    history.length > 0 ? history[history.length - 1] : null;

  const navigateBack = useCallback(
    (slid = false) => {
      setNavDir('back');
      setInstant(slid);
      if (history.length > 0) {
        const target = history[history.length - 1];
        setHistory((prev) => prev.slice(0, -1));
        setStep(target);
        return;
      }
      onBack();
    },
    [history, onBack],
  );

  const goBack = useCallback(() => {
    if (swipeBackRef.current) swipeBackRef.current.goBack();
    else navigateBack(false);
  }, [navigateBack]);

  const handleContainerBack = useCallback(
    (_source: BackSource, slid: boolean) => {
      navigateBack(slid);
    },
    [navigateBack],
  );

  const handleOpenMenu = () => setHomeMenuOpen(true);

  const handleLogoutConfirmed = () => {
    appToast.info('Signed out', 'Come back to AdStreet anytime.');
    onLogoutComplete?.();
  };

  const handleDeleteConfirmed = () => {
    resetAccountState();
    appToast.warning('Account deleted', 'Your local account profile has been removed.');
    onLogoutComplete?.();
  };

  const enteringAnim = instant
    ? undefined
    : reduceMotion
      ? FadeIn.duration(120)
      : (navDir === 'forward' ? FadeInRight : FadeInLeft).duration(240);

  const exitingAnim = instant
    ? undefined
    : reduceMotion
      ? FadeOut.duration(120)
      : (navDir === 'forward' ? FadeOutLeft : FadeOutRight).duration(180);

  const commonActions = {
    onBack: goBack,
    onEditProfile: () => navigateForward('edit-profile'),
    onOpenMenu: handleOpenMenu,
    onOpenSearch,
    onOpenNotifications,
  };

  const renderStep = (key: AccountSubRoute) => {
    switch (key) {
      case 'profile':
        return (
          <MyProfileView
            {...commonActions}
            onOpenSettings={() => navigateForward('settings')}
            onOpenListings={onOpenListings}
            onOpenJobs={() => navigateForward('my-jobs')}
            onOpenProposals={() => navigateForward('my-projects')}
            onOpenWallet={onOpenWallet}
            onOpenReviews={() => navigateForward('my-reviews')}
            onOpenPrivacy={() => navigateForward('privacy')}
          />
        );
      case 'my-reviews':
        return <MyReviewsView {...commonActions} />;
      case 'my-jobs':
        return (
          <MyJobsView
            {...commonActions}
            onOpenJob={onOpenJob}
            onBrowseJobs={onOpenJobs}
          />
        );
      case 'my-projects':
        return (
          <MyProjectsView
            {...commonActions}
            onOpenProject={onOpenProposals}
            onBrowseJobs={onOpenJobs}
          />
        );
      case 'edit-profile':
        return (
          <EditProfileView
            onBack={goBack}
            onSaved={goBack}
            onOpenMenu={handleOpenMenu}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
          />
        );
      case 'settings':
        return (
          <AccountSettingsView
            {...commonActions}
            onNavigate={navigateForward}
            onLogoutConfirmed={handleLogoutConfirmed}
            onDeleteConfirmed={handleDeleteConfirmed}
          />
        );
      case 'notif-prefs':
        return <NotificationPrefsView {...commonActions} />;
      case 'lang-region':
        return <LanguageRegionView {...commonActions} />;
      case 'privacy':
        return <PrivacySettingsView {...commonActions} />;
      case 'payments':
        return <PaymentMethodsView {...commonActions} />;
      case 'security':
        return <SecuritySettingsView {...commonActions} />;
      case 'help':
        return <HelpSupportView {...commonActions} />;
    }
  };

  const bgCanvas = theme.scheme === 'dark' ? theme.canvas : '#F9F2F2';

  return (
    <SwipeBackContainer
      ref={swipeBackRef}
      onBack={handleContainerBack}
      resetKey={`${step}-${history.length}`}
      backgroundColor={bgCanvas}
      renderPrevious={() =>
        previousStep ? renderStep(previousStep) : renderPreviousScreen?.()
      }
      previousMounted={!previousStep}>
      <View style={[styles.root, { backgroundColor: bgCanvas }]}>
        <ScreenStatusBar style="light" />
        <Animated.View
          key={`account-${step}`}
          entering={enteringAnim}
          exiting={exitingAnim}
          style={styles.stage}>
          {renderStep(step)}
        </Animated.View>
      </View>
    </SwipeBackContainer>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  stage: { flex: 1 },
});
