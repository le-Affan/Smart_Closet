import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import React from 'react';
import { PaperProvider } from 'react-native-paper';

type IconProps = React.ComponentProps<typeof MaterialCommunityIcons>;

const iconSettings = {
  icon: (props: IconProps) => <MaterialCommunityIcons {...props} />,
};

export default function RootLayout() {
  // Temporarily removed splash screen logic for debugging
  // const [appIsReady, setAppIsReady] = React.useState(false);
  // React.useEffect(() => { /* ... */ }, []);
  // if (!appIsReady) { return null; /* Or your splash component */ }

  return (
    <PaperProvider settings={iconSettings}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
    </PaperProvider>
  );
}