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
import type { PropertyNote } from '../types';

function notesCol(propertyId: string) {
  return collection(db, 'properties', propertyId, 'notes');
}

export function subscribeNotes(
  propertyId: string,
  callback: (notes: PropertyNote[]) => void,
): Unsubscribe {
  const q = query(notesCol(propertyId), orderBy('updatedAt', 'desc'));
  return onSnapshot(q, (snap) => {
    const notes = snap.docs.map((d) => ({ id: d.id, ...d.data() } as PropertyNote));
    callback(notes);
  });
}

export async function addNote(propertyId: string, topic: string, body: string) {
  const now = new Date().toISOString();
  return addDoc(notesCol(propertyId), { propertyId, topic, body, createdAt: now, updatedAt: now });
}

export async function updateNote(
  propertyId: string,
  noteId: string,
  topic: string,
  body: string,
) {
  return updateDoc(doc(db, 'properties', propertyId, 'notes', noteId), {
    topic,
    body,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteNote(propertyId: string, noteId: string) {
  return deleteDoc(doc(db, 'properties', propertyId, 'notes', noteId));
}
