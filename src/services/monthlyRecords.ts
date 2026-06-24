import {
  collection,
  doc,
  setDoc,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { MonthlyRecord } from '../types';
import { monthKey } from '../utils/months';

function recordDoc(propertyId: string, year: number, month: number) {
  return doc(db, 'properties', propertyId, 'monthlyRecords', monthKey(year, month));
}

export function subscribeMonthlyRecords(
  propertyId: string,
  callback: (records: MonthlyRecord[]) => void,
): Unsubscribe {
  const col = collection(db, 'properties', propertyId, 'monthlyRecords');
  return onSnapshot(col, (snap) => {
    const records = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        propertyId,
        year: data.year,
        month: data.month,
        rentPaid: data.rentPaid ?? false,
        income: data.income ?? 0,
        utilities: data.utilities ?? {
          electric: false,
          water: false,
          gas: false,
          internet: false,
          trash: false,
        },
        expenses: data.expenses ?? [],
      } as MonthlyRecord;
    });
    callback(records);
  });
}

export async function saveMonthlyRecord(
  propertyId: string,
  year: number,
  month: number,
  data: Partial<Omit<MonthlyRecord, 'id' | 'propertyId'>>,
) {
  const ref = recordDoc(propertyId, year, month);
  await setDoc(ref, { propertyId, year, month, ...data }, { merge: true });
}
