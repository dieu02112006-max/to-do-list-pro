import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { C, ui } from './atlas-ui';

const avatarColors = [
  ['#dce7c5', '#466337'], ['#d6e0ee', '#365b7c'], ['#f1d0b5', '#805137'],
  ['#e5d9ed', '#684d7a'], ['#cfe5df', '#34685c'],
];

export function MemberAvatar({ name, id, size = 52 }: { name: string; id: number; size?: number }) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const initials = words.slice(-2).map(word => word[0]).join('').toLocaleUpperCase('vi') || '?';
  const [backgroundColor, color] = avatarColors[Math.abs(id) % avatarColors.length];
  return <View style={[s.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor }]}>
    <Text style={{ color, fontWeight: '800', fontSize: size * .33 }}>{initials}</Text>
  </View>;
}

export function PanelSearch({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return <View style={s.search}>
    <Text style={{ color: C.muted, fontSize: 20 }}>⌕</Text>
    <TextInput accessibilityLabel={placeholder} value={value} onChangeText={onChange} placeholder={placeholder}
      placeholderTextColor={C.muted} style={s.input} />
    {!!value && <Pressable accessibilityRole="button" accessibilityLabel="Xóa tìm kiếm" onPress={() => onChange('')}>
      <Text style={ui.label}>✕</Text>
    </Pressable>}
  </View>;
}

export function PanelBanner({ title, subtitle, accent }: { title: string; subtitle: string; accent: string }) {
  return <View style={[s.banner, { backgroundColor: accent }]}>
    <View style={s.ringOne} /><View style={s.ringTwo} />
    <Text style={s.bannerTitle}>{title}</Text>
    <Text style={s.bannerText}>{subtitle}</Text>
  </View>;
}

const s = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line },
  search: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 13 },
  input: { flex: 1, minHeight: 46, color: C.ink, fontSize: 15 },
  banner: { padding: 20, borderRadius: 18, borderWidth: 1, borderColor: C.line, gap: 5, overflow: 'hidden' },
  bannerTitle: { color: C.ink, fontFamily: 'Georgia', fontSize: 27 },
  bannerText: { color: C.ink, fontSize: 14, lineHeight: 21 },
  ringOne: { position: 'absolute', right: -23, top: -45, width: 120, height: 120, borderRadius: 60, borderWidth: 14, borderColor: 'rgba(255,255,255,0.22)' },
  ringTwo: { position: 'absolute', right: 15, top: -50, width: 90, height: 90, borderRadius: 45, borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)' },
});
