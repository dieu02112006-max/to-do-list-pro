import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AtlasHero } from '@/components/atlas-hero';
import { Button, C, Field, Heading, Screen, ui } from '@/components/atlas-ui';
import { useWorkspace } from '@/lib/workspace-store';

export default function Groups() {
  const { groups, tasks, addGroup } = useWorkspace();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const router = useRouter();
  return <Screen>
    <AtlasHero title="Cùng làm việc." />
    <Heading title="Không gian nhóm" />
    <Button label="+ Tạo nhóm" onPress={() => setAdding(!adding)} />
    {adding && <View style={s.card}>
      <Field label="Tên nhóm" value={name} onChangeText={setName} placeholder="Nhập tên nhóm" />
      <Button label="Tạo nhóm" onPress={() => { if (name.trim()) void addGroup(name.trim()).then(ok => { if (ok) { setName(''); setAdding(false); } }); }} />
    </View>}
    {groups.map(g => <Pressable key={g.id} style={s.card}
      onPress={() => router.push({ pathname: '/group/[id]', params: { id: String(g.id) } })}>
      <Text style={ui.heading}>{g.name}</Text>
      <Text style={ui.subtitle}>{g.members.length} thành viên · {tasks.filter(t => t.groupId === g.id).length} công việc</Text>
      <Text style={s.link}>Mở nhóm →</Text>
    </Pressable>)}
  </Screen>;
}
const s = StyleSheet.create({
  card: { backgroundColor: C.paper, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 18, gap: 8 },
  link: { color: C.ink, fontWeight: '800' },
});
