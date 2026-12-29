import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, ApiError, readSession, saveSession } from './api';

export type Status = 'todo' | 'doing' | 'done';
export const statusLabels: Record<Status, string> = { todo: 'Chờ xử lý', doing: 'Đang thực hiện', done: 'Hoàn thành' };
export type Member = { id: number; name: string; email: string };
export type ProfileUser = Member & {
  role?: string; created_at?: string | null; email_verified_at?: string | null;
};
export type Calendar = { id: number; name: string; color: string; is_default: boolean; is_visible: boolean };
export type Task = {
  id: number; title: string; kind: 'personal' | 'group'; status: Status;
  date: string; end: string; description: string; groupId?: number;
  assignee?: string; assigneeId?: number; priority?: string; calendarId?: number;
  creatorId?: number; completedAt?: string;
  personalType?: 'task' | 'event'; startTime?: string; endTime?: string;
  allDay?: boolean; location?: string;
  repeat?: string; repeatInterval?: number; repeatUntil?: string;
  reminder?: string; steps?: string[]; stepData?: { id: number; title: string; is_done: boolean }[];
  exceptions?: { occurrence_date: string; is_completed: boolean; is_cancelled: boolean }[];
};
export type Group = { id: number; name: string; ownerId: number; members: Member[] };
export type Comment = { id: number; taskId: number; author: string; text: string };
export type Document = { id: number; groupId: number; name: string; size: number; uploaderId: number; taskId?: number };
type RawEvent = {
  id: number; calendar_id: number; type: 'task' | 'event'; title: string; description: string | null;
  status?: Status;
  start_at: string; end_at: string; completed_at: string | null; repeat_type: string;
  repeat_interval: number; repeat_until: string | null;
  all_day: boolean; location: string | null;
  steps: { id: number; title: string; is_done: boolean }[];
  reminders: { minutes_before: number }[]; exceptions: NonNullable<Task['exceptions']>;
};
type RawTask = {
  id: number; workspace_id: number; created_by: number; title: string; description: string | null; status: Status;
  priority: string; due_at: string | null; assignment: { user_id: number; user: Member } | null;
  comments: { id: number; task_id: number; content: string; user: Member }[];
};
type RawGroup = {
  id: number; name: string; owner_id: number; members: Member[]; tasks: RawTask[];
  documents: { id: number; name: string; size: number; uploaded_by: number; task_id: number | null }[];
};
type Snapshot = {
  user: ProfileUser; groups: RawGroup[]; calendars: (Calendar & { events: RawEvent[] })[];
};
export const repeatValues: Record<string, string> = {
  none: 'Không lặp', daily: 'Hằng ngày', weekly: 'Hằng tuần', monthly: 'Hằng tháng', yearly: 'Hằng năm',
};
type TaskInput = Omit<Task, 'id'> & { id?: number; occurrenceDate?: string };
type Store = {
  ready: boolean; signedIn: boolean; name: string; email: string; userId: number; profile: ProfileUser;
  error: string; clearError: () => void; loading: boolean; refresh: () => Promise<boolean>;
  signIn: (email: string, password: string, name?: string) => Promise<boolean>;
  signOut: () => Promise<boolean>; setName: (name: string) => Promise<boolean>;
  tasks: Task[]; events: Task[]; calendars: Calendar[];
  saveTask: (task: TaskInput) => Promise<boolean>;
  removeTask: (task: Task) => Promise<boolean>; setStatus: (id: number, status: Status) => Promise<boolean>;
  groups: Group[]; addGroup: (name: string) => Promise<boolean>;
  updateGroup: (id: number, name: string) => Promise<boolean>; removeGroup: (id: number) => Promise<boolean>;
  addMember: (id: number, email: string) => Promise<boolean>; removeMember: (id: number, userId: number) => Promise<boolean>;
  comments: Comment[]; addComment: (taskId: number, text: string) => Promise<boolean>;
  documents: Document[]; uploadDocument: (id: number, file: FormData) => Promise<boolean>;
  removeDocument: (id: number) => Promise<boolean>;
  saveCalendar: (data: { id?: number; name: string; color: string; is_visible: boolean }) => Promise<boolean>;
  removeCalendar: (id: number) => Promise<boolean>;
  occurrence: (id: number, date: string, data: { is_completed?: boolean; is_cancelled?: boolean }) => Promise<boolean>;
  step: (id: number, stepId: number, done: boolean) => Promise<boolean>;
};
function mapSnapshot(data: Snapshot) {
  const personal: Task[] = data.calendars.flatMap(c => c.events.map(e => ({
    id: -e.id, kind: 'personal' as const, personalType: e.type, title: e.title,
    status: e.completed_at ? 'done' as const : e.status ?? 'todo',
    completedAt: e.completed_at ?? undefined,
    date: e.start_at.slice(0, 10), end: e.end_at.slice(0, 10),
    startTime: e.start_at.slice(11, 16), endTime: e.end_at.slice(11, 16),
    allDay: e.all_day, location: e.location ?? '',
    description: e.description ?? '', calendarId: c.id, repeat: repeatValues[e.repeat_type],
    repeatInterval: e.repeat_interval, repeatUntil: e.repeat_until?.slice(0, 10),
    reminder: e.reminders.map(r => r.minutes_before).join(', '),
    steps: e.steps.map(s => s.title), stepData: e.steps, exceptions: e.exceptions,
  })));
  const groupTasks: Task[] = data.groups.flatMap(g => g.tasks.map(t => ({
    id: t.id, kind: 'group' as const, groupId: g.id, title: t.title, status: t.status,
    date: t.due_at?.slice(0, 10) ?? '', end: '', startTime: t.due_at?.slice(11, 16),
    description: t.description ?? '', priority: t.priority,
    creatorId: t.created_by,
    assignee: t.assignment?.user?.name, assigneeId: t.assignment?.user_id,
  })));
  return {
    user: data.user, calendars: data.calendars.map(({ events: _events, ...c }) => c),
    tasks: [...personal.filter(t => t.personalType === 'task'), ...groupTasks],
    events: personal.filter(t => t.personalType === 'event'),
    groups: data.groups.map(g => ({ id: g.id, name: g.name, ownerId: g.owner_id, members: g.members })),
    comments: data.groups.flatMap(g => g.tasks.flatMap(t => t.comments.map(c => ({
      id: c.id, taskId: c.task_id, author: c.user?.name ?? 'Người dùng', text: c.content,
    })))),
    documents: data.groups.flatMap(g => g.documents.map(d => ({
      id: d.id, groupId: g.id, name: d.name, size: d.size, uploaderId: d.uploaded_by, taskId: d.task_id ?? undefined,
    }))),
  };
}
type Data = ReturnType<typeof mapSnapshot>;
const empty: Data = {
  user: { id: 0, name: '', email: '' } as ProfileUser, calendars: [], tasks: [], events: [], groups: [], comments: [], documents: [],
};
const Context = createContext<Store | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(empty);
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [loadingCount, setLoadingCount] = useState(0);
  const [error, setError] = useState('');
  const refresh = async () => {
    const result = await api<Snapshot>('/workspace-data');
    setData(mapSnapshot(result));
  };
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const session = await readSession();
        if (session) {
          const result = await api<Snapshot>('/workspace-data');
          if (active) { setData(mapSnapshot(result)); setSignedIn(true); }
        }
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) await saveSession(null);
        else if (active) setError(e instanceof Error ? e.message : 'Không tải được dữ liệu.');
      } finally { if (active) setReady(true); }
    })();
    return () => { active = false; };
  }, []);
  const run = async (action: () => Promise<void>) => {
    setLoadingCount(n => n + 1); setError('');
    try { await action(); return true; }
    catch (e) { setError(e instanceof Error ? e.message : 'Có lỗi khi xử lý dữ liệu.'); return false; }
    finally { setLoadingCount(n => n - 1); }
  };
  const reloadAfterWrite = async () => {
    try { await refresh(); }
    catch { setError('Đã lưu thay đổi nhưng chưa tải lại được dữ liệu. Hãy mở lại ứng dụng để cập nhật.'); }
  };
  const mutate = (path: string, method: string, body?: unknown) => run(async () => {
    await api(path, method, body);
    await reloadAfterWrite();
  });
  const saveTask = (t: TaskInput) => run(async () => {
    if (t.kind === 'group') {
      const body = {
        title: t.title, description: t.description, status: t.status, priority: t.priority ?? 'medium',
        due_at: t.date ? t.date + ' ' + (t.startTime || '17:00') + ':00' : null, assignee_id: t.assigneeId ?? null,
      };
      await api(t.id ? '/tasks/' + t.id : '/workspaces/' + t.groupId + '/tasks', t.id ? 'PUT' : 'POST', body);
    } else {
      const start = t.date + ' ' + (t.allDay ? '00:00' : t.startTime || '09:00') + ':00';
      const end = (t.end || t.date) + ' ' + (t.allDay ? '23:59' : t.endTime || t.startTime || '09:00') + ':00';
      const body = {
        calendar_id: t.calendarId || data.calendars.find(c => c.is_default)?.id,
        type: t.personalType ?? 'task', status: t.status, title: t.title, description: t.description,
        all_day: t.allDay ?? false, location: t.location || null,
        start_at: start, end_at: end, repeat_type: Object.keys(repeatValues).find(k => repeatValues[k] === t.repeat) ?? 'none',
        repeat_interval: t.repeatInterval || 1, repeat_until: t.repeatUntil || null,
        completed_at: t.status === 'done' ? t.completedAt ?? new Date().toISOString().slice(0, 19).replace('T', ' ') : null,
        steps: t.steps ?? [],
        reminders: (t.reminder ?? '').split(',').map(s => s.trim()).filter(Boolean).map(Number),
      };
      if (t.id && t.occurrenceDate) {
        await api('/events/' + Math.abs(t.id) + '/occurrences/' + t.occurrenceDate + '/override', 'POST', body);
      } else {
        await api(t.id ? '/events/' + Math.abs(t.id) : '/events', t.id ? 'PUT' : 'POST', body);
      }
    }
    await reloadAfterWrite();
  });
  const value: Store = {
    ready, signedIn, name: data.user.name, email: data.user.email, userId: data.user.id, profile: data.user,
    error, clearError: () => setError(''), loading: loadingCount > 0,
    refresh: () => run(refresh),
    signIn: (email, password, name) => run(async () => {
      const result = await api<{ token: string }>(name ? '/register' : '/login', 'POST', { email, password, ...(name ? { name } : {}) });
      await saveSession(result.token);
      try { await refresh(); setSignedIn(true); }
      catch (e) { await saveSession(null); throw e; }
    }),
    signOut: () => run(async () => {
      try { await api('/logout', 'POST'); }
      finally { await saveSession(null); setData(empty); setSignedIn(false); }
    }),
    setName: name => mutate('/profile', 'PUT', { name }),
    ...data, saveTask,
    removeTask: t => mutate(t.kind === 'personal' ? '/events/' + Math.abs(t.id) : '/tasks/' + t.id, 'DELETE'),
    setStatus: async (id, status) => {
      const task = data.tasks.find(t => t.id === id);
      return task ? saveTask({ ...task, status }) : false;
    },
    addGroup: name => mutate('/workspaces', 'POST', { name }),
    updateGroup: (id, name) => mutate('/workspaces/' + id, 'PUT', { name }),
    removeGroup: id => mutate('/workspaces/' + id, 'DELETE'),
    addMember: (id, email) => mutate('/workspaces/' + id + '/members', 'POST', { email }),
    removeMember: (id, userId) => mutate('/workspaces/' + id + '/members/' + userId, 'DELETE'),
    addComment: (id, content) => mutate('/tasks/' + id + '/comments', 'POST', { content }),
    uploadDocument: (id, file) => mutate('/workspaces/' + id + '/documents', 'POST', file),
    removeDocument: id => mutate('/documents/' + id, 'DELETE'),
    saveCalendar: ({ id, ...body }) => mutate(id ? '/calendars/' + id : '/calendars', id ? 'PUT' : 'POST', body),
    removeCalendar: id => mutate('/calendars/' + id, 'DELETE'),
    occurrence: (id, date, body) => mutate('/events/' + Math.abs(id) + '/occurrences/' + date, 'PUT', body),
    step: (id, stepId, done) => mutate('/events/' + Math.abs(id) + '/steps/' + stepId, 'PUT', { is_done: done }),
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useWorkspace() {
  const store = useContext(Context);
  if (!store) throw new Error('WorkspaceProvider is required');
  return store;
}
