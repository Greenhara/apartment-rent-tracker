import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { LedgerEntry, MonthlyRecord } from '../types';
import { monthKey } from '../utils/months';
import { saveMonthlyRecord } from './monthlyRecords';

const col = collection(db, 'ledger');

function recordRef(propertyId: string, year: number, month: number) {
  return doc(db, 'properties', propertyId, 'monthlyRecords', monthKey(year, month));
}

async function getOrCreateRecord(propertyId: string, year: number, month: number): Promise<MonthlyRecord> {
  const ref = recordRef(propertyId, year, month);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const data = snap.data();
    return {
      id: snap.id,
      propertyId,
      year,
      month,
      rentPaid: data.rentPaid ?? false,
      rentIncomeAmount: data.rentIncomeAmount ?? 0,
      income: data.income ?? 0,
      utilities: data.utilities ?? {
        electric: false,
        water: false,
        gas: false,
        internet: false,
        trash: false,
      },
      expenses: data.expenses ?? [],
    };
  }
  return {
    id: monthKey(year, month),
    propertyId,
    year,
    month,
    rentPaid: false,
    rentIncomeAmount: 0,
    income: 0,
    utilities: { electric: false, water: false, gas: false, internet: false, trash: false },
    expenses: [],
  };
}

async function syncToProperty(entry: LedgerEntry) {
  if (!entry.propertyId) return;

  const record = await getOrCreateRecord(entry.propertyId, entry.year, entry.month);

  if (entry.type === 'income') {
    await saveMonthlyRecord(entry.propertyId, entry.year, entry.month, {
      ...record,
      income: record.income + entry.amount,
    });
  } else {
    await saveMonthlyRecord(entry.propertyId, entry.year, entry.month, {
      ...record,
      expenses: [
        ...record.expenses,
        {
          id: entry.id,
          topic: entry.description || 'Expense',
          body: '',
          amount: entry.amount,
          ...(entry.category ? { category: entry.category } : {}),
        },
      ],
    });
  }
}

async function unsyncFromProperty(entry: LedgerEntry) {
  if (!entry.propertyId) return;

  const record = await getOrCreateRecord(entry.propertyId, entry.year, entry.month);

  if (entry.type === 'income') {
    await saveMonthlyRecord(entry.propertyId, entry.year, entry.month, {
      ...record,
      income: Math.max(0, record.income - entry.amount),
    });
  } else {
    await saveMonthlyRecord(entry.propertyId, entry.year, entry.month, {
      ...record,
      expenses: record.expenses.filter((e) => e.id !== entry.id),
    });
  }
}

export function subscribeLedger(callback: (entries: LedgerEntry[]) => void): Unsubscribe {
  const q = query(col, orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    const entries = snap.docs.map((d) => ({ id: d.id, ...d.data() } as LedgerEntry));
    callback(entries);
  });
}

export async function addLedgerEntry(data: Omit<LedgerEntry, 'id' | 'createdAt'>) {
  const now = new Date().toISOString();
  const ref = await addDoc(col, { ...data, createdAt: now });
  const entry: LedgerEntry = { id: ref.id, ...data, createdAt: now };
  if (data.propertyId) {
    await syncToProperty(entry);
  }
  return ref.id;
}

export async function assignLedgerEntry(entry: LedgerEntry, propertyId: string) {
  if (entry.propertyId === propertyId) return;
  if (entry.propertyId) {
    await unsyncFromProperty(entry);
  }
  const updated: LedgerEntry = { ...entry, propertyId };
  await updateDoc(doc(db, 'ledger', entry.id), { propertyId });
  await syncToProperty(updated);
}

export async function updateLedgerEntry(
  oldEntry: LedgerEntry,
  updates: Partial<
    Pick<LedgerEntry, 'amount' | 'description' | 'year' | 'month' | 'propertyId' | 'category'>
  >,
) {
  if (oldEntry.propertyId) {
    await unsyncFromProperty(oldEntry);
  }

  // Firestore rejects `undefined`; an explicit undefined category means "clear it".
  const payload: Record<string, unknown> = { ...updates };
  if ('category' in updates && updates.category === undefined) {
    payload.category = deleteField();
  }
  await updateDoc(doc(db, 'ledger', oldEntry.id), payload);

  const newEntry: LedgerEntry = { ...oldEntry, ...updates };
  if ('category' in updates && updates.category === undefined) {
    delete newEntry.category;
  }

  if (newEntry.propertyId) {
    await syncToProperty(newEntry);
  }
}

export async function deleteLedgerEntry(entry: LedgerEntry) {
  if (entry.propertyId) {
    await unsyncFromProperty(entry);
  }
  await deleteDoc(doc(db, 'ledger', entry.id));
}
