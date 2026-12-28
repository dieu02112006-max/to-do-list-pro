import { useLocalSearchParams } from 'expo-router';
import { TaskDetail } from '@/components/task-detail';

export default function PersonalTaskDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TaskDetail taskId={Number(id)} />;
}
