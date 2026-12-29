import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, C, Heading, Screen } from '@/components/atlas-ui';
import { TaskBoard } from '@/components/task-board';
import { GroupMembersPanel } from '@/components/group-members-panel';
import { GroupDocumentsPanel } from '@/components/group-documents-panel';
import { GroupDiscussionPanel } from '@/components/group-discussion-panel';
import { useWorkspace } from '@/lib/workspace-store';
import { useTaskModal } from '@/components/task-modal';

export default function GroupDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { groups, tasks } = useWorkspace();
  const group = groups.find(g => g.id === Number(id));
  const [tab, setTab] = useState<'tasks' | 'members' | 'documents' | 'discussion'>('tasks');
  const openTask = useTaskModal();
  if (!group) return <Screen><Text>Không tìm thấy nhóm.</Text></Screen>;
  return <Screen mapBackground>
    <Heading title={group.name} subtitle={group.members.length + ' thành viên trong nhóm'} />
    <View style={s.tabs}>
      {([['tasks', 'Công việc'], ['members', 'Thành viên'], ['documents', 'Tài liệu'], ['discussion', 'Thảo luận']] as const).map(([key, label]) =>
        <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: tab === key }}
          style={[s.tab, tab === key && s.activeTab]} onPress={() => setTab(key)}>
          <Text style={s.tabText}>{label}</Text>
        </Pressable>)}
    </View>
    {tab === 'tasks' && <>
      <Button label="+ Thêm việc nhóm" onPress={() => openTask({ kind: 'group', groupId: group.id })} />
      <TaskBoard tasks={tasks.filter(t => t.groupId === group.id)} />
    </>}
    {tab === 'members' && <GroupMembersPanel group={group} />}
    {tab === 'documents' && <GroupDocumentsPanel group={group} />}
    {tab === 'discussion' && <GroupDiscussionPanel key={group.id} group={group} />}
  </Screen>;
}

const s = StyleSheet.create({
  tabs: { flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'flex-start', gap: 5, padding: 5, borderRadius: 14, backgroundColor: '#e1e3d6', borderWidth: 1, borderColor: C.line },
  tab: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  activeTab: { backgroundColor: C.lime, borderWidth: 1, borderColor: C.ink },
  tabText: { color: C.ink, fontSize: 15, fontWeight: '700' },
});
