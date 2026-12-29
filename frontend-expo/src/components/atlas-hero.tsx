import { Image, StyleSheet, Text, View } from 'react-native';
import { C } from './atlas-ui';
import { useResponsiveWidth } from '@/hooks/use-hydration';

export function AtlasHero({ title, compact = false }: { title: string; compact?: boolean }) {
  const width = useResponsiveWidth();
  return <View style={[s.hero, compact && { minHeight: 96 }]}>
    <View style={s.text}>
      <Text style={[s.title, compact && { fontSize: 25, lineHeight: 30 }]}>{title}</Text>
    </View>
    <Image source={require('@/assets/images/atlas-map-transparent.png')} resizeMode="contain"
      style={[s.map, width >= 760 && { width: 360, height: 190 }, compact && { width: width >= 760 ? 200 : '40%', height: 96 }]} />
  </View>;
}
const s = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 20, overflow: 'hidden' },
  text: { padding: 18, flex: 1 },
  title: { color: C.ink, fontFamily: 'Georgia', fontSize: 34, lineHeight: 40 },
  map: { width: '43%', height: 110 },
});
