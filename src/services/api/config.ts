const rawUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

if (!rawUrl && __DEV__) {
  throw new Error(
    '[API Config] Missing EXPO_PUBLIC_API_URL in .env. Please set EXPO_PUBLIC_API_URL (e.g. http://192.168.0.144:4000) and restart Expo.',
  );
}

/** Normalized backend base URL without a trailing slash. */
export const API_BASE_URL = (rawUrl ?? '').replace(/\/+$/, '');
