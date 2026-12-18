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
import { setHomeMenuOpen } from '@/store/homeMenu';
import { setOpenSearchHandler } from '@/store/navActions';
import { useAppTheme } from '@/theme/useAppTheme';
import {
  ADBOOKS_PALETTE,
  AdBooksBooking,
  AdBooksCompany,
  AdBooksGuru,
  AdBooksHubTab,
  useAdBooksStore,
} from './adBooksData';
import { AdBooksHubView } from './AdBooksHubView';
import { AddCompanyView } from './AddCompanyView';
import { CompanyDetailView } from './CompanyDetailView';
import { GuruBookingFormView } from './GuruBookingFormView';
import { GuruBookingStatusView } from './GuruBookingStatusView';
import { GuruOrderSummaryView } from './GuruOrderSummaryView';
import { GuruProfileView } from './GuruProfileView';

export type AdBooksStep =
  | 'hub'
  | 'company-detail'
  | 'add-company'
  | 'guru-profile'
  | 'guru-booking'
  | 'order-summary'
  | 'booking-status';

interface AdBooksFlowViewProps {
  onOpenNotifications?: () => void;
  initialStep?: AdBooksStep;
  initialTab?: AdBooksHubTab;
  onBack: () => void;
  onOpenSearch?: () => void;
  renderPreviousScreen?: () => React.ReactNode;
  addCompanyKey?: number;
}

/**
 * Complete AdBooks module flow implementing Figma nodes 211:3413 .. 321:504:
 * Companies / Guru Directory -> Company Detail / Add Company -> Guru Profile -> Guru Booking -> Order Summary -> Booking Status.
 */
