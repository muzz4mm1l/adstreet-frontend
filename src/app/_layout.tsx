import '@/utils/disableFontScaling';
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { loadThemePreference } from '@/theme/themePreference';
import { loadUserRole } from '@/store/userRole';
import { loadFontScale } from '@/store/fontScale';
import { loadProviderProfile } from '@/store/freelancer';
import { PlayfairDisplay_600SemiBold, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { Toaster } from '@/components/ui/sileo';

// Prevent native splash screen from autohiding until app is mounted
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ PlayfairDisplay_600SemiBold, PlayfairDisplay_700Bold });
  const [themeReady, setThemeReady] = React.useState(false);
  useEffect(() => {
    Promise.all([loadThemePreference(), loadUserRole(), loadProviderProfile(), loadFontScale()]).finally(() => setThemeReady(true));
  }, []);
  const ready = (fontsLoaded || !!fontError) && themeReady;

  // Hold the native splash until the display font is ready (no font-swap flash).
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'fade',
            contentStyle: { backgroundColor: '#5B161B' },
          }}>
          <Stack.Screen name="index" />
        </Stack>
        <Toaster position="top-center" />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
