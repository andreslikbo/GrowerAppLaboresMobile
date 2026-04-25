import 'react-native-gesture-handler';
import React, { useCallback, useEffect, useState } from 'react';
import { ColorSchemeName, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { PaperProvider, Snackbar, useTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { getDatabase } from './src/db/database';
import { useAuthStore } from './src/stores/authStore';
import { useUIStore } from './src/stores/uiStore';
import { RootNavigator } from './src/navigation/RootNavigator';
import { lightTheme, darkTheme } from './src/theme/theme';
import { COLORS } from './src/theme/theme';

SplashScreen.preventAutoHideAsync();

function SnackbarHost() {
  const { snackbarVisible, snackbarMessage, snackbarVariant, hideSnackbar } = useUIStore();
  const theme = useTheme();

  const bgColor = {
    success: COLORS.palmaGreen,
    warning: COLORS.amberWarning,
    error: theme.colors.error,
    info: theme.colors.secondary,
  }[snackbarVariant];

  return (
    <Snackbar
      visible={snackbarVisible}
      onDismiss={hideSnackbar}
      duration={3000}
      style={{ backgroundColor: bgColor }}
      action={{ label: 'OK', onPress: hideSnackbar, textColor: 'white' }}
    >
      {snackbarMessage}
    </Snackbar>
  );
}

export default function App() {
  const colorScheme = useColorScheme();
  const [appReady, setAppReady] = useState(false);
  const { hydrate } = useAuthStore();

  useEffect(() => {
    async function prepare() {
      try {
        await getDatabase();
        await hydrate();
      } finally {
        setAppReady(true);
      }
    }
    prepare();
  }, [hydrate]);

  const onLayoutRootView = useCallback(async () => {
    if (appReady) {
      await SplashScreen.hideAsync();
    }
  }, [appReady]);

  if (!appReady) return null;

  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <SafeAreaProvider>
        <PaperProvider theme={theme}>
          <NavigationContainer>
            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
            <RootNavigator />
            <SnackbarHost />
          </NavigationContainer>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
