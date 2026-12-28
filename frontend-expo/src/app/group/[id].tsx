import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, C, Field, Heading, Screen, ui } from '@/components/atlas-ui';
import { TaskBoard } from '@/components/task-board';
import { useWorkspace } from '@/lib/workspace-store';
import { useTaskModal } from '@/components/task-modal';
import { openDocument, pickDocument } from '@/lib/documents';

export default function GroupDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { groups, tasks, documents, addMember, removeMember, uploadDocument, removeDocument,
    updateGroup, removeGroup, userId, loading } = useWorkspace();
  const group = groups.find(g => g.id === Number(id));
  const [tab, setTab] = useState<'tasks' | 'members' | 'documents'>('tasks');
  const [value, setValue] = useState('');
  const [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [groupName, setGroupName] = useState('');
  const router = useRouter();
  const openTask = useTaskModal();
  if (!group) return <Screen><Text>Không tìm thấy nhóm.</Text></Screen>;
  return <Screen>
    <Heading title={group.name} subtitle={group.members.map(m => m.name).join(' · ')} />
    <View style={s.tabs}>{([['tasks', 'Công việc'], ['members', 'Thành viên'], ['documents', 'Tài liệu']] as const).map(([key, label]) =>
      <Button key={key} label={label} secondary={tab !== key} onPress={() => { setTab(key); setValue(''); }} />)}</View>
    {tab === 'tasks' && <>
      <Button label="+ Thêm việc nhóm" onPress={() => openTask({ kind: 'group', groupId: Number(id) })} />
      <TaskBoard tasks={tasks.filter(t => t.groupId === group.id)} />
    </>}
    {tab === 'members' && <View style={s.card}>
      <Text style={ui.label}>Danh sách thành viên</Text>
      {group.members.map(m => <View key={m.id} style={s.tabs}>
        <Text style={ui.subtitle}>●  {m.name} · {m.email}{m.id === group.ownerId ? ' · Trưởng nhóm' : ''}</Text>
        {userId === group.ownerId && m.id !== group.ownerId &&
          <Button label="Xóa thành viên" secondary onPress={() => { void removeMember(group.id, m.id); }} />}
      </View>)}
      {userId === group.ownerId && <>
        <Field label="Email thành viên" value={value} onChangeText={setValue} keyboardType="email-address" autoCapitalize="none" />
        <Button label="Thêm thành viên" onPress={() => { if (value.trim()) void addMember(group.id, value.trim()).then(ok => { if (ok) setValue(''); }); }} />
        <Field label="Tên nhóm" value={groupName} onChangeText={setGroupName} placeholder={group.name} />
        <Button label="Đổi tên nhóm" secondary onPress={() => { if (groupName.trim()) void updateGroup(group.id, groupName.trim()).then(ok => { if (ok) setGroupName(''); }); }} />
      </>}
      <Button label={confirm ? 'Xác nhận' : userId === group.ownerId ? 'Xóa nhóm' : 'Rời nhóm'} secondary onPress={() => {
        if (!confirm) { setConfirm(true); return; }
        const action = userId === group.ownerId ? removeGroup(group.id) : removeMember(group.id, userId);
        void action.then(ok => { if (ok) router.replace('/groups'); });
      }} />
    </View>}
    {tab === 'documents' && <View style={s.card}>
      <Text style={ui.label}>Tài liệu nhóm</Text>
      {documents.filter(d => d.groupId === group.id).map(d => <View key={d.id} style={s.tabs}>
        <Text style={ui.subtitle}>▤  {d.name}</Text>
        <Button label="Tải về" secondary onPress={() => { void openDocument(d.id, d.name).catch(e => setNotice(String(e.message))); }} />
        {(userId === group.ownerId || userId === d.uploaderId) &&
          <Button label="Xóa" secondary onPress={() => { void removeDocument(d.id); }} />}
      </View>)}
      {!documents.some(d => d.groupId === group.id) && <Text style={ui.subtitle}>Chưa có tài liệu.</Text>}
      <Button label={loading ? 'Đang tải…' : 'Chọn và tải tài liệu'} onPress={() => {
        void (async () => {
          try { setNotice(''); const file = await pickDocument(); if (file) await uploadDocument(group.id, file); }
          catch (e) { setNotice(e instanceof Error ? e.message : 'Không chọn được tệp.'); }
        })();
      }} />
      {!!notice && <Text style={{ color: '#842a20' }}>{notice}</Text>}
    </View>}
  </Screen>;
}
const s = StyleSheet.create({
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  card: { backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, padding: 18, borderRadius: 16, gap: 12 },
});
