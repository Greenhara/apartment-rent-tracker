import { collection, addDoc, onSnapshot, query, orderBy, type Unsubscribe } from 'firebase/firestore';
import { db } from '../firebase';
import type { Category } from '../types';

const col = collection(db, 'categories');

export function subscribeCategories(callback: (categories: Category[]) => void): Unsubscribe {
  const q = query(col, orderBy('name'));
  return onSnapshot(q, (snap) => {
    const categories = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category));
    callback(categories);
  });
}

export async function addCategory(data: Omit<Category, 'id' | 'createdAt'>) {
  const now = new Date().toISOString();
  const ref = await addDoc(col, { ...data, createdAt: now });
  const category: Category = { id: ref.id, ...data, createdAt: now };
  return category;
}
