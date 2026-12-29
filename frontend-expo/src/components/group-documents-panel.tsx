import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, C, ui } from './atlas-ui';
import { PanelBanner, PanelSearch } from './group-panel-ui';
import { PageControls, usePage } from './pagination';
import { openDocument, pickDocument } from '@/lib/documents';
import { type Document, type Group, useWorkspace } from '@/lib/workspace-store';

type FileKind = 'pdf' | 'word' | 'sheet' | 'image' | 'other';
const kinds: Record<FileKind, { label: string; color: string; ink: string }> = {
  pdf: { label: 'PDF', color: '#f2d4c5', ink: '#974c38' },
  word: { label: 'Word', color: '#d4e3f3', ink: '#345e8b' },
  sheet: { label: 'Bảng tính', color: '#d8e8c7', ink: '#426b39' },
  image: { label: 'Hình ảnh', color: '#e7d8ed', ink: '#765386' },
  other: { label: 'Tệp khác', color: '#e5e1d1', ink: '#625d48' },
};

function fileKind(name: string): FileKind {
  const ext = name.includes('.') ? name.split('.').pop()?.toLowerCase() : '';
  if (ext === 'pdf') return 'pdf';
  if (['doc', 'docx', 'odt', 'rtf'].includes(ext || '')) return 'word';
  if (['xls', 'xlsx', 'csv', 'ods'].includes(ext || '')) return 'sheet';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'heic'].includes(ext || '')) return 'image';
  return 'other';
}
function fileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes < 0) return 'Chưa rõ dung lượng';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function FileIllustration({ name }: { name: string }) {
  const kind = fileKind(name);
  const { color, ink, label } = kinds[kind];
  return <View style={[s.fileArt, { backgroundColor: color }]}>
    <View style={s.paper}>
      <View style={[s.paperFold, { backgroundColor: color }]} />
      <View style={[s.paperLine, { backgroundColor: ink }]} />
      <View style={[s.paperLine, { backgroundColor: ink, width: 15 }]} />
    </View>
    <Text style={[s.fileLabel, { color: ink }]}>{label}</Text>
  </View>;
}

