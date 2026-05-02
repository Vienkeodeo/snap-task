import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#F8F9FA' },
          headerTintColor: '#1A1A2E',
          headerTitleStyle: { fontWeight: '600' },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="analyze-result" options={{ title: 'Kết quả phân tích' }} />
        <Stack.Screen name="flashcard-study" options={{ title: 'Học Flashcard' }} />
        <Stack.Screen name="task-detail" options={{ title: 'Chi tiết task' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
