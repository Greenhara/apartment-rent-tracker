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
import type { Property } from '../types';

const col = collection(db, 'properties');

export function subscribeProperties(callback: (properties: Property[]) => void): Unsubscribe {
  const q = query(col, orderBy('name'));
  return onSnapshot(q, (snap) => {
    const properties = snap.docs.map(
      (d) => ({ id: d.id, kind: 'property', ...d.data() } as Property),
    );
    callback(properties);
  });
}

export async function addProperty(data: Omit<Property, 'id'>) {
  return addDoc(col, data);
}

export async function updateProperty(id: string, data: Partial<Omit<Property, 'id'>>) {
  return updateDoc(doc(db, 'properties', id), data);
}

export async function deleteProperty(id: string) {
  return deleteDoc(doc(db, 'properties', id));
}
