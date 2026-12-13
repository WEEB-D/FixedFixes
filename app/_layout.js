import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '../src/theme';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="estimator" />
          <Stack.Screen name="wizard" />
          <Stack.Screen name="partners" />
          <Stack.Screen name="chat" />
          <Stack.Screen name="orders" />
          <Stack.Screen name="tracking" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
