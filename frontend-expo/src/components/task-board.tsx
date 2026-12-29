import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C } from './atlas-ui';
import { type Status, type Task, statusLabels, useWorkspace } from '@/lib/workspace-store';
import { useTaskModal } from './task-modal';
import { useLocalToday, useResponsiveWidth } from '@/hooks/use-hydration';
import { useTaskDetail } from '@/hooks/use-task-detail';
import { PageControls, usePage } from './pagination';

const colors = { todo: '#e0e3d3', doing: '#e9d9c9', done: '#d8e2dc' };
export function TaskBoard({ tasks }: { tasks: Task[] }) {
  const width = useResponsiveWidth();
  return <View style={[s.board, width >= 900 && { flexDirection: 'row' }]}>
    {(['todo', 'doing', 'done'] as Status[]).map(status =>
    <TaskColumn key={status} status={status} wide={width >= 900} tasks={tasks.filter(t => t.status === status)} />)}
  </View>;
}
function TaskColumn({ status, tasks, wide }: { status: Status; tasks: Task[]; wide: boolean }) {
  const page = usePage(tasks);
  return <View style={[s.column, wide && { flex: 1 }, { backgroundColor: colors[status] }]}>
        <Text style={s.columnTitle}>●  {statusLabels[status]}</Text>
        {tasks.length ? page.items.map(task => <TaskCard key={task.id} task={task} />)
          : <Text style={s.empty}>Chưa có công việc.</Text>}
        <PageControls {...page} />
  </View>;
}
function TaskCard({ task }: { task: Task }) {
  const openTask = useTaskModal();
  const openDetail = useTaskDetail();
  const { setStatus, removeTask, userId, groups, loading } = useWorkspace();
  const [panel, setPanel] = useState<'status' | 'delete' | null>(null);
  const canChange = task.kind === 'personal' || task.creatorId === userId || task.assigneeId === userId ||
    groups.find(g => g.id === task.groupId)?.ownerId === userId;
  const canDelete = task.kind === 'personal' || task.creatorId === userId ||
    groups.find(g => g.id === task.groupId)?.ownerId === userId;
  const today = useLocalToday();
  return <View style={s.card}>
    <Pressable onPress={() => openDetail(task)} accessibilityRole="button" accessibilityLabel={'Xem chi tiết ' + task.title} style={{ gap: 12 }}>
    <View style={s.row}>
      <Text style={[s.badge, { backgroundColor: task.kind === 'personal' ? C.green : C.blue }]}>
        {task.kind === 'personal' ? 'CÁ NHÂN' : 'NHÓM'}
      </Text>
    </View>
    <View>
      <Text style={[s.taskTitle, task.status === 'done' && { textDecorationLine: 'line-through', color: C.muted }]}>{task.title}</Text>
    </View>
    </Pressable>
    <View style={s.footer}>
      <Text style={s.date}>◷  {task.date || (task.kind === 'personal' ? today : '') || 'Chưa đặt hạn'}</Text>
      <View style={s.actions}>
        <Pressable style={[s.action, !canChange && s.disabled]} disabled={!canChange || loading}
          accessibilityRole="button" accessibilityState={{ disabled: !canChange, expanded: panel === 'status' }}
          onPress={() => setPanel(panel === 'status' ? null : 'status')}>
          <Text style={s.actionText}>Trạng thái ▾</Text>
        </Pressable>
        <Pressable style={s.action} onPress={() => openTask({ id: task.id })}>
          <Text style={s.actionText}>Sửa</Text>
        </Pressable>
        <Pressable style={[s.action, s.deleteAction, !canDelete && s.disabled]} disabled={!canDelete || loading}
          accessibilityRole="button" accessibilityState={{ disabled: !canDelete, expanded: panel === 'delete' }}
          onPress={() => setPanel(panel === 'delete' ? null : 'delete')}>
          <Text style={[s.actionText, { color: '#973E30' }]}>Xóa</Text>
        </Pressable>
      </View>
    </View>
    {panel === 'status' && <View style={s.panel}>
      {task.kind === 'personal' && task.repeat && task.repeat !== 'Không lặp' &&
        <Text style={s.date}>Áp dụng cho cả chuỗi lặp.</Text>}
      {(['todo', 'doing', 'done'] as Status[]).map(status => <Pressable key={status}
        style={[s.option, task.status === status && { backgroundColor: C.green }]} disabled={loading}
        onPress={() => {
          if (status === task.status) { setPanel(null); return; }
          void setStatus(task.id, status).then(ok => { if (ok) setPanel(null); });
        }}>
        <Text style={s.actionText}>{task.status === status ? '✓  ' : ''}{statusLabels[status]}</Text>
      </Pressable>)}
    </View>}
    {panel === 'delete' && <View style={s.panel}>
      <Text style={s.actionText}>Xóa công việc này?</Text>
      <View style={s.actions}>
        <Pressable style={[s.action, s.deleteAction]} disabled={loading} onPress={() => {
          void removeTask(task).then(ok => { if (ok) setPanel(null); });
        }}><Text style={[s.actionText, { color: '#973E30' }]}>Xác nhận xóa</Text></Pressable>
        <Pressable style={s.action} onPress={() => setPanel(null)}><Text style={s.actionText}>Hủy</Text></Pressable>
      </View>
    </View>}
  </View>;
}
const s = StyleSheet.create({
  board: { gap: 12, alignItems: 'stretch' },
  column: { minWidth: 0, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 12, gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  columnTitle: { color: C.ink, fontSize: 16, fontWeight: '800' },
  card: { backgroundColor: C.paper, borderColor: C.line, borderWidth: 1, borderRadius: 13, padding: 14, gap: 12, shadowColor: C.ink, shadowOffset: { width: 0, height: 2 }, shadowOpacity: .18, shadowRadius: 0, elevation: 1 },
  badge: { color: C.ink, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 6, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  taskTitle: { color: C.ink, fontSize: 19, fontWeight: '800', lineHeight: 25 },
  footer: { borderTopWidth: 1, borderColor: C.line, paddingTop: 10, gap: 8 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  panel: { gap: 6, padding: 8, backgroundColor: '#eeeee3', borderRadius: 9 },
  option: { padding: 8, borderRadius: 7 },
  deleteAction: { backgroundColor: '#f4e1d9', borderColor: '#d6b2a6' },
  disabled: { opacity: 0.45 },
  date: { color: C.muted, fontSize: 12 },
  action: { borderWidth: 1, borderColor: C.line, backgroundColor: '#e8ebdf', borderRadius: 8, paddingHorizontal: 9, paddingVertical: 6 },
  actionText: { color: C.ink, fontWeight: '700', fontSize: 12 },
  empty: { color: C.muted, padding: 8 },
});
