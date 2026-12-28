import { View } from 'react-native';
import { AtlasHero } from '@/components/atlas-hero';
import { Button, Heading, Screen } from '@/components/atlas-ui';
import { useTaskModal } from '@/components/task-modal';
import { TaskBoard } from '@/components/task-board';
import { useWorkspace } from '@/lib/workspace-store';

export default function Personal() {
  const { tasks } = useWorkspace();
  const openTask = useTaskModal();
  return <Screen>
    <AtlasHero title="Nhịp việc của bạn." />
    <View style={{ gap: 8 }}>
      <Heading title="Không gian cá nhân" />
      <Button label="+ Thêm việc" onPress={() => openTask({ kind: 'personal' })} />
    </View>
    <TaskBoard tasks={tasks.filter(t => t.kind === 'personal')} />
  </Screen>;
}
