import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, C, Heading, Screen, ui } from '@/components/atlas-ui';
import { TaskBoard } from '@/components/task-board';
import { AtlasHero } from '@/components/atlas-hero';
import { useWorkspace } from '@/lib/workspace-store';
import { useTodayLabel } from '@/hooks/use-hydration';

export default function Home() {
  const { tasks } = useWorkspace();
  const [filter, setFilter] = useState<'all' | 'personal' | 'group'>('all');
  const router = useRouter();
  const today = useTodayLabel();
  return <Screen>
    <View style={s.meta}><Text style={ui.eyebrow}>01 / Không gian Mạch</Text>
      <Text style={ui.eyebrow}>{today}</Text></View>
    <AtlasHero section="Tổng quan" title="Bản đồ hôm nay." subtitle="Theo dõi từng chặng và đưa công việc về đúng vị trí." />
    <View style={s.metrics}>
      {([['todo', 'Chờ xử lý', C.green], ['doing', 'Đang làm', C.orange], ['done', 'Hoàn thành', C.blue]] as const).map(([key, label, color]) =>
        <View key={key} style={[s.metric, { backgroundColor: color }]}>
          <Text style={s.metricNumber}>{String(tasks.filter(t => t.status === key).length).padStart(2, '0')}</Text>
          <Text style={s.metricLabel}>{label}</Text>
        </View>)}
    </View>
    <View style={{ gap: 8 }}>
      <Heading eyebrow="02 / Bảng công việc" title="Các chặng công việc" />
      <View style={s.controls}>
        <View style={s.filters}>{([['all', 'Tất cả'], ['personal', 'Cá nhân'], ['group', 'Nhóm']] as const).map(([key, label]) =>
          <Pressable key={key} onPress={() => setFilter(key)} style={[s.filter, filter === key && { backgroundColor: C.paper }]}>
            <Text style={s.filterText}>{label}</Text></Pressable>)}</View>
        <Button label="+ Thêm việc" onPress={() => router.push('/task-form')} />
      </View>
    </View>
    <TaskBoard tasks={tasks.filter(t => filter === 'all' || t.kind === filter)} />
    <Text style={ui.eyebrow}>Mạch / Atlas · Dữ liệu mẫu</Text>
  </Screen>;
}
const s = StyleSheet.create({
  meta: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  metrics: { flexDirection: 'row', gap: 8 },
  metric: { flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: 13, padding: 12, gap: 2 },
  metricNumber: { color: C.ink, fontSize: 28, fontFamily: 'Georgia' },
  metricLabel: { color: C.ink, fontWeight: '700', fontSize: 12 },
  controls: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  filters: { flexDirection: 'row', backgroundColor: '#dfe2d4', borderRadius: 10, padding: 3 },
  filter: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8 },
  filterText: { color: C.ink, fontWeight: '700', fontSize: 13 },
});
