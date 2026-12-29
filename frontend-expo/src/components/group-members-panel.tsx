import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, C, Field, ui } from './atlas-ui';
import { MemberAvatar, PanelBanner, PanelSearch } from './group-panel-ui';
import { PageControls, usePage } from './pagination';
import { type Group, useWorkspace } from '@/lib/workspace-store';

export function GroupMembersPanel({ group }: { group: Group }) {
  const { userId, loading, addMember, removeMember, updateGroup, removeGroup } = useWorkspace();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [invite, setInvite] = useState(false);
  const [settings, setSettings] = useState(false);
  const [removeId, setRemoveId] = useState<number | null>(null);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const owner = userId === group.ownerId;
  const members = [...group.members].sort((a, b) => Number(b.id === group.ownerId) - Number(a.id === group.ownerId));
  const query = search.trim().toLocaleLowerCase('vi');
  const shown = members.filter(m => (m.name + ' ' + m.email).toLocaleLowerCase('vi').includes(query));
  const page = usePage(shown);
  return <View style={s.section}>
    <PanelBanner title="Thành viên nhóm" subtitle={members.length + ' thành viên trong ' + group.name} accent={C.green} />
    <View style={s.toolbar}>
      <View style={s.search}><PanelSearch value={search} onChange={value => { setSearch(value); page.setPage(0); }} placeholder="Tìm tên hoặc email" /></View>
      {owner && <Button label={invite ? 'Đóng lời mời' : '+ Thêm thành viên'} onPress={() => setInvite(!invite)} />}
    </View>
    {invite && <View style={s.form}>
      <Field label="Email thành viên" hint="Nhập email của tài khoản đã đăng ký." value={email}
        onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="ten@gmail.com" />
      <Button label="Thêm vào nhóm" onPress={() => {
        if (email.trim() && !loading) void addMember(group.id, email.trim()).then(ok => { if (ok) { setEmail(''); setInvite(false); } });
      }} />
    </View>}
    <View style={s.grid}>
      {page.items.map(m => <View key={m.id} style={s.member}>
        <View style={s.identity}>
          <MemberAvatar name={m.name} id={m.id} />
          <View style={s.identityText}>
            <Text style={s.name}>{m.name}{m.id === userId ? ' · Bạn' : ''}</Text>
            <Text style={ui.subtitle}>{m.email}</Text>
          </View>
        </View>
        <View style={s.memberFooter}>
          <Text style={[s.badge, { backgroundColor: m.id === group.ownerId ? C.orange : C.green }]}>
            {m.id === group.ownerId ? 'Trưởng nhóm' : 'Thành viên'}
          </Text>
          {owner && m.id !== group.ownerId && <Pressable accessibilityRole="button" onPress={() => setRemoveId(removeId === m.id ? null : m.id)}>
            <Text style={s.remove}>Xóa khỏi nhóm</Text>
          </Pressable>}
        </View>
        {removeId === m.id && <View style={s.confirm}>
          <Text style={ui.subtitle}>Xóa thành viên này khỏi nhóm?</Text>
          <View style={s.toolbar}>
            <Button label="Xác nhận" onPress={() => { if (!loading) void removeMember(group.id, m.id).then(ok => { if (ok) setRemoveId(null); }); }} />
            <Button label="Hủy" secondary onPress={() => setRemoveId(null)} />
          </View>
        </View>}
      </View>)}
    </View>
    <PageControls {...page} />
    {!shown.length && <Text style={ui.subtitle}>Không tìm thấy thành viên phù hợp.</Text>}
    <Button label={settings ? 'Đóng cài đặt nhóm' : 'Cài đặt nhóm'} secondary onPress={() => setSettings(!settings)} />
    {settings && <View style={s.form}>
      {owner && <>
        <Field label="Tên nhóm" value={name} onChangeText={setName} placeholder={group.name} />
        <Button label="Lưu tên nhóm" onPress={() => {
          if (name.trim() && !loading) void updateGroup(group.id, name.trim()).then(ok => { if (ok) setName(''); });
        }} />
      </>}
      <Button label={confirmLeave ? 'Xác nhận ' + (owner ? 'xóa nhóm' : 'rời nhóm') : owner ? 'Xóa nhóm' : 'Rời nhóm'}
        secondary onPress={() => {
          if (!confirmLeave) { setConfirmLeave(true); return; }
          if (loading) return;
          const action = owner ? removeGroup(group.id) : removeMember(group.id, userId);
          void action.then(ok => { if (ok) router.replace('/groups'); });
        }} />
      {confirmLeave && <Button label="Hủy" secondary onPress={() => setConfirmLeave(false)} />}
    </View>}
  </View>;
}

const s = StyleSheet.create({
  section: { gap: 14 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  search: { flexGrow: 1, flexBasis: 220 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  member: { flexGrow: 1, flexBasis: 260, maxWidth: 460, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 16, gap: 14 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  identityText: { flex: 1, gap: 3 },
  name: { color: C.ink, fontSize: 18, fontWeight: '800' },
  memberFooter: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderTopWidth: 1, borderColor: C.line, paddingTop: 12 },
  badge: { color: C.ink, fontSize: 12, fontWeight: '700', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  remove: { color: '#934532', fontWeight: '700', fontSize: 13 },
  form: { backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 16, gap: 10 },
  confirm: { gap: 8, backgroundColor: '#f4e1d9', padding: 10, borderRadius: 10 },
});
