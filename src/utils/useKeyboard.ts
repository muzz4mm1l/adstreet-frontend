import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

export interface KeyboardState {
  visible: boolean;
  /** Keyboard height in px (0 when hidden). */
  height: number;
  /** Screen y of the keyboard's top edge (0 when hidden). */
  top: number;
}

const HIDDEN: KeyboardState = { visible: false, height: 0, top: 0 };

/** Tracks the on-screen keyboard (no-op on web, where RN fires no keyboard events). */
export function useKeyboard(): KeyboardState {
  const [state, setState] = useState<KeyboardState>(HIDDEN);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, (e) => {
      setState({
        visible: true,
        height: e.endCoordinates.height,
        top: e.endCoordinates.screenY ?? 0,
      });
    });
    const hide = Keyboard.addListener(hideEvent, () => setState(HIDDEN));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return state;
}
