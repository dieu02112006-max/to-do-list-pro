import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Button, C, Heading, ui } from './atlas-ui';
import { PageControls, usePage } from './pagination';
import { api } from '@/lib/api';
import { openDocument, pickDocument } from '@/lib/documents';

type PersonalDocument = { id: number; name: string; size: number };
export function PersonalDocuments() {
  const [documents, setDocuments] = useState<PersonalDocument[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const page = usePage(documents);
  const load = async () => setDocuments(await api<PersonalDocument[]>('/personal-documents'));
  useEffect(() => {
    let active = true;
    void api<PersonalDocument[]>('/personal-documents').then(d => { if (active) setDocuments(d); })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : 'Không tải được tài liệu.'); });
    return () => { active = false; };
  }, []);
  const run = async (action: () => Promise<void>) => {
    setBusy(true); setError('');
    try { await action(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Không xử lý được tài liệu.'); }
    finally { setBusy(false); }
  };
  return <View style={{ backgroundColor: C.paper, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 16, gap: 12 }}>
    <Heading title="Tài liệu cá nhân" />
    <Button label="+ Tải tài liệu lên" onPress={() => { if (!busy) void run(async () => {
      const file = await pickDocument();
      if (file) { await api('/personal-documents', 'POST', file); await load(); page.setPage(0); }
    }); }} />
    {!!error && <Text style={{ color: '#9c3026' }}>{error}</Text>}
    {!documents.length && <Text style={ui.subtitle}>Chưa có tài liệu cá nhân.</Text>}
    {page.items.map(d => <View key={d.id} style={{ gap: 8, borderTopWidth: 1, borderColor: C.line, paddingTop: 10 }}>
      <Text style={ui.label}>{d.name}</Text>
      <Text style={ui.subtitle}>{Math.max(1, Math.round(d.size / 1024))} KB</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Button label="Tải xuống" secondary onPress={() => { void run(() => openDocument(d.id, d.name)); }} />
        <Button label={deleteId === d.id ? 'Xác nhận xóa' : 'Xóa'} secondary onPress={() => {
          if (deleteId !== d.id) { setDeleteId(d.id); return; }
          if (!busy) void run(async () => { await api('/documents/' + d.id, 'DELETE'); setDeleteId(null); await load(); });
        }} />
        {deleteId === d.id && <Button label="Hủy" secondary onPress={() => setDeleteId(null)} />}
      </View>
    </View>)}
    <PageControls {...page} />
  </View>;
}
