import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, C, Field, Heading, Screen, ui } from '@/components/atlas-ui';
import { MemberAvatar } from '@/components/group-panel-ui';
import { useResponsiveWidth } from '@/hooks/use-hydration';
import { useTaskDetail } from '@/hooks/use-task-detail';
import { statusLabels, useWorkspace } from '@/lib/workspace-store';

function displayDate(value?: string | null) {
  if (!value) return 'Chưa có thông tin';
  const parts = value.slice(0, 10).split('-');
  return parts.length === 3 ? parts[2] + '/' + parts[1] + '/' + parts[0] : 'Chưa có thông tin';
}

export default function Profile() {
  const { profile, name, email, userId, setName, signedIn, loading, tasks, events, groups } = useWorkspace();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState('');
  const width = useResponsiveWidth();
  const router = useRouter();
  const openTask = useTaskDetail();
  const personal = tasks.filter(t => t.kind === 'personal');
  const assigned = tasks.filter(t => t.kind === 'group' && t.assigneeId === userId);
  const mine = [...personal, ...assigned];
  const done = mine.filter(t => t.status === 'done').length;
  const percent = mine.length ? Math.round(done * 100 / mine.length) : 0;
  const recent = [...mine].sort((a, b) => Number(a.status === 'done') - Number(b.status === 'done') ||
    (a.date || '9999').localeCompare(b.date || '9999')).slice(0, 5);
  const role = profile.role === 'admin' ? 'Quản trị viên' : profile.role === 'user' ? 'Người dùng' : profile.role || 'Chưa có thông tin';
  if (!signedIn) return <Screen mapBackground><Heading title="Hồ sơ cá nhân" /><Text style={ui.subtitle}>Vui lòng đăng nhập để xem hồ sơ.</Text></Screen>;
  return <Screen mapBackground>
    <Heading title="Hồ sơ cá nhân" />
    <View style={[s.hero, width < 600 && { padding: 14 }]}>
      <View style={s.heroRing} /><View style={s.heroRingInner} />
      <View style={s.heroRow}>
        <MemberAvatar name={name} id={userId} size={width < 600 ? 56 : 80} />
        <View style={s.heroIdentity}>
          <Text style={s.heroName}>{name}</Text>
          <Text style={s.heroEmail}>{email}</Text>
          <Text style={s.roleBadge}>{role}</Text>
        </View>
        <Button label={editing ? 'Đóng chỉnh sửa' : 'Chỉnh sửa tên'} secondary onPress={() => {
          setDraft(name); setNotice(''); setEditing(!editing);
        }} />
      </View>
    </View>
    {editing && <View style={s.card}>
      <Text style={s.sectionTitle}>Chỉnh sửa thông tin</Text>
      <Field label="Tên hiển thị" value={draft} onChangeText={setDraft} maxLength={255} />
      <View style={s.row}>
        <Button label={loading ? 'Đang lưu…' : 'Lưu thay đổi'} onPress={() => {
          if (draft.trim() && !loading) void setName(draft.trim()).then(ok => {
            if (ok) { setEditing(false); setNotice('Đã cập nhật tên hiển thị.'); }
          });
        }} />
        <Button label="Hủy" secondary onPress={() => setEditing(false)} />
      </View>
    </View>}
    {!!notice && <Text style={ui.subtitle}>{notice}</Text>}
    <View style={s.stats}>
      {([
        ['Việc cá nhân', personal.length, C.green],
        ['Việc nhóm được giao', assigned.length, C.blue],
        ['Sự kiện cá nhân', events.length, C.orange],
        ['Nhóm tham gia', groups.length, '#e5d9ed'],
      ] as const).map(([label, value, color]) => <View key={label} style={[s.stat, { backgroundColor: color }]}>
        <Text style={s.statValue}>{value}</Text>
        <Text style={s.statLabel}>{label}</Text>
      </View>)}
    </View>
    <View style={[s.columns, width >= 900 && { flexDirection: 'row' }]}>
      <View style={[s.column, width >= 900 && { flex: 1 }]}>
        <View style={s.card}>
          <Text style={s.sectionTitle}>Thông tin tài khoản</Text>
          {([
            ['Tên hiển thị', name], ['Email', email], ['Vai trò', role],
            ['Ngày tham gia', displayDate(profile.created_at)],
            ['Xác minh email', profile.email_verified_at ? 'Đã xác minh' : 'Chưa xác minh'],
          ] as const).map(([label, value]) => <View key={label} style={s.detail}>
            <Text style={s.detailLabel}>{label}</Text>
            <Text style={s.detailValue}>{value || 'Chưa có thông tin'}</Text>
          </View>)}
        </View>
        <View style={s.card}>
          <Text style={s.sectionTitle}>Nhóm của bạn</Text>
          {groups.map(group => <Pressable key={group.id} style={s.groupRow} accessibilityRole="button"
            onPress={() => router.push({ pathname: '/group/[id]', params: { id: String(group.id) } })}>
            <View style={s.groupIcon}><Text style={s.groupIconText}>{group.name.trim().charAt(0).toLocaleUpperCase('vi')}</Text></View>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={ui.label}>{group.name}</Text>
              <Text style={ui.subtitle}>{group.ownerId === userId ? 'Trưởng nhóm' : 'Thành viên'} · {group.members.length} người</Text>
            </View>
            <Text style={ui.label}>›</Text>
          </Pressable>)}
          {!groups.length && <Text style={ui.subtitle}>Bạn chưa tham gia nhóm nào.</Text>}
        </View>
      </View>
      <View style={[s.column, width >= 900 && { flex: 1 }]}>
        <View style={s.card}>
          <Text style={s.sectionTitle}>Tiến độ công việc</Text>
          <Text style={s.progressValue}>{percent}%</Text>
          <View style={s.track}><View style={[s.progress, { width: percent + '%' }]} /></View>
          <Text style={ui.subtitle}>{done} / {mine.length} công việc đã hoàn thành</Text>
        </View>
        <View style={s.card}>
          <Text style={s.sectionTitle}>Công việc của bạn</Text>
          {recent.map(task => <Pressable key={task.kind + ':' + task.id} accessibilityRole="button"
            style={s.taskRow} onPress={() => openTask(task)}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={ui.label}>{task.title}</Text>
              <Text style={ui.subtitle}>{task.kind === 'personal' ? 'Cá nhân' : 'Nhóm'} · {statusLabels[task.status]}</Text>
            </View>
            <Text style={ui.label}>›</Text>
          </Pressable>)}
          {!recent.length && <Text style={ui.subtitle}>Chưa có công việc cá nhân hoặc việc nhóm được giao.</Text>}
        </View>
      </View>
    </View>
  </Screen>;
}

