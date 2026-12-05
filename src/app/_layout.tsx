import { Stack } from 'expo-router';
import { ApplicationsProvider } from '../context/ApplicationsContext';

export default function RootLayout() {
  return (
    <ApplicationsProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: 'My Applications' }} />
        <Stack.Screen name="application-form" options={{ title: 'Application' }} />
      </Stack>
    </ApplicationsProvider>
  );
}
