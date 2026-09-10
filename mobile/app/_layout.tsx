import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { initSentry } from '../lib/sentry';
import { userEvents } from '../lib/analytics';

// Initialize Sentry at app startup
initSentry();

export default function RootLayout() {
  useEffect(() => {
    // Log home screen view
    userEvents.screenViewed('home');
  }, []);

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTintColor: '#0066cc',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
      screenListeners={{
        state: (e) => {
          const routeName = e.data.state?.routes[e.data.state.index]?.name;
          if (routeName) {
            userEvents.screenViewed(routeName);
          }
        },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'MedLens' }} />
      <Stack.Screen name="privacy" options={{ title: 'Privacy Policy' }} />
      <Stack.Screen name="terms" options={{ title: 'Terms of Service' }} />
      <Stack.Screen name="medical-disclaimer" options={{ title: 'Medical Disclaimer' }} />
    </Stack>
  );
}