const s = StyleSheet.create({
  hero: { backgroundColor: C.dark, borderRadius: 22, overflow: 'hidden', padding: 22, borderWidth: 1, borderColor: '#456149' },
  heroRing: { position: 'absolute', right: -55, top: -110, width: 240, height: 240, borderRadius: 120, borderWidth: 22, borderColor: '#354c37' },
  heroRingInner: { position: 'absolute', right: -18, top: -74, width: 165, height: 165, borderRadius: 83, borderWidth: 2, borderColor: '#54734b' },
  heroRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  heroIdentity: { flexGrow: 1, flexBasis: 160, gap: 4 },
  heroName: { color: C.paper, fontFamily: 'Georgia', fontSize: 30 },
  heroEmail: { color: '#d5dfcc', fontSize: 15 },
  roleBadge: { alignSelf: 'flex-start', backgroundColor: C.lime, color: C.ink, fontSize: 12, fontWeight: '800', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { flexGrow: 1, flexBasis: 140, padding: 15, borderRadius: 15, borderWidth: 1, borderColor: C.line, gap: 4 },
  statValue: { color: C.ink, fontFamily: 'Georgia', fontSize: 30 },
  statLabel: { color: C.ink, fontSize: 13, fontWeight: '700' },
  columns: { gap: 10 },
  column: { minWidth: 0, gap: 10 },
  card: { backgroundColor: C.paper, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 14, gap: 8 },
  sectionTitle: { color: C.ink, fontFamily: 'Georgia', fontSize: 23, marginBottom: 4 },
  detail: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6, borderTopWidth: 1, borderColor: C.line, paddingTop: 9 },
  detailLabel: { color: C.muted, fontSize: 14 },
  detailValue: { color: C.ink, fontSize: 14, fontWeight: '700', flexShrink: 1 },
  groupRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderColor: C.line },
  groupIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  groupIconText: { color: C.ink, fontWeight: '800', fontSize: 19 },
  progressValue: { color: C.ink, fontSize: 32, fontWeight: '800' },
  track: { height: 13, borderRadius: 8, backgroundColor: '#e0e3d6', overflow: 'hidden' },
  progress: { height: '100%', backgroundColor: '#83ad50', borderRadius: 8 },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, borderColor: C.line, paddingTop: 10 },
});
