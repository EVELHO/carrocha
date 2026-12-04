import { Archivo_400Regular, Archivo_500Medium, Archivo_600SemiBold, Archivo_700Bold, Archivo_800ExtraBold } from '@expo-google-fonts/archivo';
import { ArchivoBlack_400Regular } from '@expo-google-fonts/archivo-black';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { F } from '@/constants/theme';
import { AccountProvider } from '@/state/account';
import { PrefsProvider } from '@/state/prefs';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const scheme = useColorScheme();
  const [loaded, error] = useFonts({ Archivo_400Regular, Archivo_500Medium, Archivo_600SemiBold, Archivo_700Bold, Archivo_800ExtraBold, ArchivoBlack_400Regular });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => {});
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AccountProvider>
      <PrefsProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerTitleStyle: { fontFamily: F.b } }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="carro/[id]"
            options={{ presentation: 'formSheet', headerShown: false, sheetGrabberVisible: true, sheetAllowedDetents: [0.75, 1], sheetCornerRadius: 24 }}
          />
          <Stack.Screen name="conta" options={{ presentation: 'formSheet', headerShown: false, sheetGrabberVisible: true, sheetAllowedDetents: [0.85, 1], sheetCornerRadius: 24 }} />
          <Stack.Screen name="credito" options={{ presentation: 'formSheet', headerShown: false, sheetGrabberVisible: true, sheetAllowedDetents: [0.85, 1], sheetCornerRadius: 24 }} />
          <Stack.Screen
            name="distrito"
            options={{ presentation: 'formSheet', title: 'Distrito', sheetGrabberVisible: true, sheetAllowedDetents: [0.6, 1] }}
          />
        </Stack>
      </PrefsProvider>
      </AccountProvider>
    </ThemeProvider>
  );
}
