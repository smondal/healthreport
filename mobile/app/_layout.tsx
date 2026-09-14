import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTintColor: '#0066cc',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      {/* Main Screens */}
      <Stack.Screen
        name="index"
        options={{
          title: 'MedLens',
          headerShown: false,
        }}
      />

      {/* Report Management */}
      <Stack.Screen
        name="scan"
        options={{
          title: 'Scan Report',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="reports"
        options={{
          title: 'Reports',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="report/[id]"
        options={{
          title: 'Report Details',
          headerShown: false,
        }}
      />

      {/* Legal & Compliance Pages */}
      <Stack.Screen
        name="privacy"
        options={{
          title: 'Privacy Policy',
        }}
      />
      <Stack.Screen
        name="terms"
        options={{
          title: 'Terms of Service',
        }}
      />
      <Stack.Screen
        name="medical-disclaimer"
        options={{
          title: 'Medical Disclaimer',
        }}
      />
    </Stack>
  );
}