export function GroupDocumentsPanel({ group }: { group: Group }) {
  const { documents, tasks, userId, loading, uploadDocument, removeDocument } = useWorkspace();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FileKind | 'all'>('all');
  const [removeId, setRemoveId] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const files = documents.filter(d => d.groupId === group.id);
  const shown = files.filter(d => (filter === 'all' || fileKind(d.name) === filter)
    && d.name.toLocaleLowerCase('vi').includes(search.trim().toLocaleLowerCase('vi')));
  const page = usePage(shown);
  const upload = async () => {
    if (loading) return;
    setNotice('');
    try {
      const file = await pickDocument();
      if (file && await uploadDocument(group.id, file)) {
        setNotice('Đã thêm tài liệu vào nhóm.');
        setFilter('all'); setSearch('');
      }
    } catch (e) { setNotice(e instanceof Error ? e.message : 'Không chọn được tệp.'); }
  };
  const uploader = (file: Document) => group.members.find(m => m.id === file.uploaderId)?.name || 'Thành viên';
  return <View style={s.section}>
    <PanelBanner title="Thư viện tài liệu" subtitle={files.length + ' tài liệu được chia sẻ trong ' + group.name} accent={C.blue} />
    <View style={s.uploadArea}>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={ui.label}>Chia sẻ tệp với nhóm</Text>
        <Text style={ui.subtitle}>Thêm tài liệu để các thành viên cùng xem và tải về.</Text>
      </View>
      <Button label={loading ? 'Đang tải…' : '+ Tải tài liệu lên'} onPress={() => { void upload(); }} />
    </View>
    {!!notice && <Text style={ui.subtitle}>{notice}</Text>}
    <PanelSearch value={search} onChange={value => { setSearch(value); page.setPage(0); }} placeholder="Tìm theo tên tài liệu" />
    <View style={s.filters}>
      {(['all', 'pdf', 'word', 'sheet', 'image', 'other'] as const).map(key => <Pressable key={key}
        accessibilityRole="button" accessibilityState={{ selected: filter === key }}
        style={[s.chip, filter === key && s.activeChip]} onPress={() => { setFilter(key); page.setPage(0); }}>
        <Text style={s.chipText}>{key === 'all' ? 'Tất cả' : kinds[key].label}</Text>
      </Pressable>)}
    </View>
    <View style={s.grid}>
      {page.items.map(file => {
        const task = tasks.find(t => t.kind === 'group' && t.id === file.taskId && t.groupId === group.id);
        return <View key={file.id} style={s.card}>
          <FileIllustration name={file.name} />
          <View style={{ gap: 4 }}>
            <Text style={s.fileName}>{file.name}</Text>
            <Text style={ui.subtitle}>{fileSize(file.size)} · {uploader(file)}</Text>
            {task && <Text style={ui.subtitle}>Công việc · {task.title}</Text>}
          </View>
          <View style={s.actions}>
            <Button label="Tải về" secondary onPress={() => {
              setNotice('');
              void openDocument(file.id, file.name).catch(e => setNotice(e instanceof Error ? e.message : 'Không tải được tệp.'));
            }} />
            {(userId === group.ownerId || userId === file.uploaderId) &&
              <Pressable accessibilityRole="button" onPress={() => setRemoveId(removeId === file.id ? null : file.id)}>
                <Text style={s.remove}>Xóa</Text>
              </Pressable>}
          </View>
          {removeId === file.id && <View style={s.confirm}>
            <Text style={ui.subtitle}>Xóa tài liệu này khỏi nhóm?</Text>
            <View style={s.actions}>
              <Button label="Xác nhận" onPress={() => {
                if (!loading) void removeDocument(file.id).then(ok => { if (ok) setRemoveId(null); });
              }} />
              <Button label="Hủy" secondary onPress={() => setRemoveId(null)} />
            </View>
          </View>}
        </View>;
      })}
    </View>
    <PageControls {...page} />
    {!shown.length && <View style={s.empty}>
      <Text style={s.emptyIcon}>▤</Text>
      <Text style={ui.label}>{files.length ? 'Không tìm thấy tài liệu phù hợp' : 'Thư viện chưa có tài liệu'}</Text>
      <Text style={ui.subtitle}>{files.length ? 'Thử đổi từ khóa hoặc chọn loại tệp khác.' : 'Tải tệp đầu tiên lên để chia sẻ với nhóm.'}</Text>
    </View>}
  </View>;
}

const s = StyleSheet.create({
  section: { gap: 14 },
  uploadArea: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, backgroundColor: C.paper, borderColor: C.line, borderWidth: 1, borderStyle: 'dashed', padding: 16, borderRadius: 16 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: { borderWidth: 1, borderColor: C.line, backgroundColor: C.paper, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 18 },
  activeChip: { backgroundColor: C.lime, borderColor: C.ink },
  chipText: { color: C.ink, fontWeight: '700', fontSize: 13 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { flexGrow: 1, flexBasis: 250, maxWidth: 440, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 16, gap: 12 },
  fileArt: { height: 86, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  paper: { width: 36, height: 48, borderRadius: 5, backgroundColor: '#fffaf0', paddingHorizontal: 6, paddingTop: 21, gap: 4, overflow: 'hidden' },
  paperFold: { position: 'absolute', right: 0, top: 0, width: 11, height: 11, borderBottomLeftRadius: 4 },
  paperLine: { height: 3, width: 24, borderRadius: 2 },
  fileLabel: { fontSize: 17, fontWeight: '800' },
  fileName: { color: C.ink, fontSize: 17, fontWeight: '800' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
  remove: { color: '#934532', fontSize: 14, fontWeight: '700' },
  confirm: { backgroundColor: '#f4e1d9', padding: 10, borderRadius: 10, gap: 8 },
  empty: { alignItems: 'center', gap: 6, padding: 24, backgroundColor: C.paper, borderRadius: 16, borderWidth: 1, borderColor: C.line },
  emptyIcon: { color: C.muted, fontSize: 36 },
});
