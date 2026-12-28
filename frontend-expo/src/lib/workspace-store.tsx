import React, { createContext, useContext, useState, type ReactNode } from 'react';

export type Status = 'todo' | 'doing' | 'done';
export const statusLabels: Record<Status, string> = { todo: 'Chờ xử lý', doing: 'Đang thực hiện', done: 'Hoàn thành' };
export type Task = {
  id: number; title: string; kind: 'personal' | 'group'; status: Status;
  date: string; end: string; description: string; groupId?: number;
  assignee?: string; repeat?: string; reminder?: string; steps?: string[];
};
export type Group = { id: number; name: string; members: string[] };
export type Comment = { id: number; taskId: number; author: string; text: string };
export type Document = { id: number; groupId: number; name: string };
type Store = {
  name: string; setName: (name: string) => void;
  signedIn: boolean; signIn: (name: string) => void; signOut: () => void;
  tasks: Task[]; saveTask: (task: Omit<Task, 'id'> & { id?: number }) => void;
  removeTask: (id: number) => void; setStatus: (id: number, status: Status) => void;
  groups: Group[]; addGroup: (name: string) => void; addMember: (id: number, name: string) => void;
  comments: Comment[]; addComment: (taskId: number, text: string) => void;
  documents: Document[]; addDocument: (groupId: number, name: string) => void;
};
const today = '';
const initialTasks: Task[] = [
  { id: 1, title: 'Phác thảo trải nghiệm trang chủ', kind: 'personal', status: 'todo', date: today, end: '', description: '' },
  { id: 2, title: 'Tổng hợp phản hồi bộ nhận diện', kind: 'group', groupId: 1, status: 'todo', date: today, end: '', description: '', assignee: 'Bạn' },
  { id: 3, title: 'Xây dựng thư viện thành phần', kind: 'personal', status: 'doing', date: today, end: '', description: '' },
  { id: 4, title: 'Thảo luận hướng thiết kế cùng nhóm', kind: 'group', groupId: 1, status: 'doing', date: today, end: '', description: '', assignee: 'Bạn' },
  { id: 5, title: 'Rà soát tài liệu dự án', kind: 'personal', status: 'done', date: today, end: '', description: '' },
];
const Context = createContext<Store | null>(null);
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState('Bạn');
  const [signedIn, setSignedIn] = useState(false);
  const [tasks, setTasks] = useState(initialTasks);
  const [groups, setGroups] = useState<Group[]>([{ id: 1, name: 'Studio Mộc', members: ['Bạn', 'Minh Anh', 'Hoàng Nam'] }]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const saveTask: Store['saveTask'] = task => setTasks(old => task.id
    ? old.map(t => t.id === task.id ? { ...task, id: task.id } : t)
    : [...old, { ...task, id: Math.max(0, ...old.map(t => t.id)) + 1 }]);
  return <Context.Provider value={{
    name, setName, signedIn,
    signIn: displayName => { setName(displayName); setSignedIn(true); },
    signOut: () => { setName('Bạn'); setSignedIn(false); },
    tasks, saveTask, groups, comments, documents,
    removeTask: id => { setTasks(old => old.filter(t => t.id !== id)); setComments(old => old.filter(c => c.taskId !== id)); },
    setStatus: (id, status) => setTasks(old => old.map(t => t.id === id ? { ...t, status } : t)),
    addGroup: groupName => setGroups(old => [...old, { id: Math.max(0, ...old.map(g => g.id)) + 1, name: groupName, members: [name] }]),
    addMember: (id, member) => setGroups(old => old.map(g => g.id === id && !g.members.includes(member) ? { ...g, members: [...g.members, member] } : g)),
    addComment: (taskId, text) => setComments(old => [...old, { id: old.length + 1, taskId, author: name, text }]),
    addDocument: (groupId, docName) => setDocuments(old => [...old, { id: old.length + 1, groupId, name: docName }]),
  }}>{children}</Context.Provider>;
}
export function useWorkspace() {
  const store = useContext(Context);
  if (!store) throw new Error('WorkspaceProvider is required');
  return store;
}
