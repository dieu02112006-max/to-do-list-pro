import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, C, Field, ui } from './atlas-ui';
import { MemberAvatar, PanelBanner } from './group-panel-ui';
import { PageControls, usePage } from './pagination';
import { api } from '@/lib/api';
import { type Group, type Member, useWorkspace } from '@/lib/workspace-store';

type Message = {
  id: number; user_id: number; content: string; created_at: string; user: Member;
  task_id?: number | null; task?: { id: number; title: string } | null;
};
type Page = { messages: Message[]; has_more: boolean };

function messageTime(value: string) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toLocaleString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }) : '';
}

export function GroupDiscussionPanel({ group }: { group: Group }) {
  const { userId } = useWorkspace();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const page = usePage(messages);
  const [hasMore, setHasMore] = useState(false);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [removeId, setRemoveId] = useState<number | null>(null);
  const olderLoaded = useRef(false);
  const removed = useRef(new Set<number>());
  const path = '/workspaces/' + group.id + '/messages';

  const refresh = useCallback(async () => {
    const page = await api<Page>(path);
    setMessages(current => {
      const latest = page.messages.filter(m => !removed.current.has(m.id));
      const min = latest.length ? Math.min(...latest.map(m => m.id)) : 0;
      const max = latest.length ? Math.max(...latest.map(m => m.id)) : 0;
      const retained = current.filter(m => !removed.current.has(m.id) &&
        (min ? m.id < min || m.id > max : false));
      return [...latest, ...retained].sort((a, b) => b.id - a.id);
    });
    if (!olderLoaded.current) setHasMore(page.has_more);
  }, [path]);

  useEffect(() => {
    let active = true;
    void refresh().catch(e => { if (active) setError(e instanceof Error ? e.message : 'Không tải được thảo luận.'); })
      .finally(() => { if (active) setLoading(false); });
    const timer = setInterval(() => { void refresh().catch(() => {}); }, 20000);
    return () => { active = false; clearInterval(timer); };
  }, [refresh]);

  const send = async () => {
    if (!draft.trim() || busy) return;
    setBusy(true); setError('');
    try {
      const message = await api<Message>(path, 'POST', { content: draft.trim() });
      setMessages(current => [message, ...current.filter(m => m.id !== message.id)]);
      setDraft('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Không gửi được bình luận.'); }
    finally { setBusy(false); }
  };
  const older = async () => {
    if (busy || !messages.length) return;
    setBusy(true); setError('');
    try {
      const before = messages[messages.length - 1].id;
      const result = await api<Page>(path + '?before_id=' + before);
      setMessages(current => {
        const byId = new Map([...current, ...result.messages].filter(m => !removed.current.has(m.id)).map(m => [m.id, m]));
        return [...byId.values()].sort((a, b) => b.id - a.id);
      });
      page.setPage(Math.floor(messages.length / 10));
      olderLoaded.current = true; setHasMore(result.has_more);
    } catch (e) { setError(e instanceof Error ? e.message : 'Không tải được bình luận cũ.'); }
    finally { setBusy(false); }
  };
  const remove = async (id: number) => {
    if (busy) return;
    setBusy(true); setError('');
    try {
      await api(path + '/' + id, 'DELETE');
      removed.current.add(id);
      setMessages(current => current.filter(m => m.id !== id)); setRemoveId(null);
    } catch (e) { setError(e instanceof Error ? e.message : 'Không xóa được bình luận.'); }
    finally { setBusy(false); }
  };
  return <View style={s.section}>
    <PanelBanner title="Thảo luận nhóm" subtitle={'Trao đổi và chia sẻ bình luận trong ' + group.name} accent={C.orange} />
    <View style={s.composer}>
      <Text style={ui.label}>Viết bình luận</Text>
      <Field label="Nội dung" value={draft} onChangeText={setDraft} multiline maxLength={5000}
        placeholder="Nhập nội dung bạn muốn chia sẻ với nhóm…" />
      <Button label={busy ? 'Đang xử lý…' : 'Gửi bình luận'} onPress={() => { void send(); }} />
    </View>
    <View style={s.headingRow}>
      <Text style={ui.label}>Bình luận gần đây</Text>
      <Button label="Làm mới" secondary onPress={() => {
        setError('');
        void refresh().catch(e => setError(e instanceof Error ? e.message : 'Không tải được thảo luận.'));
      }} />
    </View>
    {!!error && <Text style={s.error}>{error}</Text>}
    {loading && <Text style={ui.subtitle}>Đang tải bình luận…</Text>}
    {!loading && !messages.length && !error && <View style={s.composer}>
      <Text style={ui.subtitle}>Chưa có bình luận. Hãy bắt đầu cuộc thảo luận của nhóm.</Text>
    </View>}
    {page.items.map(message => <View key={message.id} style={s.message}>
      <View style={s.identity}>
        <MemberAvatar name={message.user.name} id={message.user_id} size={42} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={ui.label}>{message.user.name}{message.user_id === userId ? ' · Bạn' : ''}</Text>
          <Text style={ui.subtitle}>{messageTime(message.created_at)}</Text>
        </View>
        {!message.task_id && (message.user_id === userId || group.ownerId === userId) &&
          <Pressable accessibilityRole="button" onPress={() => setRemoveId(removeId === message.id ? null : message.id)}>
            <Text style={s.error}>Xóa</Text>
          </Pressable>}
      </View>
      {message.task && <Pressable accessibilityRole="button" style={s.taskLink} onPress={() => {
        router.push({ pathname: '/group/[id]/task/[taskId]', params: { id: String(group.id), taskId: String(message.task?.id) } });
      }}><Text style={s.taskLinkText}>Công việc · {message.task.title} →</Text></Pressable>}
      <Text style={s.content}>{message.content}</Text>
      {removeId === message.id && <View style={s.identity}>
        <Button label="Xác nhận xóa" onPress={() => { void remove(message.id); }} />
        <Button label="Hủy" secondary onPress={() => setRemoveId(null)} />
      </View>}
    </View>)}
    <PageControls {...page} />
    {hasMore && page.page === page.count - 1 && <Button label="Xem bình luận cũ hơn" secondary onPress={() => { void older(); }} />}
  </View>;
}

const s = StyleSheet.create({
  section: { gap: 14 },
  composer: { backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 16, gap: 10 },
  headingRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  message: { backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 16, gap: 12 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  content: { color: C.ink, fontSize: 16, lineHeight: 24 },
  taskLink: { alignSelf: 'flex-start', backgroundColor: C.blue, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  taskLinkText: { color: C.ink, fontWeight: '700', fontSize: 13 },
  error: { color: '#934532', fontWeight: '700', fontSize: 14 },
});
