import { Archivo_400Regular, Archivo_500Medium, Archivo_600SemiBold, Archivo_700Bold, Archivo_800ExtraBold } from '@expo-google-fonts/archivo';
import { ArchivoBlack_400Regular } from '@expo-google-fonts/archivo-black';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Pressable, Text, View, useColorScheme } from 'react-native';
import type { ErrorBoundaryProps } from 'expo-router';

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
          <Stack.Screen name="privacidade" options={{ title: 'Privacidade' }} />
          <Stack.Screen name="termos" options={{ title: 'Termos' }} />
          <Stack.Screen name="nova-palavra-passe" options={{ title: 'Nova palavra-passe' }} />
          <Stack.Screen name="diagnostico" options={{ title: 'Diagnóstico' }} />
          <Stack.Screen name="+not-found" options={{ title: 'Página não encontrada' }} />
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

// Shown instead of a blank screen if something crashes.
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <View style={{ flex: 1, backgroundColor: '#ffcc00', padding: 28, justifyContent: 'center', gap: 14 }}>
      <Text style={{ fontFamily: F.display, fontSize: 30, color: '#1b1d22' }}>Algo correu mal</Text>
      <Text style={{ fontFamily: F.r, fontSize: 17, lineHeight: 24, color: '#1b1d22' }}>A página não abriu como devia. As suas escolhas continuam guardadas.</Text>
      <Pressable onPress={retry} accessibilityRole="button" style={{ alignSelf: 'flex-start', minHeight: 50, paddingHorizontal: 24, borderRadius: 999, backgroundColor: '#1b1d22', justifyContent: 'center' }}>
        <Text style={{ fontFamily: F.b, fontSize: 16, color: '#ffcc00' }}>Tentar outra vez</Text>
      </Pressable>
    </View>
  );
}
