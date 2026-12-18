import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { CalendarEvent } from '../types';

const col = collection(db, 'events');

export function subscribeEvents(callback: (events: CalendarEvent[]) => void): Unsubscribe {
  const q = query(col, orderBy('date'));
  return onSnapshot(q, (snap) => {
    const events = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title ?? '',
        body: data.body ?? '',
        completed: data.completed ?? false,
        date: data.date,
        allDay: data.allDay ?? true,
        startTime: data.startTime ?? null,
        endTime: data.endTime ?? null,
        propertyId: data.propertyId ?? null,
        createdAt: data.createdAt,
      } as CalendarEvent;
    });
    callback(events);
  });
}

export async function addEvent(data: Omit<CalendarEvent, 'id' | 'createdAt'>) {
  const now = new Date().toISOString();
  return addDoc(col, { ...data, createdAt: now });
}

export async function updateEvent(
  id: string,
  data: Partial<Omit<CalendarEvent, 'id' | 'createdAt'>>,
) {
  return updateDoc(doc(db, 'events', id), data);
}

export async function deleteEvent(id: string) {
  return deleteDoc(doc(db, 'events', id));
}
