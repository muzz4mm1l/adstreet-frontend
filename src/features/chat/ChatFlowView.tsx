import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInLeft,
  FadeInRight,
  FadeOut,
  FadeOutLeft,
  FadeOutRight,
  useReducedMotion,
} from 'react-native-reanimated';
import { CHAT_PALETTE, ChatConversation, useChatStore } from './chatData';
import { ChatInboxView } from './ChatInboxView';
import { ChatThreadView } from './ChatThreadView';
import { CreateGroupChatView } from './CreateGroupChatView';
import { useAppTheme } from '@/theme/useAppTheme';

export type ChatStep = 'inbox' | 'thread' | 'new-group';

interface ChatFlowViewProps {
  initialStep?: ChatStep;
  onStepChange?: (step: ChatStep) => void;
  onOpenMenu: () => void;
  onPressBrand: () => void;
  onOpenNotifications?: () => void;
  onOpenWallet?: () => void;
}

/**
 * Complete Chat tab flow implementing Figma nodes 270:954, 273:1383, and 338:3259:
 * Inbox -> 1:1 / Group Conversation Thread -> Create Group Chat.
 */
export const ChatFlowView: React.FC<ChatFlowViewProps> = ({
  initialStep = 'inbox',
  onStepChange,
  onOpenMenu,
  onPressBrand,
  onOpenNotifications,
  onOpenWallet,
}) => {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion() ?? false;
  const { conversations } = useChatStore();

  const [step, setStep] = useState<ChatStep>(initialStep);
  const [navDir, setNavDir] = useState<'forward' | 'back'>('forward');
  const [selectedId, setSelectedId] = useState<string>(conversations[0].id);

  const activeConversation =
    conversations.find((c) => c.id === selectedId) ?? conversations[0];

  useEffect(() => {
    onStepChange?.(step);
  }, [step, onStepChange]);

  const goToStep = useCallback((next: ChatStep, dir: 'forward' | 'back') => {
    setNavDir(dir);
    setStep(next);
  }, []);

  useEffect(() => {
    if (step === 'inbox') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goToStep('inbox', 'back');
      return true;
    });
    return () => sub.remove();
  }, [step, goToStep]);

  const enteringAnim = reduceMotion
    ? FadeIn.duration(180)
    : navDir === 'back'
      ? FadeInLeft.duration(260)
      : FadeInRight.duration(280);

  const exitingAnim = reduceMotion
    ? FadeOut.duration(160)
    : navDir === 'back'
      ? FadeOutRight.duration(200)
      : FadeOutLeft.duration(200);

  const bg = theme.scheme === 'dark' ? theme.canvas : CHAT_PALETTE.lightCanvas;

  return (
    <View style={[styles.root, { backgroundColor: bg }]}>
      <Animated.View
        key={step}
        entering={enteringAnim}
        exiting={exitingAnim}
        style={styles.root}>
        {step === 'inbox' && (
          <ChatInboxView
            onSelectConversation={(conv: ChatConversation) => {
              setSelectedId(conv.id);
              goToStep('thread', 'forward');
            }}
            onPressNewChat={() => goToStep('new-group', 'forward')}
            onOpenMenu={onOpenMenu}
            onPressBrand={onPressBrand}
            onOpenNotifications={onOpenNotifications}
            onOpenWallet={onOpenWallet}
          />
        )}

        {step === 'thread' && (
          <ChatThreadView
            conversation={activeConversation}
            onBack={() => goToStep('inbox', 'back')}
            onPressBrand={onPressBrand}
            onOpenNotifications={onOpenNotifications}
          />
        )}

        {step === 'new-group' && (
          <CreateGroupChatView
            onBack={() => goToStep('inbox', 'back')}
            onCreatedGroup={(created) => {
              setSelectedId(created.id);
              goToStep('thread', 'forward');
            }}
            onPressBrand={onPressBrand}
            onOpenNotifications={onOpenNotifications}
          />
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
