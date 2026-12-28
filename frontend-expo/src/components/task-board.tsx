import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C } from './atlas-ui';
import { type Status, type Task, statusLabels, useWorkspace } from '@/lib/workspace-store';
import { useTaskModal } from './task-modal';
import { useLocalToday, useResponsiveWidth } from '@/hooks/use-hydration';
import { useTaskDetail } from '@/hooks/use-task-detail';

const colors = { todo: '#e0e3d3', doing: '#e9d9c9', done: '#d8e2dc' };
export function TaskBoard({ tasks }: { tasks: Task[] }) {
  const width = useResponsiveWidth();
  return <View style={[s.board, width >= 900 && { flexDirection: 'row' }]}>
    {(['todo', 'doing', 'done'] as Status[]).map(status => {
      const items = tasks.filter(t => t.status === status);
      return <View key={status} style={[s.column, { backgroundColor: colors[status] }]}>
        <View style={s.row}><Text style={s.columnTitle}>●  {statusLabels[status]}</Text>
          <Text style={s.count}>{String(items.length).padStart(2, '0')}</Text></View>
        {items.length ? items.map(task => <TaskCard key={task.id} task={task} />)
          : <Text style={s.empty}>Chưa có công việc.</Text>}
      </View>;
    })}
  </View>;
}
function TaskCard({ task }: { task: Task }) {
  const openTask = useTaskModal();
  const openDetail = useTaskDetail();
  const { setStatus, userId, groups } = useWorkspace();
  const canChange = task.kind === 'personal' || task.creatorId === userId || task.assigneeId === userId ||
    groups.find(g => g.id === task.groupId)?.ownerId === userId;
  const today = useLocalToday();
  const next: Record<Status, Status> = { todo: 'doing', doing: 'done', done: 'todo' };
  return <View style={s.card}>
    <Pressable onPress={() => openDetail(task)} accessibilityRole="button" accessibilityLabel={'Xem chi tiết ' + task.title} style={{ gap: 12 }}>
    <View style={s.row}>
      <Text style={[s.badge, { backgroundColor: task.kind === 'personal' ? C.green : C.blue }]}>
        {task.kind === 'personal' ? 'CÁ NHÂN' : 'NHÓM'}
      </Text><Text style={s.id}>#{String(Math.abs(task.id)).padStart(3, '0')}</Text>
    </View>
    <View>
      <Text style={[s.taskTitle, task.status === 'done' && { textDecorationLine: 'line-through', color: C.muted }]}>{task.title}</Text>
    </View>
    </Pressable>
    <View style={[s.row, s.footer]}>
      <Text style={s.date}>◷  {task.date || (task.kind === 'personal' ? today : '') || 'Chưa đặt hạn'}</Text>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <Pressable style={s.action} onPress={() => openTask({ id: task.id })}>
          <Text style={s.actionText}>Sửa</Text>
        </Pressable>
        {canChange && <Pressable style={s.action} onPress={() => {
          if (task.kind === 'personal' && task.repeat && task.repeat !== 'Không lặp') { openTask({ id: task.id }); return; }
          void setStatus(task.id, task.kind === 'personal' && task.status !== 'done' ? 'done' : next[task.status]);
        }}>
          <Text style={s.actionText}>{task.kind === 'personal' && task.repeat && task.repeat !== 'Không lặp'
            ? 'Lần lặp' : task.status === 'done' ? 'Mở lại' : task.kind === 'personal' ? 'Hoàn thành' : 'Tiếp →'}</Text>
        </Pressable>}
      </View>
    </View>
  </View>;
}
const s = StyleSheet.create({
  board: { gap: 12, alignItems: 'stretch' },
  column: { flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 12, gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  columnTitle: { color: C.ink, fontSize: 16, fontWeight: '800' },
  count: { color: C.ink, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2 },
  card: { backgroundColor: C.paper, borderColor: C.line, borderWidth: 1, borderRadius: 13, padding: 14, gap: 12, shadowColor: C.ink, shadowOffset: { width: 0, height: 2 }, shadowOpacity: .18, shadowRadius: 0, elevation: 1 },
  badge: { color: C.ink, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 6, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  id: { color: C.muted, fontSize: 11 },
  taskTitle: { color: C.ink, fontSize: 19, fontWeight: '800', lineHeight: 25 },
  footer: { borderTopWidth: 1, borderColor: C.line, paddingTop: 10, flexWrap: 'wrap' },
  date: { color: C.muted, fontSize: 12 },
  action: { borderWidth: 1, borderColor: C.line, backgroundColor: '#e8ebdf', borderRadius: 8, paddingHorizontal: 9, paddingVertical: 6 },
  actionText: { color: C.ink, fontWeight: '700', fontSize: 12 },
  empty: { color: C.muted, padding: 8 },
});
