import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, C, Field, Heading, Screen, ui } from '@/components/atlas-ui';
import { TaskBoard } from '@/components/task-board';
import { useWorkspace } from '@/lib/workspace-store';

export default function GroupDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { groups, tasks, documents, addMember, addDocument } = useWorkspace();
  const group = groups.find(g => g.id === Number(id));
  const [tab, setTab] = useState<'tasks' | 'members' | 'documents'>('tasks');
  const [value, setValue] = useState('');
  const router = useRouter();
  if (!group) return <Screen><Text>Không tìm thấy nhóm.</Text></Screen>;
  return <Screen>
    <Heading eyebrow="Không gian nhóm" title={group.name} subtitle={group.members.join(' · ')} />
    <View style={s.tabs}>{([['tasks', 'Công việc'], ['members', 'Thành viên'], ['documents', 'Tài liệu']] as const).map(([key, label]) =>
      <Button key={key} label={label} secondary={tab !== key} onPress={() => { setTab(key); setValue(''); }} />)}</View>
    {tab === 'tasks' && <>
      <Button label="+ Thêm việc nhóm" onPress={() => router.push({ pathname: '/task-form', params: { kind: 'group', groupId: id } })} />
      <TaskBoard tasks={tasks.filter(t => t.groupId === group.id)} />
    </>}
    {tab === 'members' && <View style={s.card}>
      <Text style={ui.label}>Danh sách thành viên</Text>
      {group.members.map(m => <Text key={m} style={ui.subtitle}>●  {m}</Text>)}
      <Field label="Tên thành viên mẫu" value={value} onChangeText={setValue} />
      <Button label="Thêm thành viên" onPress={() => { if (value.trim()) { addMember(group.id, value.trim()); setValue(''); } }} />
    </View>}
    {tab === 'documents' && <View style={s.card}>
      <Text style={ui.label}>Tài liệu nhóm</Text>
      {documents.filter(d => d.groupId === group.id).map(d => <Text key={d.id} style={ui.subtitle}>▤  {d.name}</Text>)}
      {!documents.some(d => d.groupId === group.id) && <Text style={ui.subtitle}>Chưa có tài liệu.</Text>}
      <Field label="Tên tài liệu mẫu" value={value} onChangeText={setValue} />
      <Button label="Thêm tài liệu mẫu" onPress={() => { if (value.trim()) { addDocument(group.id, value.trim()); setValue(''); } }} />
    </View>}
  </Screen>;
}
const s = StyleSheet.create({
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  card: { backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, padding: 18, borderRadius: 16, gap: 12 },
});
