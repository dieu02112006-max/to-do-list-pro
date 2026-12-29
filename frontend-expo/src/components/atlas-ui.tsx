import React, { useState, type ReactNode } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { usePathname, useRouter, type Href } from 'expo-router';
import { useWorkspace } from '@/lib/workspace-store';
import { useResponsiveWidth } from '@/hooks/use-hydration';
import { AtlasBackground } from './atlas-background';
import { API_URL } from '@/lib/api';

export const C = {
  bg: '#efede4', paper: '#f8f6ee', ink: '#1c2b22', muted: '#59685b',
  line: '#b4bfac', lime: '#d3f477', green: '#dce7c5', orange: '#f1d0b5',
  blue: '#d6e0ee', dark: '#1c3025',
};
const links = [
  { title: 'Trang chủ', href: '/' }, { title: 'Cá nhân', href: '/personal' },
  { title: 'Nhóm', href: '/groups' }, { title: 'Hồ sơ', href: '/profile' },
] as const;
export function AppHeader() {
  const width = useResponsiveWidth();
  const pathname = usePathname();
  const router = useRouter();
  const { signedIn, signOut, profile } = useWorkspace();
  const [linkError, setLinkError] = useState('');
  const wide = width >= 1000;
  if (!signedIn) return null;
  const openAdmin = () => {
    const url = process.env.EXPO_PUBLIC_ADMIN_URL || API_URL.replace(/\/api\/?$/, '') + '/admin';
    setLinkError('');
    void Linking.openURL(url).catch(() => setLinkError('Không mở được trang quản trị.'));
  };
  return <View style={[s.header, width < 600 && s.headerSmall]}>
    <Pressable onPress={() => router.push('/')} style={s.brand}>
      <View style={s.logo}><Text style={s.logoText}>✓</Text></View>
      <Text style={s.brandText}>Mạch</Text>{width >= 400 && <Text style={s.atlas}>ATLAS</Text>}
    </Pressable>
    {wide && <View style={s.nav}>{links.map(link =>
      <Pressable key={link.href} onPress={() => router.push(link.href as Href)}
        style={[s.navLink, pathname === link.href && s.navActive]}>
        <Text style={[s.navText, pathname === link.href && { color: C.lime }]}>{link.title}</Text>
      </Pressable>)}</View>}
    <View style={{ flex: 1 }} />
    <>
      {profile.role === 'admin' && <Button label="Quản trị" compact={!wide} onPress={openAdmin} />}
      <Button label="Đăng xuất" secondary compact={!wide} onPress={() => { void signOut(); }} />
    </>
    {!!linkError && signedIn && <Text accessibilityRole="alert" style={{ color: '#842a20', position: 'absolute', right: 12, top: '100%', backgroundColor: C.paper, padding: 8 }}>{linkError}</Text>}
  </View>;
}
export function MobileNav() {
  const width = useResponsiveWidth();
  const pathname = usePathname();
  const router = useRouter();
  const { signedIn } = useWorkspace();
  if (!signedIn || width >= 1000 || ['/login', '/register', '/task-form'].includes(pathname)) return null;
  return <View style={s.bottomNav}>{links.map(link =>
    <Pressable key={link.href} onPress={() => router.push(link.href as Href)}
      style={[s.bottomLink, pathname === link.href && { backgroundColor: C.green }]}>
      <Text style={s.bottomText}>{link.title}</Text>
    </Pressable>)}</View>;
}
export function Screen({ children, mapBackground = false }: { children: ReactNode; mapBackground?: boolean }) {
  const width = useResponsiveWidth();
  return <AtlasBackground>
    {mapBackground && <View pointerEvents="none" style={s.mapLayer}>
      <Image source={require('@/assets/images/atlas-map-transparent.png')} resizeMode="contain"
        style={s.mapImage} />
    </View>}
    <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={[s.screen, width < 600 && s.screenSmall, width >= 1000 && s.screenLarge, mapBackground && { minHeight: '100%' }]}>
      {children}
    </ScrollView>
  </AtlasBackground>;
}
export function Button({ label, onPress, secondary = false, compact = false }: {
  label: string; onPress: () => void; secondary?: boolean; compact?: boolean;
}) {
  return <Pressable onPress={onPress} style={({ pressed }) => [
    s.button, secondary && s.secondary, compact && { paddingHorizontal: 10 }, pressed && { opacity: .75 },
  ]}><Text style={s.buttonText}>{label}</Text></Pressable>;
}
export function Field(props: TextInputProps & { label: string; hint?: string }) {
  const { label, hint, ...input } = props;
  return <View style={{ gap: 6, marginBottom: 14 }}>
    <Text style={s.label}>{label}</Text>
    {hint && <Text style={{ color: C.muted, fontSize: 13, lineHeight: 19 }}>{hint}</Text>}
    <TextInput placeholderTextColor={C.muted} style={[s.input, input.multiline && { minHeight: 90, textAlignVertical: 'top' }]} {...input} />
  </View>;
}
export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return <View style={{ gap: 3, marginBottom: 6 }}>
    <Text style={s.heading}>{title}</Text>
    {subtitle && <Text style={s.subtitle}>{subtitle}</Text>}
  </View>;
}
const s = StyleSheet.create({
  header: { minHeight: 70, backgroundColor: C.bg, borderBottomWidth: 1, borderColor: C.line, paddingHorizontal: 20, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerSmall: { minHeight: 56, paddingHorizontal: 12, paddingVertical: 6, gap: 6, flexWrap: 'wrap' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  logo: { backgroundColor: C.ink, width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-5deg' }] },
  logoText: { color: C.lime, fontSize: 27, fontWeight: '800' },
  brandText: { color: C.ink, fontSize: 27, fontWeight: '900', letterSpacing: -2 },
  atlas: { color: C.muted, fontSize: 9, fontWeight: '800', letterSpacing: 2 },
  nav: { flexDirection: 'row', gap: 5, marginLeft: 20 },
  navLink: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: 9 },
  navActive: { backgroundColor: C.ink },
  navText: { color: C.ink, fontWeight: '700', fontSize: 14 },
  bottomNav: { flexDirection: 'row', padding: 8, gap: 4, borderTopWidth: 1, borderColor: C.line, backgroundColor: C.paper },
  bottomLink: { flex: 1, paddingVertical: 12, borderRadius: 9, alignItems: 'center' },
  bottomText: { color: C.ink, fontWeight: '700', fontSize: 13, textAlign: 'center', flexShrink: 1 },
  mapLayer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0.4 },
  mapImage: { width: '100%', height: '100%' },
  screen: { width: '100%', maxWidth: 1440, alignSelf: 'center', padding: 20, paddingBottom: 28, gap: 12 },
  screenSmall: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 16, gap: 8 },
  screenLarge: { paddingHorizontal: 32 },
  button: { backgroundColor: C.lime, borderWidth: 1, borderColor: C.ink, borderRadius: 10, paddingHorizontal: 15, paddingVertical: 10, shadowColor: C.ink, shadowOffset: { width: 1, height: 3 }, shadowOpacity: .8, shadowRadius: 0, elevation: 2, alignSelf: 'flex-start' },
  secondary: { backgroundColor: C.paper, borderColor: C.line, shadowOpacity: 0, elevation: 0 },
  buttonText: { color: C.ink, fontWeight: '700', fontSize: 15, flexShrink: 1 },
  label: { color: C.ink, fontWeight: '700', fontSize: 15 },
  input: { backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 10, color: C.ink, paddingHorizontal: 13, paddingVertical: 11, fontSize: 16 },
  eyebrow: { color: C.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1.8, textTransform: 'uppercase' },
  heading: { color: C.ink, fontFamily: 'Georgia', fontSize: 34, lineHeight: 40 },
  subtitle: { color: C.muted, fontSize: 15, lineHeight: 22 },
});
export { s as ui };
