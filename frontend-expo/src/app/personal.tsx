import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AtlasHero } from '@/components/atlas-hero';
import { Button, Heading, Screen, ui } from '@/components/atlas-ui';
import { TaskBoard } from '@/components/task-board';
import { useWorkspace } from '@/lib/workspace-store';

export default function Personal() {
  const { tasks } = useWorkspace();
  const router = useRouter();
  return <Screen>
    <Text style={ui.eyebrow}>01 / Không gian Mạch</Text>
    <AtlasHero section="Cá nhân" title="Nhịp việc của bạn." subtitle="Sắp xếp các đầu việc cá nhân theo tiến độ." />
    <View style={{ gap: 8 }}>
      <Heading eyebrow="02 / Bảng công việc" title="Không gian cá nhân" />
      <Button label="+ Thêm việc" onPress={() => router.push({ pathname: '/task-form', params: { kind: 'personal' } })} />
    </View>
    <TaskBoard tasks={tasks.filter(t => t.kind === 'personal')} />
  </Screen>;
}
