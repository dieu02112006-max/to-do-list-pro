import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { Button, C, Field, Screen, ui } from '@/components/atlas-ui';
import { TaskBoard } from '@/components/task-board';
import { useTaskDetail } from '@/hooks/use-task-detail';
import { useTaskModal } from '@/components/task-modal';
import { useWorkspace } from '@/lib/workspace-store';
import { enableReminders } from '@/lib/reminders';
import { useLocalToday } from '@/hooks/use-hydration';
import { addDays, dateKey, occurrences, parseDay } from '@/lib/occurrences';
import { PersonalCalendar } from '@/components/personal-calendar';
import { PersonalDocuments } from '@/components/personal-documents';
import { PageControls, usePage } from '@/components/pagination';

export default function Personal() {
  const { tasks, events, calendars, saveCalendar, removeCalendar } = useWorkspace();
  const openTask = useTaskModal();
  const openDetail = useTaskDetail();
  const [calendarName, setCalendarName] = useState('');
  const [editing, setEditing] = useState<number | undefined>();
  const [color, setColor] = useState('#1a73e8');
  const [showCalendars, setShowCalendars] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [reminderMessage, setReminderMessage] = useState('');
  const [tab, setTab] = useState<'task' | 'event'>('task');
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [panel, setPanel] = useState<'calendar' | 'documents' | null>(null);
  const today = useLocalToday();
  const base = parseDay(today || '2000-01-01');
  const monday = addDays(base, -((base.getDay() + 6) % 7) + weekOffset * 7);
  const visible = (id?: number) => calendars.some(c => c.id === id && c.is_visible);
  const allItems = tab === 'task'
    ? tasks.filter(t => t.kind === 'personal' && visible(t.calendarId))
    : events.filter(t => visible(t.calendarId));
  const dated = selectedDay ? occurrences(allItems, parseDay(selectedDay), addDays(parseDay(selectedDay), 1)) : [];
  const items = selectedDay ? dated.map(x => x.task) : allItems;
  const eventPage = usePage(items);
  return <Screen mapBackground>
    <Text style={{ color: C.ink, fontSize: 30, fontWeight: '800' }}>Cá nhân</Text>
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Button label="Công việc" secondary={tab !== 'task'} onPress={() => setTab('task')} />
      <Button label="Sự kiện" secondary={tab !== 'event'} onPress={() => setTab('event')} />
    </View>
    <View style={{ backgroundColor: C.paper, borderColor: C.line, borderWidth: 1, borderRadius: 16, padding: 12, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Button label="‹" secondary onPress={() => { setWeekOffset(n => n - 1); setSelectedDay(null); }} />
        <Text style={ui.label}>{today ? `${dateKey(monday).slice(8)}/${dateKey(monday).slice(5, 7)} – ${dateKey(addDays(monday, 6)).slice(8)}/${dateKey(addDays(monday, 6)).slice(5, 7)}` : 'Lịch tuần'}</Text>
        <Button label="›" secondary onPress={() => { setWeekOffset(n => n + 1); setSelectedDay(null); }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((label, i) => {
          const day = addDays(monday, i);
          const key = dateKey(day);
          return <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: selectedDay === key }}
            onPress={() => setSelectedDay(selectedDay === key ? null : key)}
            style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 9, backgroundColor: selectedDay === key ? C.green : 'transparent' }}>
            <Text style={{ color: C.muted, fontSize: 11 }}>{label}</Text>
            <Text style={ui.label}>{today ? day.getDate() : '–'}</Text>
          </Pressable>;
        })}
      </View>
      {selectedDay && <Button label="Xem tất cả" secondary onPress={() => setSelectedDay(null)} />}
    </View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      <Text style={ui.label}>{selectedDay ? 'Ngày ' + selectedDay : tab === 'task' ? 'Tất cả công việc' : 'Tất cả sự kiện'}</Text>
      <Button label={tab === 'task' ? '+ Thêm việc' : '+ Thêm sự kiện'} onPress={() => openTask({ kind: 'personal', personalType: tab })} />
    </View>
    {tab === 'task' ? <TaskBoard tasks={items} /> : <View style={{ gap: 10 }}>
      {eventPage.items.map(item => <Pressable key={item.id} onPress={() => openDetail(item)} style={{ backgroundColor: C.paper, borderColor: C.line, borderWidth: 1, borderRadius: 14, padding: 14, gap: 8 }}>
        <Text style={[ui.label, { fontSize: 18 }]}>{item.title}</Text>
        <Text style={ui.subtitle}>{item.date}{item.allDay ? ' · Cả ngày' : item.startTime ? ' · ' + item.startTime : ''}</Text>
      </Pressable>)}
      {!items.length && <Text style={ui.subtitle}>Chưa có sự kiện trong khoảng này.</Text>}
      <PageControls {...eventPage} />
    </View>}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      <Button label={panel === 'calendar' ? 'Đóng lịch chi tiết' : 'Lịch chi tiết'} secondary onPress={() => setPanel(panel === 'calendar' ? null : 'calendar')} />
      <Button label={panel === 'documents' ? 'Đóng tài liệu' : 'Tài liệu cá nhân'} secondary onPress={() => setPanel(panel === 'documents' ? null : 'documents')} />
      <Button label={showCalendars ? 'Đóng cài đặt lịch' : 'Cài đặt lịch'} secondary onPress={() => setShowCalendars(!showCalendars)} />
        {Platform.OS !== 'web' && <Button label="Bật nhắc việc" secondary onPress={() => {
          void enableReminders([...tasks, ...events]).then(ok => setReminderMessage(ok ? 'Đã bật nhắc việc trên thiết bị.' : 'Chưa được cấp quyền thông báo.'))
            .catch(() => setReminderMessage('Không thể đặt thông báo trên thiết bị.'));
        }} />}
      {!!reminderMessage && <Text style={ui.subtitle}>{reminderMessage}</Text>}
    </View>
    {panel === 'calendar' && <PersonalCalendar calendarId={null} />}
    {panel === 'documents' && <PersonalDocuments />}
    {showCalendars && <View style={{ backgroundColor: C.paper, padding: 16, borderRadius: 16, gap: 12 }}>
      <Text style={ui.label}>Danh sách lịch</Text>
      {calendars.map(c => <View key={c.id} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Text style={ui.subtitle}>{c.name}{c.is_default ? ' · Mặc định' : ''}</Text>
        <Button label="Sửa" secondary onPress={() => { setEditing(c.id); setCalendarName(c.name); setColor(c.color); }} />
        <Button label={c.is_visible ? 'Ẩn' : 'Hiện'} secondary onPress={() => { void saveCalendar({
          id: c.id, name: c.name, color: c.color, is_visible: !c.is_visible,
        }); }} />
        {!c.is_default && <Button label={deleteId === c.id ? 'Xác nhận xóa lịch' : 'Xóa'} secondary onPress={() => {
          if (deleteId !== c.id) { setDeleteId(c.id); return; }
          void removeCalendar(c.id).then(ok => { if (ok) setDeleteId(null); });
        }} />}
      </View>)}
      <Field label="Tên lịch" value={calendarName} onChangeText={setCalendarName} />
      <Field label="Màu lịch" value={color} onChangeText={setColor} placeholder="#1a73e8" />
      <Button label={editing ? 'Lưu lịch' : 'Tạo lịch'} onPress={() => {
        if (calendarName.trim()) void saveCalendar({
          id: editing, name: calendarName.trim(), color, is_visible: true,
        }).then(ok => { if (ok) { setEditing(undefined); setCalendarName(''); } });
      }} />
      {editing && <Button label="Hủy sửa" secondary onPress={() => { setEditing(undefined); setCalendarName(''); }} />}
    </View>}
  </Screen>;
}
