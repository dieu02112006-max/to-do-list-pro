import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, C, MobileNav } from '@/components/atlas-ui';
import { WorkspaceProvider } from '@/lib/workspace-store';

export default function RootLayout() {
  return <SafeAreaProvider><WorkspaceProvider>
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar style="dark" />
      <AppHeader />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }} />
      <MobileNav />
    </SafeAreaView>
  </WorkspaceProvider></SafeAreaProvider>;
}
