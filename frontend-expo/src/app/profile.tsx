import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, C, Field, Heading, Screen, ui } from '@/components/atlas-ui';
import { useWorkspace } from '@/lib/workspace-store';

export default function Profile() {
  const { name, email, setName, signedIn } = useWorkspace();
  const [draft, setDraft] = useState(name);
  return <Screen>
    <Heading title="Hồ sơ cá nhân" subtitle="Thông tin hiển thị trong không gian làm việc." />
    <View style={{ backgroundColor: C.paper, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: C.line, gap: 8 }}>
      <Text style={ui.label}>{signedIn ? 'Tài khoản của bạn' : 'Chưa đăng nhập'}</Text>
      {!!email && <Text style={ui.subtitle}>{email}</Text>}
      <Field label="Tên hiển thị" value={draft} onChangeText={setDraft} />
      <Button label="Lưu thay đổi" onPress={() => { if (draft.trim()) void setName(draft.trim()); }} />
    </View>
  </Screen>;
}
