import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { repeatValues, type Task } from './workspace-store';

const preference = 'atlas_reminders_enabled';
let queue = Promise.resolve();
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
  }),
});

function occurrenceAt(task: Task, index: number) {
  const base = new Date(task.date + 'T' + (task.allDay ? '00:00' : task.startTime || '09:00') + ':00');
  const repeat = Object.keys(repeatValues).find(k => repeatValues[k] === task.repeat) ?? 'none';
  const amount = index * (task.repeatInterval || 1);
  if (repeat === 'daily' || repeat === 'weekly') base.setDate(base.getDate() + amount * (repeat === 'weekly' ? 7 : 1));
  if (repeat === 'monthly' || repeat === 'yearly') {
    const day = base.getDate();
    base.setDate(1);
    base.setMonth(base.getMonth() + amount * (repeat === 'yearly' ? 12 : 1));
    const last = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    base.setDate(Math.min(day, last));
  }
  return { date: base, repeating: repeat !== 'none' };
}
function dateKey(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
async function clearAtlas() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(scheduled.filter(n => n.content.data?.atlas === true)
    .map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)));
}
export function syncReminders(tasks: Task[], signedIn: boolean) {
  queue = queue.catch(() => {}).then(async () => {
    await clearAtlas();
    if (!signedIn || await SecureStore.getItemAsync(preference) !== '1') return;
    const now = Date.now(), horizon = now + 30 * 86400000;
    const pending: { time: number; title: string; id: number }[] = [];
    for (const task of tasks.filter(t => t.kind === 'personal' && t.reminder)) {
      for (let i = 0; i < 20000; i++) {
        const { date, repeating } = occurrenceAt(task, i);
        if (!Number.isFinite(date.getTime()) || date.getTime() > horizon ||
            (task.repeatUntil && dateKey(date) > task.repeatUntil)) break;
        const exception = task.exceptions?.find(x => x.occurrence_date.slice(0, 10) === dateKey(date));
        if (!(repeating ? exception?.is_cancelled || exception?.is_completed : task.status === 'done')) {
          for (const minutes of (task.reminder ?? '').split(',').map(s => Number(s.trim()))) {
            const time = date.getTime() - minutes * 60000;
            if (Number.isFinite(minutes) && minutes >= 0 && time > now && time <= horizon)
              pending.push({ time, title: task.title, id: task.id });
          }
        }
        if (!repeating) break;
      }
    }
    for (const item of pending.sort((a, b) => a.time - b.time).slice(0, 60)) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Nhắc việc Mạch', body: item.title, data: { atlas: true, taskId: item.id } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(item.time) },
      });
    }
  }).catch(() => {});
  return queue;
}
export async function enableReminders(tasks: Task[]) {
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('default', { name: 'Nhắc việc', importance: AndroidImportance.DEFAULT });
  const permission = await Notifications.requestPermissionsAsync();
  if (permission.status !== 'granted') return false;
  await SecureStore.setItemAsync(preference, '1');
  await syncReminders(tasks, true);
  return true;
}
