import { repeatValues, type Task } from './workspace-store';

export function dateKey(d: Date) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
export function addDays(d: Date, amount: number) {
  const result = new Date(d); result.setDate(result.getDate() + amount); return result;
}
export function addMonths(d: Date, amount: number) {
  const result = new Date(d), day = result.getDate();
  result.setDate(1); result.setMonth(result.getMonth() + amount);
  result.setDate(Math.min(day, new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate()));
  return result;
}
export function parseDay(value: string) { return new Date(value + 'T00:00:00'); }
export type Occurrence = { task: Task; date: string; start: Date; end: Date; done: boolean };
export function occurrences(tasks: Task[], from: Date, to: Date): Occurrence[] {
  const result: Occurrence[] = [];
  for (const task of tasks) {
    const base = new Date(task.date + 'T' + (task.allDay ? '00:00' : task.startTime || '09:00') + ':00');
    const last = new Date((task.end || task.date) + 'T' + (task.allDay ? '23:59' : task.endTime || task.startTime || '09:00') + ':00');
    if (!Number.isFinite(base.getTime()) || !Number.isFinite(last.getTime())) continue;
    const repeat = Object.keys(repeatValues).find(k => repeatValues[k] === task.repeat) ?? 'none';
    const interval = task.repeatInterval || 1;
    for (let i = 0; i < 20000; i++) {
      const n = i * interval;
      const start = repeat === 'daily' ? addDays(base, n) : repeat === 'weekly' ? addDays(base, n * 7)
        : repeat === 'monthly' ? addMonths(base, n) : repeat === 'yearly' ? addMonths(base, n * 12) : base;
      const end = new Date(start.getTime() + last.getTime() - base.getTime());
      if (start >= to || (task.repeatUntil && dateKey(start) > task.repeatUntil)) break;
      const date = dateKey(start);
      const exception = task.exceptions?.find(x => x.occurrence_date.slice(0, 10) === date);
      if (end >= from && !exception?.is_cancelled) {
        result.push({ task, date, start, end, done: repeat === 'none' ? task.status === 'done' : !!exception?.is_completed });
      }
      if (repeat === 'none') break;
    }
  }
  return result.sort((a, b) => a.start.getTime() - b.start.getTime());
}
