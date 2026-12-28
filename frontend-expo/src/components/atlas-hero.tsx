import { Image, StyleSheet, Text, View } from 'react-native';
import { C, ui } from './atlas-ui';
import { useResponsiveWidth } from '@/hooks/use-hydration';

export function AtlasHero({ section, title, subtitle }: { section: string; title: string; subtitle: string }) {
  const width = useResponsiveWidth();
  return <View style={[s.hero, width >= 760 && { flexDirection: 'row', alignItems: 'center' }]}>
    <View style={s.text}>
      <Text style={[ui.eyebrow, { color: C.lime }]}>Atlas / {section}</Text>
      <Text style={s.title}>{title}</Text>
      <Text style={s.subtitle}>{subtitle}</Text>
    </View>
    <Image source={require('@/assets/images/atlas-map.png')} resizeMode="cover"
      style={[s.map, width >= 760 && { flex: 1, height: 260 }]} />
  </View>;
}
const s = StyleSheet.create({
  hero: { backgroundColor: C.dark, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#405945' },
  text: { padding: 24, gap: 12, flexShrink: 1 },
  title: { color: C.paper, fontFamily: 'Georgia', fontSize: 44, lineHeight: 48 },
  subtitle: { color: '#d9e4d1', fontSize: 16, lineHeight: 23 },
  map: { width: '100%', height: 150 },
});
