import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, C, ui } from './atlas-ui';
import { localToday, useLocalToday } from '@/hooks/use-hydration';
import { addMonths, dateKey, parseDay } from '@/lib/occurrences';

type PickerProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  optional?: boolean;
};

function displayDate(value: string) {
  const parts = value.split('-');
  return parts.length === 3 ? parts[2] + '/' + parts[1] + '/' + parts[0] : value;
}

export function DateField({ label, value, onChange, optional = false }: PickerProps) {
  const today = useLocalToday();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState('2000-01-01');
  const base = parseDay(month);
  const first = new Date(base.getFullYear(), base.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const move = (amount: number) => setMonth(dateKey(addMonths(first, amount)));
  return <View style={s.field}>
    <Text style={ui.label}>{label}</Text>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} style={s.trigger} onPress={() => {
      if (!open) {
        const selected = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : today || localToday();
        setMonth(selected.slice(0, 7) + '-01');
      }
      setOpen(!open);
    }}>
      <Text style={s.icon}>▦</Text>
      <Text style={[s.value, !value && s.placeholder]}>{value ? displayDate(value) : 'Chọn ngày'}</Text>
      <Text style={s.chevron}>{open ? '▴' : '▾'}</Text>
    </Pressable>
    {open && <View style={s.panel}>
      <View style={s.header}>
        <Button label="‹" secondary onPress={() => move(-1)} />
        <Text style={ui.label}>Tháng {first.getMonth() + 1}/{first.getFullYear()}</Text>
        <Button label="›" secondary onPress={() => move(1)} />
      </View>
      <View style={s.grid}>
        {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(day => <Text key={day} style={s.weekday}>{day}</Text>)}
        {Array.from({ length: offset }, (_, i) => <View key={'blank-' + i} style={s.dayCell} />)}
        {Array.from({ length: days }, (_, i) => {
          const day = dateKey(new Date(first.getFullYear(), first.getMonth(), i + 1));
          return <Pressable key={day} accessibilityRole="button" accessibilityState={{ selected: value === day }}
            style={[s.dayCell, value === day && s.selected, day === today && s.today]}
            onPress={() => { onChange(day); setOpen(false); }}>
            <Text style={s.cellText}>{i + 1}</Text>
          </Pressable>;
        })}
      </View>
      {optional && <Button label="Xóa ngày đã chọn" secondary onPress={() => { onChange(''); setOpen(false); }} />}
    </View>}
  </View>;
}

export function TimeField({ label, value, onChange }: PickerProps) {
  const [open, setOpen] = useState(false);
  const [hour, setHour] = useState(9);
  const [minute, setMinute] = useState(0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return <View style={s.field}>
    <Text style={ui.label}>{label}</Text>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} style={s.trigger} onPress={() => {
      if (!open) {
        const [h, m] = (value || '09:00').split(':').map(Number);
        setHour(h); setMinute(m);
      }
      setOpen(!open);
    }}>
      <Text style={s.icon}>◷</Text>
      <Text style={[s.value, !value && s.placeholder]}>{value || 'Chọn giờ'}</Text>
      <Text style={s.chevron}>{open ? '▴' : '▾'}</Text>
    </Pressable>
    {open && <View style={s.panel}>
      <Text style={s.timePreview}>{pad(hour)}:{pad(minute)}</Text>
      <Text style={ui.label}>Giờ</Text>
      <View style={s.grid}>
        {Array.from({ length: 24 }, (_, i) => <Pressable key={i} accessibilityRole="button"
          accessibilityState={{ selected: hour === i }} style={[s.timeCell, hour === i && s.selected]} onPress={() => setHour(i)}>
          <Text style={s.cellText}>{pad(i)}</Text>
        </Pressable>)}
      </View>
      <Text style={ui.label}>Phút</Text>
      <ScrollView nestedScrollEnabled style={{ maxHeight: 145 }} contentContainerStyle={s.grid}>
        {Array.from({ length: 60 }, (_, i) => <Pressable key={i} accessibilityRole="button"
          accessibilityState={{ selected: minute === i }} style={[s.timeCell, minute === i && s.selected]} onPress={() => setMinute(i)}>
          <Text style={s.cellText}>{pad(i)}</Text>
        </Pressable>)}
      </ScrollView>
      <View style={s.header}>
        <Button label="Hủy" secondary onPress={() => setOpen(false)} />
        <Button label="Xác nhận giờ" onPress={() => { onChange(pad(hour) + ':' + pad(minute)); setOpen(false); }} />
      </View>
    </View>}
  </View>;
}

const s = StyleSheet.create({
  field: { gap: 7, marginBottom: 14 },
  trigger: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 13, paddingVertical: 11 },
  icon: { color: C.ink, fontSize: 22 },
  value: { flex: 1, fontSize: 16, color: C.ink },
  placeholder: { color: C.muted },
  chevron: { color: C.muted, fontSize: 16 },
  panel: { padding: 12, gap: 10, borderRadius: 14, borderWidth: 1, borderColor: C.line, backgroundColor: C.paper },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: '14.2857%', textAlign: 'center', color: C.muted, fontSize: 12, paddingVertical: 5 },
  dayCell: { width: '14.2857%', minHeight: 38, justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
  timeCell: { width: '16.6666%', minHeight: 36, justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
  selected: { backgroundColor: C.lime },
  today: { borderWidth: 1, borderColor: C.line },
  cellText: { color: C.ink, fontWeight: '600', fontSize: 14 },
  timePreview: { color: C.ink, fontSize: 26, fontWeight: '800', textAlign: 'center' },
});
