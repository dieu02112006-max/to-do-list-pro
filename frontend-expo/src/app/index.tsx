import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, C, Heading, Screen } from '@/components/atlas-ui';
import { TaskBoard } from '@/components/task-board';
import { AtlasHero } from '@/components/atlas-hero';
import { useWorkspace } from '@/lib/workspace-store';
import { useTaskModal } from '@/components/task-modal';

export default function Home() {
  const { tasks } = useWorkspace();
  const [filter, setFilter] = useState<'all' | 'personal' | 'group'>('all');
  const openTask = useTaskModal();
  return <Screen>
    <AtlasHero title="Bản đồ hôm nay." />
    <View style={s.metrics}>
      {([['todo', 'Chờ xử lý', C.green], ['doing', 'Đang làm', C.orange], ['done', 'Hoàn thành', C.blue]] as const).map(([key, label, color]) =>
        <View key={key} style={[s.metric, { backgroundColor: color }]}>
          <Text style={s.metricNumber}>{String(tasks.filter(t => t.status === key).length).padStart(2, '0')}</Text>
          <Text style={s.metricLabel}>{label}</Text>
        </View>)}
    </View>
    <View style={{ gap: 8 }}>
      <Heading title="Các chặng công việc" />
      <View style={s.controls}>
        <View style={s.filters}>{([['all', 'Tất cả'], ['personal', 'Cá nhân'], ['group', 'Nhóm']] as const).map(([key, label]) =>
          <Pressable key={key} onPress={() => setFilter(key)} style={[s.filter, filter === key && { backgroundColor: C.paper }]}>
            <Text style={s.filterText}>{label}</Text></Pressable>)}</View>
        <Button label="+ Thêm việc" onPress={() => openTask({ kind: filter === 'group' ? 'group' : 'personal' })} />
      </View>
    </View>
    <TaskBoard tasks={tasks.filter(t => filter === 'all' || t.kind === filter)} />
  </Screen>;
}
const s = StyleSheet.create({
  metrics: { flexDirection: 'row', gap: 8 },
  metric: { flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: 13, padding: 12, gap: 2 },
  metricNumber: { color: C.ink, fontSize: 28, fontFamily: 'Georgia' },
  metricLabel: { color: C.ink, fontWeight: '700', fontSize: 12 },
  controls: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  filters: { flexDirection: 'row', backgroundColor: '#dfe2d4', borderRadius: 10, padding: 3 },
  filter: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8 },
  filterText: { color: C.ink, fontWeight: '700', fontSize: 13 },
});
