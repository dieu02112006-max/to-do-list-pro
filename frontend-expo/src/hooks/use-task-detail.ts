import { useRouter } from 'expo-router';
import { type Task } from '@/lib/workspace-store';

export function useTaskDetail() {
  const router = useRouter();
  return (task: Task) => {
    if (task.kind === 'group' && task.groupId) {
      router.push({ pathname: '/group/[id]/task/[taskId]', params: { id: String(task.groupId), taskId: String(task.id) } });
    } else {
      router.push({ pathname: '/task/[id]', params: { id: String(task.id) } });
    }
  };
}
