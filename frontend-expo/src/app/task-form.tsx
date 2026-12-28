import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, C, Field, Heading, Screen, ui } from '@/components/atlas-ui';
import { statusLabels } from '@/components/task-board';
import { type Status, useWorkspace } from '@/lib/workspace-store';
import { useLocalToday } from '@/hooks/use-hydration';

export default function TaskForm() {
  const params = useLocalSearchParams<{ id?: string; kind?: string; groupId?: string }>();
  const store = useWorkspace();
  const router = useRouter();
  const existing = store.tasks.find(t => t.id === Number(params.id));
  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [kind, setKind] = useState<'personal' | 'group'>(existing?.kind ?? (params.kind === 'group' ? 'group' : 'personal'));
  const [groupId, setGroupId] = useState(existing?.groupId ?? Number(params.groupId || store.groups[0]?.id || 0));
  const [status, setStatus] = useState<Status>(existing?.status ?? 'todo');
  const today = useLocalToday();
  const [dateDraft, setDate] = useState<string | null>(existing?.date || null);
  const date = dateDraft ?? today;
  const [end, setEnd] = useState(existing?.end ?? '');
  const [repeat, setRepeat] = useState(existing?.repeat ?? 'Không lặp');
  const [reminder, setReminder] = useState(existing?.reminder ?? '');
  const [steps, setSteps] = useState(existing?.steps?.join('\n') ?? '');
  const [assignee, setAssignee] = useState(existing?.assignee ?? '');
  const [comment, setComment] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');
  const group = store.groups.find(g => g.id === groupId);
  const save = () => {
    if (!title.trim() || !date.trim() || (kind === 'group' && !group)) {
      setError('Vui lòng nhập tên, ngày và chọn nhóm nếu là việc nhóm.'); return;
    }
    if (end && end < date) { setError('Ngày kết thúc phải từ ngày bắt đầu trở đi.'); return; }
    store.saveTask({
      id: existing?.id, title: title.trim(), description, kind, status, date, end,
      groupId: kind === 'group' ? groupId : undefined,
      assignee: kind === 'group' ? assignee : undefined,
      repeat: kind === 'personal' ? repeat : undefined,
      reminder: kind === 'personal' ? reminder : undefined,
      steps: kind === 'personal' ? steps.split('\n').map(x => x.trim()).filter(Boolean) : undefined,
    });
    router.back();
  };
  return <Screen>
    <Heading eyebrow="Mạch / Công việc" title={existing ? 'Sửa công việc' : 'Thêm công việc'} />
    <View style={s.card}>
      <Text style={ui.label}>Loại công việc</Text>
      <View style={s.row}>{(['personal', 'group'] as const).map(k =>
        <Button key={k} label={k === 'personal' ? 'Cá nhân' : 'Nhóm'} secondary={kind !== k} onPress={() => setKind(k)} />)}</View>
      <Field label="Tên công việc" value={title} onChangeText={setTitle} placeholder="Nhập tên công việc" />
      <Field label="Mô tả" value={description} onChangeText={setDescription} multiline placeholder="Nội dung công việc" />
      <Field label="Ngày bắt đầu" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
      <Field label="Ngày kết thúc hoặc hạn" value={end} onChangeText={setEnd} placeholder="YYYY-MM-DD" />
      <Text style={ui.label}>Trạng thái</Text>
      <View style={s.row}>{(['todo', 'doing', 'done'] as Status[]).map(k =>
        <Button key={k} label={statusLabels[k]} secondary={status !== k} onPress={() => setStatus(k)} />)}</View>
      {kind === 'personal' ? <>
        <Text style={ui.label}>Lặp lại</Text>
        <View style={s.row}>{['Không lặp', 'Hằng ngày', 'Hằng tuần', 'Hằng tháng', 'Hằng năm'].map(k =>
          <Button key={k} label={k} secondary={repeat !== k} onPress={() => setRepeat(k)} />)}</View>
        <Field label="Nhắc trước (phút)" value={reminder} onChangeText={setReminder} keyboardType="number-pad" />
        <Field label="Bước nhỏ, mỗi dòng một bước" value={steps} onChangeText={setSteps} multiline />
      </> : <>
        <Text style={ui.label}>Nhóm</Text>
        <View style={s.row}>{store.groups.map(g =>
          <Button key={g.id} label={g.name} secondary={groupId !== g.id} onPress={() => { setGroupId(g.id); setAssignee(''); }} />)}</View>
        <Text style={ui.label}>Người được giao</Text>
        <View style={s.row}>{['', ...(group?.members ?? [])].map(m =>
          <Button key={m} label={m || 'Chưa giao'} secondary={assignee !== m} onPress={() => setAssignee(m)} />)}</View>
      </>}
      {!!error && <Text style={{ color: '#9c3026' }}>{error}</Text>}
      <View style={s.row}><Button label="Lưu công việc" onPress={save} /><Button label="Hủy" secondary onPress={() => router.back()} /></View>
      {existing && <Button label={confirmDelete ? 'Xác nhận xóa' : 'Xóa công việc'} secondary onPress={() => {
        if (confirmDelete) { store.removeTask(existing.id); router.back(); } else setConfirmDelete(true);
      }} />}
    </View>
    {existing?.kind === 'group' && <View style={s.card}>
      <Text style={ui.label}>Bình luận</Text>
      {store.comments.filter(c => c.taskId === existing.id).map(c =>
        <Text key={c.id} style={ui.subtitle}>{c.author} · {c.text}</Text>)}
      <Field label="Nội dung" value={comment} onChangeText={setComment} />
      <Button label="Gửi bình luận" onPress={() => { if (comment.trim()) { store.addComment(existing.id, comment.trim()); setComment(''); } }} />
    </View>}
  </Screen>;
}
const s = StyleSheet.create({
  card: { backgroundColor: C.paper, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 18, gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
