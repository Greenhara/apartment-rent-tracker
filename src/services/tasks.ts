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
import type { PropertyTask } from '../types';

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
