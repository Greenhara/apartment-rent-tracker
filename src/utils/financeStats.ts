import type { LedgerEntry, MonthlyRecord, PeriodMode, Property } from '../types';

export interface ChartSlice {
  name: string;
  value: number;
  color: string;
}

const COLORS = [
  '#7a8f76',
  '#a3b5a0',
  '#8a9687',
  '#c4a86a',
  '#7a9a72',
  '#6b5e4f',
  '#c47a6a',
  '#5c7cfa',
];

function sumRecordExpenses(record: MonthlyRecord): number {
  return record.expenses.reduce((s, e) => s + e.amount, 0);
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

export function buildIncomeByProperty(
  properties: Property[],
  allRecords: Record<string, MonthlyRecord[]>,
  ledgerEntries: LedgerEntry[],
  selectedYear: number,
  selectedMonth: number,
  periodMode: PeriodMode,
): ChartSlice[] {
  const slices: ChartSlice[] = [];
  let colorIdx = 0;

  properties.forEach((p) => {
    let total = 0;
    (allRecords[p.id] ?? []).forEach((r) => {
      if (inPeriod(r.year, r.month, selectedYear, selectedMonth, periodMode)) {
        total += r.income;
      }
    });
    if (total > 0) {
      slices.push({ name: p.name, value: total, color: COLORS[colorIdx++ % COLORS.length] });
    }
  });

  let general = 0;
  ledgerEntries.forEach((e) => {
    if (e.type !== 'income' || e.propertyId) return;
    if (inPeriod(e.year, e.month, selectedYear, selectedMonth, periodMode)) {
      general += e.amount;
    }
  });
  if (general > 0) {
    slices.push({ name: 'General', value: general, color: COLORS[colorIdx++ % COLORS.length] });
  }

  return slices;
}

export function buildExpenseByProperty(
  properties: Property[],
  allRecords: Record<string, MonthlyRecord[]>,
  ledgerEntries: LedgerEntry[],
  selectedYear: number,
  selectedMonth: number,
  periodMode: PeriodMode,
): ChartSlice[] {
  const slices: ChartSlice[] = [];
  let colorIdx = 0;

  properties.forEach((p) => {
    let total = 0;
    (allRecords[p.id] ?? []).forEach((r) => {
      if (inPeriod(r.year, r.month, selectedYear, selectedMonth, periodMode)) {
        total += sumRecordExpenses(r);
      }
    });
    if (total > 0) {
      slices.push({ name: p.name, value: total, color: COLORS[colorIdx++ % COLORS.length] });
    }
  });

  let general = 0;
  ledgerEntries.forEach((e) => {
    if (e.type !== 'expense' || e.propertyId) return;
    if (inPeriod(e.year, e.month, selectedYear, selectedMonth, periodMode)) {
      general += e.amount;
    }
  });
  if (general > 0) {
    slices.push({ name: 'General', value: general, color: COLORS[colorIdx++ % COLORS.length] });
  }

  return slices;
}

export function buildIncomeVsExpense(totalIncome: number, totalExpenses: number): ChartSlice[] {
  const slices: ChartSlice[] = [];
  if (totalIncome > 0) slices.push({ name: 'Income', value: totalIncome, color: '#7a9a72' });
  if (totalExpenses > 0) slices.push({ name: 'Expenses', value: totalExpenses, color: '#c47a6a' });
  return slices;
}

export function filterLedgerEntries(
  entries: LedgerEntry[],
  selectedYear: number,
  selectedMonth: number,
  periodMode: PeriodMode,
): LedgerEntry[] {
  return entries.filter((e) => {
    if (e.year !== selectedYear) return false;
    if (periodMode === 'month') return e.month === selectedMonth;
    return true;
  });
}
