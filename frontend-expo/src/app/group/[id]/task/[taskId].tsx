import { useLocalSearchParams } from 'expo-router';
import { TaskDetail } from '@/components/task-detail';

export default function GroupTaskDetail() {
  const { id, taskId } = useLocalSearchParams<{ id: string; taskId: string }>();
  return <TaskDetail taskId={Number(taskId)} groupId={Number(id)} />;
}
