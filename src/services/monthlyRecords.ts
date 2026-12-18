import {
  collection,
  doc,
  setDoc,
  getDoc,
  runTransaction,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { MonthlyRecord, MonthlyExpense } from '../types';
import { monthKey } from '../utils/months';

function recordDoc(propertyId: string, year: number, month: number) {
  return doc(db, 'properties', propertyId, 'monthlyRecords', monthKey(year, month));
}

export async function getOrCreateMonthlyRecord(
  propertyId: string,
  year: number,
  month: number,
): Promise<MonthlyRecord> {
  const ref = recordDoc(propertyId, year, month);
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

export async function setPropertyRentPaid(
  propertyId: string,
  year: number,
  month: number,
  rentPaid: boolean,
  monthlyRent: number,
) {
  await updateRentPayment(propertyId, year, month, rentPaid, monthlyRent, false);
}

export async function setAllPropertyPaymentsPaid(
  propertyId: string,
  year: number,
  month: number,
  paid: boolean,
  monthlyRent: number,
) {
  await updateRentPayment(propertyId, year, month, paid, monthlyRent, true);
}

async function updateRentPayment(
  propertyId: string,
  year: number,
  month: number,
  rentPaid: boolean,
  monthlyRent: number,
  updateUtilities: boolean,
) {
  const ref = recordDoc(propertyId, year, month);
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    const data = snapshot.data();
    const currentIncome = data?.income ?? 0;
    const currentRentIncome = data?.rentIncomeAmount ?? 0;
    const nextRentIncome = rentPaid ? monthlyRent : 0;
    const nextIncome = Math.max(
      0,
      Math.round((currentIncome - currentRentIncome + nextRentIncome) * 100) / 100,
    );

    const updated: Record<string, unknown> = {
      propertyId,
      year,
      month,
      rentPaid,
      rentIncomeAmount: nextRentIncome,
      income: nextIncome,
    };
    if (updateUtilities) {
      updated.utilities = {
        electric: rentPaid,
        water: rentPaid,
        gas: rentPaid,
        internet: rentPaid,
        trash: rentPaid,
      };
    }
    transaction.set(ref, updated, { merge: true });
  });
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

export async function setPropertyIncome(
  propertyId: string,
  year: number,
  month: number,
  income: number,
) {
  const record = await getOrCreateMonthlyRecord(propertyId, year, month);
  await saveMonthlyRecord(propertyId, year, month, { ...record, income });
}

export async function updatePropertyExpense(
  propertyId: string,
  year: number,
  month: number,
  expenseId: string,
  patch: Partial<MonthlyExpense>,
) {
  const record = await getOrCreateMonthlyRecord(propertyId, year, month);
  const expenses = record.expenses.map((e) => {
    if (e.id !== expenseId) return e;
    // Firestore rejects `undefined` values; dropping the key clears the field.
    const merged: Record<string, unknown> = { ...e, ...patch };
    Object.keys(merged).forEach((k) => {
      if (merged[k] === undefined) delete merged[k];
    });
    return merged as unknown as MonthlyExpense;
  });
  await saveMonthlyRecord(propertyId, year, month, { ...record, expenses });
}

export async function deletePropertyExpense(
  propertyId: string,
  year: number,
  month: number,
  expenseId: string,
) {
  const record = await getOrCreateMonthlyRecord(propertyId, year, month);
  const expenses = record.expenses.filter((e) => e.id !== expenseId);
  await saveMonthlyRecord(propertyId, year, month, { ...record, expenses });
}

export async function movePropertyExpense(
  fromPropertyId: string,
  toPropertyId: string,
  fromYear: number,
  fromMonth: number,
  toYear: number,
  toMonth: number,
  expenseId: string,
  patch: Partial<MonthlyExpense> = {},
) {
  const fromRecord = await getOrCreateMonthlyRecord(fromPropertyId, fromYear, fromMonth);
  const expense = fromRecord.expenses.find((e) => e.id === expenseId);
  if (!expense) return;
  const updatedExpense = { ...expense, ...patch };
  Object.keys(updatedExpense).forEach((key) => {
    if (updatedExpense[key as keyof MonthlyExpense] === undefined) {
      delete (updatedExpense as unknown as Record<string, unknown>)[key];
    }
  });

  if (fromPropertyId === toPropertyId && fromYear === toYear && fromMonth === toMonth) {
    await saveMonthlyRecord(fromPropertyId, fromYear, fromMonth, {
      ...fromRecord,
      expenses: fromRecord.expenses.map((e) => e.id === expenseId ? updatedExpense : e),
    });
    return;
  }

  await saveMonthlyRecord(fromPropertyId, fromYear, fromMonth, {
    ...fromRecord,
    expenses: fromRecord.expenses.filter((e) => e.id !== expenseId),
  });

  const toRecord = await getOrCreateMonthlyRecord(toPropertyId, toYear, toMonth);
  await saveMonthlyRecord(toPropertyId, toYear, toMonth, {
    ...toRecord,
    expenses: [...toRecord.expenses, updatedExpense],
  });
}
