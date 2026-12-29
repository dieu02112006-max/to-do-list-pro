import { Stack, usePathname, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, C, MobileNav } from '@/components/atlas-ui';
import { WorkspaceProvider, useWorkspace } from '@/lib/workspace-store';
import { syncReminders } from '@/lib/reminders';
import { TaskModalProvider } from '@/components/task-modal';

export default function RootLayout() {
  return <SafeAreaProvider><WorkspaceProvider><TaskModalProvider>
    <AppShell />
  </TaskModalProvider></WorkspaceProvider></SafeAreaProvider>;
}

function AppShell() {
  const { ready, signedIn, error, clearError, loading, tasks, events } = useWorkspace();
  const pathname = usePathname();
  const router = useRouter();
  const [reminderError, setReminderError] = useState('');
  useEffect(() => {
    if (!ready) return;
    const sync = () => {
      void syncReminders([...tasks, ...events], signedIn).then(() => setReminderError(''))
        .catch(() => setReminderError('Không thể cập nhật nhắc việc trên thiết bị. Hãy kiểm tra quyền thông báo.'));
    };
    sync();
    const listener = AppState.addEventListener('change', state => { if (state === 'active') sync(); });
    const timer = setInterval(sync, 60 * 60 * 1000);
    return () => { listener.remove(); clearInterval(timer); };
  }, [ready, signedIn, tasks, events]);
  useEffect(() => {
    if (!ready) return;
    const accountPage = pathname === '/login' || pathname === '/register';
    if (!signedIn && !accountPage) router.replace('/login');
    if (signedIn && accountPage) router.replace('/');
  }, [ready, signedIn, pathname, router]);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar style="dark" />
      <AppHeader />
      {!!error && <View style={{ backgroundColor: '#f8ded6', padding: 12, flexDirection: 'row', gap: 12 }}>
        <Text style={{ color: '#842a20', flex: 1 }}>{error}</Text>
        <Pressable onPress={clearError}><Text style={{ color: '#842a20', fontWeight: '700' }}>Đóng</Text></Pressable>
      </View>}
      {!!reminderError && signedIn && <View style={{ backgroundColor: '#f8ded6', padding: 12, flexDirection: 'row', gap: 12 }}>
        <Text style={{ color: '#842a20', flex: 1 }}>{reminderError}</Text>
        <Pressable onPress={() => setReminderError('')}><Text style={{ color: '#842a20' }}>Đóng</Text></Pressable>
      </View>}
      {loading && <Text style={{ color: C.muted, paddingHorizontal: 16 }}>Đang tải dữ liệu…</Text>}
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }} />
      <MobileNav />
    </SafeAreaView>
  );
}
