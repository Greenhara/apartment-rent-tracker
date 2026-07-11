import type { LedgerEntry, MonthlyRecord, Property } from '../types';
import { monthShortLabel } from './months';

export interface MonthlyTrendPoint {
  month: number;
  monthLabel: string;
  income: number;
  expenses: number;
  net: number;
}

function sumRecordExpenses(record: MonthlyRecord): number {
  return record.expenses.reduce((s, e) => s + e.amount, 0);
}

export function buildMonthlyTrend(
  properties: Property[],
  allRecords: Record<string, MonthlyRecord[]>,
  ledgerEntries: LedgerEntry[],
  year: number,
  propertyId?: string,
): MonthlyTrendPoint[] {
  const relevantProperties = propertyId ? properties.filter((p) => p.id === propertyId) : properties;

  const points: MonthlyTrendPoint[] = [];

  for (let month = 1; month <= 12; month++) {
    let income = 0;
    let expenses = 0;

    relevantProperties.forEach((p) => {
      (allRecords[p.id] ?? []).forEach((r) => {
        if (r.year !== year || r.month !== month) return;
        income += r.income;
        expenses += sumRecordExpenses(r);
      });
    });

    if (!propertyId) {
      ledgerEntries.forEach((e) => {
        if (e.propertyId || e.year !== year || e.month !== month) return;
        if (e.type === 'income') income += e.amount;
        else expenses += e.amount;
      });
    }

    points.push({ month, monthLabel: monthShortLabel(month), income, expenses, net: income - expenses });
  }

  return points;
}
