import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';
import '../global.css';

import { AppThemeProvider } from '@/src/themes/ThemeProvider';
import { useTenantStore } from '@/src/stores/useTenantStore';
import { fetchTenantConfig } from '@/src/services/tenant';
import { ErrorBanner } from '@/src/components/ErrorBanner';
import { baseTheme } from '@/src/themes/base';

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: '(tabs)',
};

function AppContent() {
  const { theme, isLoading, error, setConfig, setLoading, setError } = useTenantStore();

  useEffect(() => {
    loadTenantConfig();
  }, []);

  const loadTenantConfig = async () => {
    setLoading(true);
    try {
      const config = await fetchTenantConfig();
      setConfig(config);
    } catch (err) {
      console.error('Failed to load tenant config:', err);
      setError('Failed to load theme. Using defaults.');
      // Fallback to base theme — the store will keep whatever theme it has
    } finally {
      await SplashScreen.hideAsync();
    }
  };

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#fafaf8',
        }}
      >
        <ActivityIndicator size="large" color="#1a1a2e" />
        <Text style={{ marginTop: 16, color: '#4a4a5a', fontSize: 16 }}>
          Loading...
        </Text>
      </View>
    );
  }

  return (
    <AppThemeProvider theme={theme}>
      <StatusBar style="auto" />
      {error && (
        <ErrorBanner message={error} onRetry={loadTenantConfig} type="warning" />
      )}
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen
          name="product/[id]"
          options={{
            headerShown: true,
            headerTitle: '',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="category/[slug]"
          options={{
            headerShown: true,
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="order/[id]"
          options={{
            headerShown: true,
            headerBackTitle: 'Back',
          }}
        />
      </Stack>
    </AppThemeProvider>
  );
}

export default function RootLayout() {
  return <AppContent />;
}
