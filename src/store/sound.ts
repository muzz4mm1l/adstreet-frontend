import { useSyncExternalStore } from 'react';
import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from 'expo-audio';

/**
 * Tiny sound-effects layer. Sounds are short, quiet cues for a few key moments only (splash flip,
 * success). They never play in iOS silent mode and mix with the user's music instead of stopping it.
 */
const SOURCES = {
  land: require('@/assets/sounds/splash-land.wav'),
  success: require('@/assets/sounds/success.wav'),
} as const;
export type SoundName = keyof typeof SOURCES;

const VOLUME: Record<SoundName, number> = {
  land: 0.7,
  success: 0.6,
};


let enabled = true;
const listeners = new Set<() => void>();
const players: Partial<Record<SoundName, AudioPlayer>> = {};
let modeSet = false;

export const setSoundEnabled = (next: boolean) => {
  enabled = next;
  listeners.forEach((l) => l());
};
export const useSoundEnabled = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => enabled,
    () => enabled,
  );

const getPlayer = (name: SoundName): AudioPlayer => {
  if (!modeSet) {
    modeSet = true;
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch((e) => {
      if (__DEV__) console.warn('[sound] audio mode failed', e);
    });
  }
  let player = players[name];
  if (!player) {
    player = createAudioPlayer(SOURCES[name]);
    player.volume = VOLUME[name];
    players[name] = player;
  }
  return player;
};

/** Create the players ahead of time so the first cue (splash pop) isn't dropped while loading. */
export const preloadSounds = () => {
  try {
    (Object.keys(SOURCES) as SoundName[]).forEach(getPlayer);
  } catch (e) {
    if (__DEV__) console.warn('[sound] preload failed', e);
  }
};

export const playSound = (name: SoundName) => {
  if (!enabled) return;
  try {
    const player = getPlayer(name);
    player
      .seekTo(0)
      .then(() => {
        player.play();
      })
      .catch(() => {
        try {
          player.play();
        } catch {
          // Sound is decoration: never let it break a flow.
        }
      });
  } catch (e) {
    // Sound is decoration: never let it break a flow.
    if (__DEV__) console.warn('[sound] failed to play', name, e);
  }
};
