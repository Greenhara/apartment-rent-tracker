import type { LedgerEntry, MonthlyRecord, PeriodMode, Property } from '../types';
import { monthShortLabel } from './months';

export type LineItemSource = 'ledger' | 'property-income' | 'property-expense';

export interface FinanceLineItem {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  title: string;
  subtitle?: string;
  propertyId: string | null;
  propertyName: string;
  year: number;
  month: number;
  source: LineItemSource;
  category?: string;
  ledgerEntry?: LedgerEntry;
  recordPropertyId?: string;
  expenseId?: string;
}

function inPeriod(
  year: number,
  month: number,
  selectedYear: number,
  selectedMonth: number,
  periodMode: PeriodMode,
): boolean {
  if (year !== selectedYear) return false;
  if (periodMode === 'year') return true;
  return month === selectedMonth;
}

function dateLabel(year: number, month: number, periodMode: PeriodMode): string {
  if (periodMode === 'year') return monthShortLabel(month);
  return `${monthShortLabel(month)} ${year}`;
}

export function buildIncomeLineItems(
  properties: Property[],
  allRecords: Record<string, MonthlyRecord[]>,
  ledgerEntries: LedgerEntry[],
  selectedYear: number,
  selectedMonth: number,
  periodMode: PeriodMode,
): FinanceLineItem[] {
  const items: FinanceLineItem[] = [];

  properties.forEach((p) => {
    (allRecords[p.id] ?? []).forEach((r) => {
      if (!inPeriod(r.year, r.month, selectedYear, selectedMonth, periodMode)) return;
      if (r.income <= 0) return;
      items.push({
        id: `income-${p.id}-${r.year}-${r.month}`,
        type: 'income',
        amount: r.income,
        title: 'Property income',
        subtitle: p.name,
        propertyId: p.id,
        propertyName: p.name,
        year: r.year,
        month: r.month,
        source: 'property-income',
        recordPropertyId: p.id,
      });
    });
  });

  ledgerEntries.forEach((e) => {
    if (e.type !== 'income' || e.propertyId) return;
    if (!inPeriod(e.year, e.month, selectedYear, selectedMonth, periodMode)) return;
    items.push({
      id: `ledger-${e.id}`,
      type: 'income',
      amount: e.amount,
      title: e.description || 'General income',
      subtitle: 'General',
      propertyId: null,
      propertyName: 'General',
      year: e.year,
      month: e.month,
      source: 'ledger',
      category: e.category,
      ledgerEntry: e,
    });
  });

  return items.sort((a, b) => b.amount - a.amount);
}

export function buildExpenseLineItems(
  properties: Property[],
  allRecords: Record<string, MonthlyRecord[]>,
  ledgerEntries: LedgerEntry[],
  selectedYear: number,
  selectedMonth: number,
  periodMode: PeriodMode,
): FinanceLineItem[] {
  const items: FinanceLineItem[] = [];

  properties.forEach((p) => {
    (allRecords[p.id] ?? []).forEach((r) => {
      if (!inPeriod(r.year, r.month, selectedYear, selectedMonth, periodMode)) return;
      r.expenses.forEach((exp) => {
        items.push({
          id: `expense-${p.id}-${exp.id}`,
          type: 'expense',
          amount: exp.amount,
          title: exp.topic || 'Expense',
          subtitle: exp.body || p.name,
          propertyId: p.id,
          propertyName: p.name,
          year: r.year,
          month: r.month,
          source: 'property-expense',
          category: exp.category,
          recordPropertyId: p.id,
          expenseId: exp.id,
          ledgerEntry: ledgerEntries.find((le) => le.id === exp.id),
        });
      });
    });
  });

  ledgerEntries.forEach((e) => {
    if (e.type !== 'expense' || e.propertyId) return;
    if (!inPeriod(e.year, e.month, selectedYear, selectedMonth, periodMode)) return;
    items.push({
      id: `ledger-${e.id}`,
      type: 'expense',
      amount: e.amount,
      title: e.description || 'General expense',
      subtitle: 'General',
      propertyId: null,
      propertyName: 'General',
      year: e.year,
      month: e.month,
      source: 'ledger',
      category: e.category,
      ledgerEntry: e,
    });
  });

  return items.sort((a, b) => b.amount - a.amount);
}

export function buildNetLineItems(
  incomeItems: FinanceLineItem[],
  expenseItems: FinanceLineItem[],
): FinanceLineItem[] {
  return [
    ...incomeItems.map((i) => ({ ...i, id: `net-${i.id}` })),
    ...expenseItems.map((e) => ({ ...e, id: `net-${e.id}` })),
  ];
}

export { dateLabel };
