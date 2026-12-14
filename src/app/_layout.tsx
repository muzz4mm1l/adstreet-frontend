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
import { Toaster } from '@/components/ui/sileo';

// Prevent native splash screen from autohiding until app is mounted
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'Switzer-Light': require('../../assets/fonts/Switzer-Light.otf'),
    'Switzer-Regular': require('../../assets/fonts/Switzer-Regular.otf'),
    'Switzer-Medium': require('../../assets/fonts/Switzer-Medium.otf'),
    'Switzer-Semibold': require('../../assets/fonts/Switzer-Semibold.otf'),
    'Switzer-Bold': require('../../assets/fonts/Switzer-Bold.otf'),
    'Switzer-Black': require('../../assets/fonts/Switzer-Black.otf'),
    'SuisseIntl-Light': require('../../assets/fonts/SuisseIntlTrial-Light.otf'),
    'SuisseIntl-Regular': require('../../assets/fonts/SuisseIntlTrial-Regular.otf'),
    'SuisseIntl-Medium': require('../../assets/fonts/SuisseIntlTrial-Medium.otf'),
    'SuisseIntl-Semibold': require('../../assets/fonts/SuisseIntlTrial-Semibold.otf'),
    'SuisseIntl-Bold': require('../../assets/fonts/SuisseIntlTrial-Bold.otf'),
    'SuisseIntl-Black': require('../../assets/fonts/SuisseIntlTrial-Black.otf'),
    'SuisseWorks-Regular': require('../../assets/fonts/SuisseWorksTrial-Regular.otf'),
    'SuisseWorks-Medium': require('../../assets/fonts/SuisseWorksTrial-Medium.otf'),
    'SuisseWorks-Bold': require('../../assets/fonts/SuisseWorksTrial-Bold.otf'),
    'SuisseMono-Regular': require('../../assets/fonts/SuisseIntlMonoTrial-Regular.otf'),
    'SuisseMono-Bold': require('../../assets/fonts/SuisseIntlMonoTrial-Bold.otf'),
  });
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
