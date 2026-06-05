import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="challenges" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="settings"   options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="streak"     options={{ presentation: 'modal' }} />
        <Stack.Screen name="link-bank"  options={{ presentation: 'modal' }} />
        <Stack.Screen name="profile"    options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="add-order"  options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}
