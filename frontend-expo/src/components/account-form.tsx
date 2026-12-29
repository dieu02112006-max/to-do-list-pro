import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, C, Field, Heading, Screen } from './atlas-ui';
import { useWorkspace } from '@/lib/workspace-store';

export function AccountForm({ mode }: { mode: 'login' | 'register' }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { signIn, loading } = useWorkspace();
  const router = useRouter();
  const submit = async () => {
    if (!email.includes('@') || !password || (mode === 'register' && (password.length < 8 || !name.trim()))) {
      setError('Nhập email, mật khẩu và họ tên. Mật khẩu đăng ký cần từ 8 ký tự.');
      return;
    }
    if (await signIn(email.trim(), password, mode === 'register' ? name.trim() : undefined)) router.replace('/');
  };
  return <Screen><View style={s.card}>
    <Heading title={mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
      subtitle="Truy cập không gian làm việc của bạn." />
    {mode === 'register' && <Field label="Họ tên" value={name} onChangeText={setName} placeholder="Tên của bạn" />}
    <Field label="Email" value={email} onChangeText={setEmail} placeholder="ban@example.com" keyboardType="email-address" autoCapitalize="none" />
    <Field label="Mật khẩu" value={password} onChangeText={setPassword} placeholder="Nhập mật khẩu" secureTextEntry />
    {!!error && <Text style={{ color: '#9c3026', marginBottom: 12 }}>{error}</Text>}
    <Button label={loading ? 'Đang xử lý…' : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'} onPress={() => { if (!loading) void submit(); }} />
    <Text style={s.link} onPress={() => router.replace(mode === 'login' ? '/register' : '/login')}>
      {mode === 'login' ? 'Tạo tài khoản' : 'Đã có tài khoản'}
    </Text>
  </View></Screen>;
}
const s = StyleSheet.create({
  card: { width: '100%', maxWidth: 440, alignSelf: 'center', backgroundColor: C.paper, borderColor: C.line, borderWidth: 1, borderRadius: 20, padding: 24, gap: 4 },
  link: { color: C.ink, fontWeight: '700', textDecorationLine: 'underline', marginVertical: 14 },
});
