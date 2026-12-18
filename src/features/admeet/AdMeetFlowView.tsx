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
  ADMEET_PALETTE,
  AdMeetEvent,
  AdMeetTicketTier,
  useAdMeetStore,
} from './adMeetData';
import { AdMeetHubView } from './AdMeetHubView';
// Disabled AdMeet features (commented out, kept for future re-enable):
// import { CreateEventWizardView } from './CreateEventWizardView';
// import { CreateRoomView } from './CreateRoomView';
import { EventDetailView } from './EventDetailView';
// import { LiveSessionRoomView } from './LiveSessionRoomView';
// import { MyTicketsView } from './MyTicketsView';
// import { SessionLobbyView } from './SessionLobbyView';
import { TicketCheckoutView } from './TicketCheckoutView';

export type AdMeetStep =
  | 'hub'
  | 'event-detail'
  | 'checkout';
  // Disabled AdMeet features (commented out, kept for future re-enable):
  // | 'my-tickets'
  // | 'create-event'
  // | 'session-info'
  // | 'live-session'
  // | 'create-room';

interface AdMeetFlowViewProps {
  onOpenNotifications?: () => void;
  initialStep?: AdMeetStep;
  /** Opens straight on this event's detail page. */
  initialEventId?: string;
  onBack: () => void;
  onStepChange?: (step: AdMeetStep) => void;
  onOpenSearch?: () => void;
  renderPreviousScreen?: () => React.ReactNode;
}

/**
 * Complete AdMeet module flow implementing Figma nodes 231:2975 .. 332:2550:
 * Hub -> Event Detail -> Checkout -> My Tickets / QR -> Create Event Wizard / Session Lobby / Live Room / Create Room.
 */
export const AdMeetFlowView: React.FC<AdMeetFlowViewProps> = ({
  initialStep = 'hub',
  initialEventId,
  onBack,
  onOpenNotifications,
  onStepChange,
  onOpenSearch,
  renderPreviousScreen,
}) => {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion() ?? false;
  const swipeBackRef = useRef<SwipeBackHandle>(null);
  const { events } = useAdMeetStore();

  const initialEvent = initialEventId ? events.find((e) => e.id === initialEventId) : undefined;
  const [step, setStep] = useState<AdMeetStep>(initialEvent ? 'event-detail' : initialStep);
  const [history, setHistory] = useState<AdMeetStep[]>([]);
  const [navDir, setNavDir] = useState<'forward' | 'back'>('forward');
  const [instant, setInstant] = useState(false);
  const exitingRef = useRef(false);

  const [selectedEventId, setSelectedEventId] = useState<string>(initialEvent?.id ?? events[0].id);
  const selectedEvent =
    events.find((e) => e.id === selectedEventId) ?? events[0];
  const [selectedTier, setSelectedTier] = useState<AdMeetTicketTier>(
    selectedEvent.tiers[0],
  );

  useEffect(() => {
    onStepChange?.(step);
  }, [step, onStepChange]);

  const navigateForward = useCallback(
    (next: AdMeetStep) => {
      if (next === step) return;
      setNavDir('forward');
      setInstant(false);
      setHistory((prev) => [...prev, step]);
      setStep(next);
    },
    [step],
  );

  const previousStep: AdMeetStep | null =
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

  const handleSelectEvent = useCallback(
    (ev: AdMeetEvent) => {
      setSelectedEventId(ev.id);
      setSelectedTier(ev.tiers[0]);
      navigateForward('event-detail');
    },
    [navigateForward],
  );

  const renderStepNode = (target: AdMeetStep) => {
    switch (target) {
      case 'hub':
        return (
          <AdMeetHubView
            onBack={goBack}
            onOpenNotifications={onOpenNotifications}
            onSelectEvent={handleSelectEvent}
            // Disabled AdMeet features:
            // onOpenTickets={() => navigateForward('my-tickets')}
            // onOpenCreateEvent={() => navigateForward('create-event')}
            // onOpenCreateRoom={() => navigateForward('create-room')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
          />
        );
      case 'event-detail':
        return (
          <EventDetailView
            event={selectedEvent}
            onBack={goBack}
            onBuyTicket={(tier) => {
              setSelectedTier(tier);
              navigateForward('checkout');
            }}
            // Disabled AdMeet features:
            // onOpenSessionInfo={() => navigateForward('session-info')}
            // onOpenTickets={() => navigateForward('my-tickets')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
            onOpenNotifications={onOpenNotifications}
          />
        );
      case 'checkout':
        return (
          <TicketCheckoutView
            event={selectedEvent}
            tier={selectedTier}
            onBack={goBack}
            onConfirmed={() => {
              // My Tickets is disabled; return to Events listing after booking confirmation.
              // setNavDir('forward');
              // setHistory(['hub']);
              // setStep('my-tickets');
              setNavDir('back');
              setHistory([]);
              setStep('hub');
            }}
            // onOpenTickets={() => navigateForward('my-tickets')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenNotifications={onOpenNotifications}
            onOpenSearch={onOpenSearch}
          />
        );
      /* Disabled AdMeet features (commented out, kept for future re-enable):
      case 'my-tickets':
        return (
          <MyTicketsView
            onBack={goBack}
            onOpenSessionInfo={(eventId) => {
              setSelectedEventId(eventId);
              navigateForward('session-info');
            }}
            onOpenCreateEvent={() => navigateForward('create-event')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
          />
        );
      case 'create-event':
        return (
          <CreateEventWizardView
            onBack={goBack}
            onPublished={(created) => {
              setSelectedEventId(created.id);
              setSelectedTier(created.tiers[0]);
              setNavDir('back');
              setHistory([]);
              setStep('hub');
            }}
            onOpenTickets={() => navigateForward('my-tickets')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
          />
        );
      case 'session-info':
        return (
          <SessionLobbyView
            event={selectedEvent}
            onBack={goBack}
            onBuyTicket={() => {
              setSelectedTier(selectedEvent.tiers[0]);
              navigateForward('checkout');
            }}
            onEnterLiveRoom={() => navigateForward('live-session')}
            onOpenTickets={() => navigateForward('my-tickets')}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
          />
        );
      case 'live-session':
        return (
          <LiveSessionRoomView
            event={selectedEvent}
            onLeave={goBack}
          />
        );
      case 'create-room':
        return (
          <CreateRoomView
            onBack={goBack}
            onCreatedRoom={(roomEv) => {
              setSelectedEventId(roomEv.id);
              setSelectedTier(roomEv.tiers[0]);
              setNavDir('forward');
              setHistory(['hub']);
              setStep('live-session');
            }}
            onOpenMenu={handleOpenMenu}
            onPressBrand={handleExitToHome}
            onOpenSearch={onOpenSearch}
          />
        );
      */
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

  const bg = theme.scheme === 'dark' ? theme.canvas : ADMEET_PALETTE.lightCanvas;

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
          key={`admeet-${step}`}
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
