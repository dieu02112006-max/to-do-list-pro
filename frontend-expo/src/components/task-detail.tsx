import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, C, Field, Heading, Screen, ui } from './atlas-ui';
import { useTaskModal } from './task-modal';
import { statusLabels, useWorkspace } from '@/lib/workspace-store';
import { openDocument } from '@/lib/documents';

export function TaskDetail({ taskId, groupId }: { taskId: number; groupId?: number }) {
  const store = useWorkspace();
  const router = useRouter();
  const edit = useTaskModal();
  const [comment, setComment] = useState('');
  const [notice, setNotice] = useState('');
  const task = [...store.tasks, ...store.events].find(t => t.id === taskId &&
    (groupId === undefined ? t.kind === 'personal' : t.kind === 'group' && t.groupId === groupId));
  const back = <Button label="‹ Quay lại" secondary onPress={() => {
    if (router.canGoBack()) router.back();
    else if (groupId !== undefined) router.replace({ pathname: '/group/[id]', params: { id: String(groupId) } });
    else router.replace('/personal');
  }} />;
  if (!task) return <Screen>{back}<Text style={ui.subtitle}>{store.ready ? 'Không tìm thấy công việc.' : 'Đang tải…'}</Text></Screen>;
  const group = store.groups.find(g => g.id === task.groupId);
  const calendar = store.calendars.find(c => c.id === task.calendarId);
  const canChange = task.kind === 'personal' || task.creatorId === store.userId ||
    task.assigneeId === store.userId || group?.ownerId === store.userId;
  const next = task.status === 'todo' ? 'doing' : task.status === 'doing' ? 'done' : 'todo';
  return <Screen>
    {back}
    <Heading title={task.title} subtitle={task.kind === 'group' ? 'Công việc nhóm' : task.personalType === 'event' ? 'Sự kiện cá nhân' : 'Công việc cá nhân'} />
    <View style={{ backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 16, gap: 10 }}>
      <Text style={ui.label}>Trạng thái · {statusLabels[task.status]}</Text>
      <Text style={ui.subtitle}>Ngày · {task.date || 'Chưa đặt'}</Text>
      {!!task.startTime && !task.allDay && <Text style={ui.subtitle}>Giờ · {task.startTime}{task.endTime ? ' – ' + task.endTime : ''}</Text>}
      {task.allDay && <Text style={ui.subtitle}>Cả ngày</Text>}
      {calendar && <Text style={ui.subtitle}>Lịch · {calendar.name}</Text>}
      {group && <Button label={'Nhóm · ' + group.name} secondary onPress={() => router.push({ pathname: '/group/[id]', params: { id: String(group.id) } })} />}
      {task.kind === 'group' && <Text style={ui.subtitle}>Người được giao · {task.assignee || 'Chưa giao'}</Text>}
      {task.kind === 'group' && <Text style={ui.subtitle}>Ưu tiên · {({ low: 'Thấp', medium: 'Trung bình', high: 'Cao' } as Record<string, string>)[task.priority || ''] || 'Chưa đặt'}</Text>}
      {!!task.location && <Text style={ui.subtitle}>Địa điểm · {task.location}</Text>}
      {!!task.repeat && task.repeat !== 'Không lặp' && <Text style={ui.subtitle}>Lặp · {task.repeat}</Text>}
      <Text style={ui.label}>Mô tả</Text>
      <Text style={ui.subtitle}>{task.description || 'Chưa có mô tả.'}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {canChange && <Button label="Chỉnh sửa" onPress={() => edit({ id: task.id })} />}
        {canChange && task.kind === 'group' && <Button label={task.status === 'done' ? 'Mở lại' : 'Chuyển trạng thái'} secondary onPress={() => { void store.setStatus(task.id, next); }} />}
        {task.kind === 'personal' && task.personalType === 'task' && (!task.repeat || task.repeat === 'Không lặp') &&
          <Button label={task.status === 'done' ? 'Mở lại' : 'Hoàn thành'} secondary onPress={() => { void store.setStatus(task.id, task.status === 'done' ? 'todo' : 'done'); }} />}
      </View>
    </View>
    {!!task.stepData?.length && <View style={{ gap: 8 }}>
      <Text style={ui.label}>Bước nhỏ</Text>
      {task.stepData.map(step => <Pressable key={step.id} onPress={() => { void store.step(task.id, step.id, !step.is_done); }}>
        <Text style={ui.subtitle}>{step.is_done ? '☑' : '☐'}  {step.title}</Text>
      </Pressable>)}
    </View>}
    {task.kind === 'group' && <View style={{ gap: 10 }}>
      <Text style={ui.label}>Bình luận</Text>
      {store.comments.filter(c => c.taskId === task.id).map(c => <Text key={c.id} style={ui.subtitle}>{c.author} · {c.text}</Text>)}
      <Field label="Nội dung" value={comment} onChangeText={setComment} multiline />
      <Button label="Gửi bình luận" onPress={() => { if (comment.trim()) void store.addComment(task.id, comment.trim()).then(ok => { if (ok) setComment(''); }); }} />
      <Text style={ui.label}>Tài liệu</Text>
      {store.documents.filter(d => d.taskId === task.id).map(d => <Button key={d.id} label={d.name} secondary onPress={() => {
        void openDocument(d.id, d.name).catch(e => setNotice(e instanceof Error ? e.message : 'Không mở được tệp.'));
      }} />)}
      {!!notice && <Text style={ui.subtitle}>{notice}</Text>}
    </View>}
  </Screen>;
}