export const AdBooksFlowView: React.FC<AdBooksFlowViewProps> = ({
  initialStep = 'hub',
  initialTab = 'companies',
  onBack,
  onOpenNotifications,
  onOpenSearch,
  renderPreviousScreen,
  addCompanyKey,
}) => {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion() ?? false;
  const swipeBackRef = useRef<SwipeBackHandle>(null);
  const { companies, gurus, bookings } = useAdBooksStore();

  const [step, setStep] = useState<AdBooksStep>(initialStep);
  // Only react to a NEW "+" tap: a key left over from an earlier visit must not reopen Add Company on mount.
  const seenAddKey = useRef(addCompanyKey);
  useEffect(() => {
    if (addCompanyKey && addCompanyKey !== seenAddKey.current) {
      seenAddKey.current = addCompanyKey;
      setHistory((h) => [...h, step]);
      setNavDir('forward');
      setStep('add-company');
    }
  }, [addCompanyKey]);
  const [hubTab, setHubTab] = useState<AdBooksHubTab>(initialTab);
  const [history, setHistory] = useState<AdBooksStep[]>([]);
  const [navDir, setNavDir] = useState<'forward' | 'back'>('forward');
  const [instant, setInstant] = useState(false);
  const exitingRef = useRef(false);

  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(companies[0].id);
  const [selectedGuruId, setSelectedGuruId] = useState<string>(gurus[0].id);
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);

  const [bookingDraft, setBookingDraft] = useState({
    occasionType: 'Consultation',
    preferredDate: 'Aug 30, 3:00 PM',
    message: 'Looking to review our Q4 brand launch roadmap and media spend.',
  });

  const selectedCompany =
    companies.find((c) => c.id === selectedCompanyId) ?? companies[0];
  const selectedGuru = gurus.find((g) => g.id === selectedGuruId) ?? gurus[0];
  const activeBooking: AdBooksBooking =
    bookings.find((b) => b.id === activeBookingId) ?? {
      id: 'preview-bk',
      guruId: selectedGuru.id,
      occasionType: bookingDraft.occasionType,
      preferredDate: bookingDraft.preferredDate,
      message: bookingDraft.message,
      paymentMethod: 'card',
      status: 'Requested',
      createdAt: new Date().toISOString(),
    };

  const navigateForward = useCallback(
    (next: AdBooksStep) => {
      if (next === step) return;
      setNavDir('forward');
      setInstant(false);
      setHistory((prev) => [...prev, step]);
      setStep(next);
    },
    [step],
  );

  const previousStep: AdBooksStep | null =
    history.length > 0 ? history[history.length - 1] : step !== 'hub' ? 'hub' : null;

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
      if (step !== 'hub') {
        setStep('hub');
        return;
      }
      onBack();
    },
    [history, onBack, step],
  );

  const goBack = useCallback(() => {
    if (swipeBackRef.current) swipeBackRef.current.goBack();
    else navigateBack(false);
  }, [navigateBack]);

  const handleContainerBack = useCallback(
    (_source: BackSource, slid: boolean) => {
      if (exitingRef.current) {
        exitingRef.current = false;
        onBack();
        return;
      }
      navigateBack(slid);
    },
    [navigateBack, onBack],
  );

  const handleExitToHome = useCallback(() => {
    exitingRef.current = true;
    if (swipeBackRef.current) swipeBackRef.current.goBack();
    else onBack();
  }, [onBack]);

  const handleOpenMenu = useCallback(() => {
    setHomeMenuOpen(true);
  }, []);

  useEffect(() => {
    if (!onOpenSearch) return;
    setOpenSearchHandler(() => onOpenSearch);
    return () => setOpenSearchHandler(null);
  }, [onOpenSearch]);

  const handleSelectCompany = useCallback(
    (c: AdBooksCompany) => {
      setSelectedCompanyId(c.id);
      navigateForward('company-detail');
    },
    [navigateForward],
  );

  const handleSelectGuru = useCallback(
    (g: AdBooksGuru) => {
      setSelectedGuruId(g.id);
      navigateForward('guru-profile');
    },
    [navigateForward],
  );

  const renderStepNode = (target: AdBooksStep) => {
    switch (target) {
      case 'hub':
        return (
          <AdBooksHubView
            onBack={goBack}
            onOpenNotifications={onOpenNotifications}
            activeTab={hubTab}
            onChangeTab={setHubTab}
            onSelectCompany={handleSelectCompany}
            onSelectGuru={handleSelectGuru}
            onOpenAddCompany={() => navigateForward('add-company')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
          />
        );
      case 'company-detail':
        return (
          <CompanyDetailView
            company={selectedCompany}
            onBack={goBack}
            onOpenAddCompany={() => navigateForward('add-company')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
          />
        );
      case 'add-company':
        return (
          <AddCompanyView
            onBack={goBack}
            onCreated={(created) => {
              setSelectedCompanyId(created.id);
              setHubTab('companies');
              setNavDir('back');
              setHistory([]);
              setStep('hub');
            }}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
          />
        );
      case 'guru-profile':
        return (
          <GuruProfileView
            guru={selectedGuru}
            onBack={goBack}
            onBookGuru={() => navigateForward('guru-booking')}
            onOpenAddCompany={() => navigateForward('add-company')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
          />
        );
      case 'guru-booking':
        return (
          <GuruBookingFormView
            guru={selectedGuru}
            initialOccasion={bookingDraft.occasionType}
            initialDate={bookingDraft.preferredDate}
            initialMessage={bookingDraft.message}
            onBack={goBack}
            onContinue={(draft) => {
              setBookingDraft(draft);
              navigateForward('order-summary');
            }}
            onOpenAddCompany={() => navigateForward('add-company')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
          />
        );
      case 'order-summary':
        return (
          <GuruOrderSummaryView
            guru={selectedGuru}
            occasionType={bookingDraft.occasionType}
            preferredDate={bookingDraft.preferredDate}
            message={bookingDraft.message}
            onBack={goBack}
            onBooked={(created) => {
              setActiveBookingId(created.id);
              navigateForward('booking-status');
            }}
            onOpenAddCompany={() => navigateForward('add-company')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
          />
        );
      case 'booking-status':
        return (
          <GuruBookingStatusView
            guru={selectedGuru}
            booking={activeBooking}
            onBack={goBack}
            onDoneHome={() => {
              setNavDir('back');
              setHistory([]);
              setStep('hub');
            }}
            onOpenAddCompany={() => navigateForward('add-company')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
          />
        );
    }
  };

  // Under the sliding page: the previous step, or Home when leaving the module.
  const renderUnderneath = () =>
    previousStep && !exitingRef.current ? renderStepNode(previousStep) : renderPreviousScreen?.();

  const enteringAnim = instant
    ? undefined
    : reduceMotion
      ? FadeIn.duration(180)
      : navDir === 'back'
        ? FadeInLeft.duration(260)
        : FadeInRight.duration(280);

  const exitingAnim = instant
    ? undefined
    : reduceMotion
      ? FadeOut.duration(160)
      : navDir === 'back'
        ? FadeOutRight.duration(200)
        : FadeOutLeft.duration(200);

  const bg = theme.scheme === 'dark' ? theme.canvas : ADBOOKS_PALETTE.lightCanvas;

  return (
    <SwipeBackContainer
      ref={swipeBackRef}
      onBack={handleContainerBack}
      resetKey={`${step}-${history.length}`}
      backgroundColor={bg}
      renderPrevious={renderUnderneath}
      previousMounted={!previousStep}>
      <View style={[styles.container, { backgroundColor: bg }]}>
        <ScreenStatusBar style={theme.statusBar} />
        <Animated.View
          key={`adbooks-${step}`}
          entering={enteringAnim}
          exiting={exitingAnim}
          style={styles.container}>
          {renderStepNode(step)}
        </Animated.View>
      </View>
    </SwipeBackContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
