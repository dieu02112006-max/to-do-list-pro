import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, C, Field, Heading, Screen, ui } from '@/components/atlas-ui';
import { type Status, repeatValues, statusLabels, useWorkspace } from '@/lib/workspace-store';
import { useLocalToday } from '@/hooks/use-hydration';
import { openDocument, pickDocument } from '@/lib/documents';
import { occurrences } from '@/lib/occurrences';

export type TaskFormParams = { id?: number; kind?: 'personal' | 'group'; groupId?: number; personalType?: 'task' | 'event' };
export function TaskFormContent({ params, onClose }: { params: TaskFormParams; onClose: () => void }) {
  const store = useWorkspace();
  const existing = [...store.tasks, ...store.events].find(t => t.id === Number(params.id));
  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [kind, setKind] = useState<'personal' | 'group'>(existing?.kind ?? (params.kind === 'group' ? 'group' : 'personal'));
  const [groupId, setGroupId] = useState(existing?.groupId ?? Number(params.groupId || store.groups[0]?.id || 0));
  const [status, setStatus] = useState<Status>(existing?.status ?? 'todo');
  const today = useLocalToday();
  const [dateDraft, setDate] = useState<string | null>(existing ? existing.date : null);
  const date = dateDraft ?? today;
  const [end, setEnd] = useState(existing?.end ?? '');
  const [repeat, setRepeat] = useState(existing?.repeat ?? 'Không lặp');
  const [reminder, setReminder] = useState(existing?.reminder ?? '');
  const [steps, setSteps] = useState(existing?.steps?.join('\n') ?? '');
  const [assignee, setAssignee] = useState<number | undefined>(existing?.assigneeId);
  const [calendarId, setCalendarId] = useState(existing?.calendarId ?? store.calendars.find(c => c.is_default)?.id);
  const [personalType, setPersonalType] = useState<'task' | 'event'>(existing?.personalType ?? params.personalType ?? 'task');
  const [startTime, setStartTime] = useState(existing?.startTime || '09:00');
  const [endTime, setEndTime] = useState(existing?.endTime || '10:00');
  const [allDay, setAllDay] = useState(existing?.allDay ?? false);
  const [location, setLocation] = useState(existing?.location ?? '');
  const [priority, setPriority] = useState(existing?.priority ?? 'medium');
  const [interval, setInterval] = useState(String(existing?.repeatInterval ?? 1));
  const [until, setUntil] = useState(existing?.repeatUntil ?? '');
  const [occurrenceDate, setOccurrenceDate] = useState(existing?.date ?? '');
  const [comment, setComment] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');
  const group = store.groups.find(g => g.id === groupId);
  const canChangeStatus = !existing || kind === 'personal' || existing.creatorId === store.userId ||
    existing.assigneeId === store.userId || group?.ownerId === store.userId;
  const canDelete = !existing || kind === 'personal' || existing.creatorId === store.userId || group?.ownerId === store.userId;
  const proposedStart = new Date(date + 'T' + (allDay ? '00:00' : startTime) + ':00');
  const proposedEnd = new Date((end || date) + 'T' + (allDay ? '23:59' : endTime) + ':00');
  const overlaps = kind === 'personal' && Number.isFinite(proposedStart.getTime()) && proposedEnd > proposedStart
    ? occurrences([...store.tasks.filter(t => t.kind === 'personal'), ...store.events]
      .filter(t => t.id !== existing?.id), proposedStart, proposedEnd)
      .filter(item => item.start < proposedEnd && item.end > proposedStart) : [];
  const save = async () => {
    if (!title.trim() || (kind === 'personal' && (!date.trim() || !calendarId)) || (kind === 'group' && !group)) {
      setError('Vui lòng nhập tên, ngày và chọn nhóm nếu là việc nhóm.'); return;
    }
    if (kind === 'personal' && ((end || date) + (allDay ? '23:59' : endTime) < date + (allDay ? '00:00' : startTime))) {
      setError('Thời gian kết thúc phải từ thời gian bắt đầu trở đi.'); return;
    }
    if (kind === 'personal' && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(startTime) || !/^\d{2}:\d{2}$/.test(endTime))) {
      setError('Nhập ngày YYYY-MM-DD và giờ HH:mm.'); return;
    }
    const ok = await store.saveTask({
      id: existing?.id, title: title.trim(), description, kind, status: kind === 'personal' && status === 'doing' ? 'todo' : status,
      date, end, calendarId, personalType, startTime, endTime, allDay, location, priority,
      repeatInterval: Number(interval) || 1, repeatUntil: until,
      groupId: kind === 'group' ? groupId : undefined,
      assigneeId: kind === 'group' ? assignee : undefined,
      repeat: kind === 'personal' ? repeat : undefined,
      reminder: kind === 'personal' ? reminder : undefined,
      steps: kind === 'personal' ? steps.split('\n').map(x => x.trim()).filter(Boolean) : undefined,
    });
    if (ok) onClose();
  };
  return <Screen>
    <Heading title={existing ? 'Sửa công việc' : 'Thêm công việc'} />
    <View style={s.card}>
      {!existing && <>
        <Text style={ui.label}>Loại công việc</Text>
        <View style={s.row}>{(['personal', 'group'] as const).map(k =>
          <Button key={k} label={k === 'personal' ? 'Cá nhân' : 'Nhóm'} secondary={kind !== k} onPress={() => setKind(k)} />)}</View>
      </>}
      <Field label="Tên công việc" value={title} onChangeText={setTitle} placeholder="Nhập tên công việc" />
      <Field label="Mô tả" value={description} onChangeText={setDescription} multiline placeholder="Nội dung công việc" />
      <Field label={kind === 'personal' ? 'Ngày bắt đầu' : 'Hạn hoàn thành (có thể để trống)'} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
      {kind === 'personal' && <>
        <Text style={ui.label}>Loại mục lịch</Text>
        <View style={s.row}>{(['task', 'event'] as const).map(k =>
          <Button key={k} label={k === 'task' ? 'Việc cần làm' : 'Sự kiện'} secondary={personalType !== k} onPress={() => setPersonalType(k)} />)}</View>
        <Text style={ui.label}>Lịch</Text>
        <View style={s.row}>{store.calendars.map(c =>
          <Button key={c.id} label={c.name} secondary={calendarId !== c.id} onPress={() => setCalendarId(c.id)} />)}</View>
        <Button label={allDay ? '✓ Cả ngày' : 'Cả ngày'} secondary={!allDay} onPress={() => setAllDay(!allDay)} />
        {!allDay && <Field label="Giờ bắt đầu" value={startTime} onChangeText={setStartTime} placeholder="HH:mm" />}
        <Field label="Ngày kết thúc" value={end} onChangeText={setEnd} placeholder="YYYY-MM-DD" />
        {!allDay && <Field label="Giờ kết thúc" value={endTime} onChangeText={setEndTime} placeholder="HH:mm" />}
        {personalType === 'event' && <Field label="Địa điểm" value={location} onChangeText={setLocation} />}
      </>}
      {(personalType === 'task' || kind === 'group') && canChangeStatus ? <>
        <Text style={ui.label}>Trạng thái</Text>
        <View style={s.row}>{(kind === 'personal' ? ['todo', 'done'] : ['todo', 'doing', 'done']).map(k =>
          <Button key={k} label={statusLabels[k as Status]} secondary={status !== k} onPress={() => setStatus(k as Status)} />)}</View>
      </> : null}
      {kind === 'personal' ? <>
        <Text style={ui.label}>Lặp lại</Text>
        <View style={s.row}>{Object.values(repeatValues).map(k =>
          <Button key={k} label={k} secondary={repeat !== k} onPress={() => setRepeat(k)} />)}</View>
        {repeat !== 'Không lặp' && <>
          <Field label="Mỗi bao nhiêu chu kỳ" value={interval} onChangeText={setInterval} keyboardType="number-pad" />
          <Field label="Ngày kết thúc lặp" value={until} onChangeText={setUntil} placeholder="YYYY-MM-DD" />
        </>}
        <Field label="Nhắc trước (phút, cách nhau bằng dấu phẩy)" value={reminder} onChangeText={setReminder} />
        {personalType === 'task' && <Field label="Bước nhỏ, mỗi dòng một bước" value={steps} onChangeText={setSteps} multiline />}
      </> : <>
        <Text style={ui.label}>Ưu tiên</Text>
        <View style={s.row}>{[['low', 'Thấp'], ['medium', 'Trung bình'], ['high', 'Cao']].map(([key, label]) =>
          <Button key={key} label={label} secondary={priority !== key} onPress={() => setPriority(key)} />)}</View>
        <Field label="Giờ đến hạn" value={startTime} onChangeText={setStartTime} placeholder="HH:mm" />
        <Text style={ui.label}>Nhóm</Text>
        <View style={s.row}>{store.groups.filter(g => !existing || g.id === existing.groupId).map(g =>
          <Button key={g.id} label={g.name} secondary={groupId !== g.id} onPress={() => { setGroupId(g.id); setAssignee(undefined); }} />)}</View>
        <Text style={ui.label}>Người được giao</Text>
        <View style={s.row}>
          <Button label="Chưa giao" secondary={assignee !== undefined} onPress={() => setAssignee(undefined)} />
          {group?.members.map(m => <Button key={m.id} label={m.name} secondary={assignee !== m.id} onPress={() => setAssignee(m.id)} />)}
        </View>
      </>}
      {!!(error || store.error) && <Text style={{ color: '#9c3026' }}>{error || store.error}</Text>}
      {!!overlaps.length && <Text style={{ color: '#875214' }}>Trùng thời gian với {overlaps.map(x => x.task.title).join(', ')}. Bạn vẫn có thể lưu.</Text>}
      <View style={s.row}><Button label={store.loading ? 'Đang lưu…' : 'Lưu công việc'} onPress={() => { if (!store.loading) void save(); }} /><Button label="Hủy" secondary onPress={onClose} /></View>
      {existing && canDelete && <Button label={confirmDelete ? 'Xác nhận xóa' : 'Xóa công việc'} secondary onPress={() => {
        if (confirmDelete) { void store.removeTask(existing).then(ok => { if (ok) onClose(); }); } else setConfirmDelete(true);
      }} />}
    </View>
    {existing?.kind === 'group' && <View style={s.card}>
      <Text style={ui.label}>Bình luận</Text>
      {store.comments.filter(c => c.taskId === existing.id).map(c =>
        <Text key={c.id} style={ui.subtitle}>{c.author} · {c.text}</Text>)}
      <Field label="Nội dung" value={comment} onChangeText={setComment} />
      <Button label="Gửi bình luận" onPress={() => {
        if (comment.trim()) void store.addComment(existing.id, comment.trim()).then(ok => { if (ok) setComment(''); });
      }} />
      <Text style={ui.label}>Tài liệu đính kèm</Text>
      {store.documents.filter(d => d.taskId === existing.id).map(d =>
        <Button key={d.id} label={d.name} secondary onPress={() => {
          void openDocument(d.id, d.name).catch(e => setError(e instanceof Error ? e.message : 'Không tải được tệp.'));
        }} />)}
      <Button label="Đính kèm tài liệu" secondary onPress={() => {
        void (async () => {
          try {
            const file = await pickDocument();
            if (file && existing.groupId) { file.append('task_id', String(existing.id)); await store.uploadDocument(existing.groupId, file); }
          } catch (e) { setError(e instanceof Error ? e.message : 'Không chọn được tệp.'); }
        })();
      }} />
    </View>}
    {existing?.kind === 'personal' && !!existing.stepData?.length && <View style={s.card}>
      <Text style={ui.label}>Tiến độ bước nhỏ</Text>
      {existing.stepData.map(step => <Button key={step.id} label={(step.is_done ? '✓ ' : '○ ') + step.title}
        secondary onPress={() => { void store.step(existing.id, step.id, !step.is_done); }} />)}
    </View>}
    {existing?.kind === 'personal' && existing.repeat && existing.repeat !== 'Không lặp' && <View style={s.card}>
      <Text style={ui.label}>Thao tác một lần lặp</Text>
      <Field label="Ngày của lần lặp" value={occurrenceDate} onChangeText={setOccurrenceDate} placeholder="YYYY-MM-DD" />
      <View style={s.row}>
        <Button label="Hoàn thành lần này" onPress={() => { void store.occurrence(existing.id, occurrenceDate, { is_completed: true }); }} />
        <Button label="Hủy lần này" secondary onPress={() => { void store.occurrence(existing.id, occurrenceDate, { is_cancelled: true }); }} />
        <Button label="Khôi phục lần này" secondary onPress={() => {
          void store.occurrence(existing.id, occurrenceDate, { is_cancelled: false, is_completed: false });
        }} />
      </View>
    </View>}
  </Screen>;
}
const s = StyleSheet.create({
  card: { backgroundColor: C.paper, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 18, gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
