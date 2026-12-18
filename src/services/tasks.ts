import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { PropertyTask, TaskGroup } from '../types';

function tasksCol(propertyId: string) {
  return collection(db, 'properties', propertyId, 'tasks');
}

export function subscribeTasks(
  propertyId: string,
  callback: (tasks: PropertyTask[]) => void,
): Unsubscribe {
  const q = query(tasksCol(propertyId), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    const tasks = snap.docs.map((d) => ({ id: d.id, ...d.data() } as PropertyTask));
    callback(tasks);
  });
}

export async function addTask(
  propertyId: string,
  topic: string,
  body: string,
  deadline: string,
) {
  const now = new Date().toISOString();
  return addDoc(tasksCol(propertyId), {
    propertyId,
    topic,
    body,
    deadline,
    completed: false,
    completedAt: null,
    createdAt: now,
  });
}

export async function updateTask(
  propertyId: string,
  taskId: string,
  data: Partial<Omit<PropertyTask, 'id' | 'propertyId'>>,
) {
  return updateDoc(doc(db, 'properties', propertyId, 'tasks', taskId), data);
}

export async function deleteTask(propertyId: string, taskId: string) {
  return deleteDoc(doc(db, 'properties', propertyId, 'tasks', taskId));
}

export async function toggleTaskComplete(
  propertyId: string,
  taskId: string,
  completed: boolean,
) {
  return updateTask(propertyId, taskId, {
    completed,
    completedAt: completed ? new Date().toISOString() : null,
  });
}

export async function clearCompletedTasks(propertyId: string, taskIds: string[]) {
  const batch = writeBatch(db);
  taskIds.forEach((taskId) => {
    batch.delete(doc(db, 'properties', propertyId, 'tasks', taskId));
  });
  return batch.commit();
}

const sharedTasksCol = collection(db, 'tasks');
const taskGroupsCol = collection(db, 'taskGroups');

export const GENERAL_TASK_GROUP_ID = 'general';

export function subscribeTaskGroups(callback: (groups: TaskGroup[]) => void): Unsubscribe {
  const q = query(taskGroupsCol, orderBy('name'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as TaskGroup));
  });
}

export async function addTaskGroup(name: string) {
  return addDoc(taskGroupsCol, { name, createdAt: new Date().toISOString() });
}

export function subscribeSharedTasks(callback: (tasks: PropertyTask[]) => void): Unsubscribe {
  const q = query(sharedTasksCol, orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data(), propertyId: null }) as PropertyTask));
  });
}

export async function addSharedTask(groupId: string, body: string, deadline: string) {
  const now = new Date().toISOString();
  return addDoc(sharedTasksCol, {
    propertyId: null,
    taskGroupId: groupId,
    topic: '',
    body,
    deadline,
    completed: false,
    completedAt: null,
    createdAt: now,
  });
}

export async function updateSharedTask(
  taskId: string,
  data: Partial<Pick<PropertyTask, 'body' | 'topic' | 'deadline' | 'completed' | 'completedAt'>>,
) {
  return updateDoc(doc(db, 'tasks', taskId), data);
}

export async function deleteSharedTask(taskId: string) {
  return deleteDoc(doc(db, 'tasks', taskId));
}

export async function toggleSharedTaskComplete(taskId: string, completed: boolean) {
  return updateSharedTask(taskId, {
    completed,
    completedAt: completed ? new Date().toISOString() : null,
  });
}

export async function clearCompletedSharedTasks(taskIds: string[]) {
  const batch = writeBatch(db);
  taskIds.forEach((taskId) => batch.delete(doc(db, 'tasks', taskId)));
  return batch.commit();
}
