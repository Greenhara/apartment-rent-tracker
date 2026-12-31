import {
  collection,
  addDoc,
  updateDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  getDocs,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { Property } from '../types';

const col = collection(db, 'properties');

export function subscribeProperties(callback: (properties: Property[]) => void): Unsubscribe {
  const q = query(col, orderBy('name'));
  return onSnapshot(q, (snap) => {
    const properties = snap.docs.map(
      (d) => ({ id: d.id, kind: 'property', isRented: true, ...d.data() } as Property),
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
  const propertyRef = doc(db, 'properties', id);
  const [records, tasks, notes, ledgerEntries, events] = await Promise.all([
    getDocs(collection(propertyRef, 'monthlyRecords')),
    getDocs(collection(propertyRef, 'tasks')),
    getDocs(collection(propertyRef, 'notes')),
    getDocs(query(collection(db, 'ledger'), where('propertyId', '==', id))),
    getDocs(query(collection(db, 'events'), where('propertyId', '==', id))),
  ]);

  const deleteRefs = [
    ...records.docs.map((snapshot) => snapshot.ref),
    ...tasks.docs.map((snapshot) => snapshot.ref),
    ...notes.docs.map((snapshot) => snapshot.ref),
    ...ledgerEntries.docs.map((snapshot) => snapshot.ref),
    propertyRef,
  ];

  // Firestore batches are limited to 500 writes. Remove the parent last so
  // a failed cleanup does not leave its data detached from the property.
  const writes = [
    ...deleteRefs.map((ref) => ({ kind: 'delete' as const, ref })),
    ...events.docs.map((snapshot) => ({ kind: 'detach' as const, ref: snapshot.ref })),
  ];
  for (let offset = 0; offset < writes.length; offset += 500) {
    const batch = writeBatch(db);
    for (const write of writes.slice(offset, offset + 500)) {
      if (write.kind === 'delete') batch.delete(write.ref);
      else batch.update(write.ref, { propertyId: null });
    }
    await batch.commit();
  }
}
