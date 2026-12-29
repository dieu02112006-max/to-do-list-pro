import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, C, Field, Heading, ui } from './atlas-ui';
import { useTaskModal } from './task-modal';
import { useLocalToday } from '@/hooks/use-hydration';
import { addDays, addMonths, dateKey, occurrences, parseDay } from '@/lib/occurrences';
import { useWorkspace } from '@/lib/workspace-store';

type Mode = 'day' | 'week' | 'month' | 'upcoming';
export function PersonalCalendar({ calendarId }: { calendarId: number | null }) {
  const { tasks, events, calendars, occurrence } = useWorkspace();
  const today = useLocalToday();
  const [selected, setSelected] = useState('');
  const [mode, setMode] = useState<Mode>('week');
  const [search, setSearch] = useState('');
  const [occ, setOcc] = useState<{ id: number; date: string } | null>(null);
  const openTask = useTaskModal();
  const day = parseDay(selected || today || '2000-01-01');
  const first = mode === 'week' ? addDays(day, -((day.getDay() + 6) % 7))
    : mode === 'month' ? new Date(day.getFullYear(), day.getMonth(), 1) : day;
  const end = mode === 'week' ? addDays(first, 7) : mode === 'month' ? addMonths(first, 1)
    : addDays(first, mode === 'upcoming' ? 30 : 1);
  const visible = [...tasks.filter(t => t.kind === 'personal'), ...events].filter(t =>
    (calendarId === null ? calendars.some(c => c.id === t.calendarId && c.is_visible) : t.calendarId === calendarId)
    && t.title.toLocaleLowerCase('vi').includes(search.toLocaleLowerCase('vi')));
  const items = today ? occurrences(visible, first, end) : [];
  const move = (direction: number) => {
    setSelected(dateKey(mode === 'month' ? addMonths(day, direction) : addDays(day, direction * (mode === 'week' ? 7 : mode === 'upcoming' ? 30 : 1))));
    setOcc(null);
  };
  const monthOffset = (first.getDay() + 6) % 7;
  const monthDays = Math.round((end.getTime() - first.getTime()) / 86400000);
  return <View style={s.panel}>
    <Heading title="Lịch cá nhân" />
    <View style={s.row}>{([['day', 'Ngày'], ['week', 'Tuần'], ['month', 'Tháng'], ['upcoming', 'Sắp tới']] as const).map(([key, label]) =>
      <Button key={key} label={label} secondary={mode !== key} onPress={() => { setMode(key); setOcc(null); }} />)}</View>
    <View style={s.row}>
      <Button label="‹" secondary onPress={() => move(-1)} />
      <Text style={ui.label}>{selected || today}</Text>
      <Button label="›" secondary onPress={() => move(1)} />
      <Button label="Hôm nay" secondary onPress={() => { setSelected(''); setOcc(null); }} />
    </View>
    <Field label="Tìm trong lịch" value={search} onChangeText={setSearch} placeholder="Tên công việc hoặc sự kiện" />
    {mode === 'month' && <View style={s.grid}>
      {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => <Text key={d} style={s.cell}>{d}</Text>)}
      {Array.from({ length: monthOffset }, (_, i) => <View key={'blank' + i} style={s.cell} />)}
      {Array.from({ length: monthDays }, (_, i) => {
        const d = dateKey(addDays(first, i)), count = items.filter(x => x.date === d).length;
        return <Pressable key={d} style={[s.cell, count > 0 && { backgroundColor: C.green }]}
          onPress={() => { setSelected(d); setMode('day'); }}>
          <Text style={ui.label}>{i + 1}</Text><Text style={ui.subtitle}>{count ? count + ' mục' : ''}</Text>
        </Pressable>;
      })}
    </View>}
    {items.map(item => <View key={item.task.id + ':' + item.date} style={s.item}>
      <Text style={ui.label}>{item.date} · {item.task.allDay ? 'Cả ngày' : item.start.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</Text>
      <Text style={ui.subtitle}>{item.task.title}{item.done ? ' · Hoàn thành' : ''}</Text>
      <View style={s.row}>
        <Button label="Sửa" secondary onPress={() => openTask({ id: item.task.id })} />
        {item.task.personalType === 'task' && item.task.repeat !== 'Không lặp' &&
          <Button label="Thao tác lần này" secondary onPress={() => setOcc({ id: item.task.id, date: item.date })} />}
      </View>
      {occ?.id === item.task.id && occ.date === item.date && <View style={s.row}>
        <Button label={item.done ? 'Mở lại' : 'Hoàn thành'} onPress={() => {
          void occurrence(item.task.id, item.date, { is_completed: !item.done }).then(ok => { if (ok) setOcc(null); });
        }} />
        <Button label="Hủy lần này" secondary onPress={() => {
          void occurrence(item.task.id, item.date, { is_cancelled: true }).then(ok => { if (ok) setOcc(null); });
        }} />
      </View>}
    </View>)}
    {!items.length && <Text style={ui.subtitle}>Không có mục lịch trong khoảng này.</Text>}
  </View>;
}
const s = StyleSheet.create({
  panel: { backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 18, padding: 16, gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.285%', minHeight: 46, padding: 4, borderWidth: .5, borderColor: C.line },
  item: { padding: 12, borderWidth: 1, borderColor: C.line, borderRadius: 12, gap: 6 },
});
