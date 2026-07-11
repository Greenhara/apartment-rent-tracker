import type { Category, LedgerEntry, MonthlyRecord, PeriodMode, Property } from '../types';
import type { ChartSlice } from './financeStats';

const OVERALL_NAME = 'Overall';
const OVERALL_COLOR = '#9a9a92';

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

function categoryLookup(categories: Category[]) {
  const map = new Map(categories.map((c) => [c.id, c]));
  return (categoryId: string | undefined) => {
    if (!categoryId) return { name: OVERALL_NAME, color: OVERALL_COLOR };
    const category = map.get(categoryId);
    return category ? { name: category.name, color: category.color } : { name: OVERALL_NAME, color: OVERALL_COLOR };
  };
}

function toSlices(totals: Map<string, { name: string; color: string; value: number }>): ChartSlice[] {
  return Array.from(totals.values())
    .filter((t) => t.value > 0)
    .sort((a, b) => b.value - a.value)
    .map((t) => ({ name: t.name, value: t.value, color: t.color }));
}

export function buildExpenseByCategory(
  properties: Property[],
  allRecords: Record<string, MonthlyRecord[]>,
  ledgerEntries: LedgerEntry[],
  categories: Category[],
  selectedYear: number,
  selectedMonth: number,
  periodMode: PeriodMode,
  propertyId?: string,
): ChartSlice[] {
  const lookup = categoryLookup(categories);
  const totals = new Map<string, { name: string; color: string; value: number }>();

  const add = (categoryId: string | undefined, amount: number) => {
    const { name, color } = lookup(categoryId);
    const key = categoryId || '';
    const existing = totals.get(key);
    if (existing) existing.value += amount;
    else totals.set(key, { name, color, value: amount });
  };

  const relevantProperties = propertyId ? properties.filter((p) => p.id === propertyId) : properties;
  relevantProperties.forEach((p) => {
    (allRecords[p.id] ?? []).forEach((r) => {
      if (!inPeriod(r.year, r.month, selectedYear, selectedMonth, periodMode)) return;
      r.expenses.forEach((exp) => add(exp.category, exp.amount));
    });
  });

  if (!propertyId) {
    ledgerEntries.forEach((e) => {
      if (e.type !== 'expense' || e.propertyId) return;
      if (!inPeriod(e.year, e.month, selectedYear, selectedMonth, periodMode)) return;
      add(e.category, e.amount);
    });
  }

  return toSlices(totals);
}

export function buildIncomeByCategory(
  ledgerEntries: LedgerEntry[],
  categories: Category[],
  selectedYear: number,
  selectedMonth: number,
  periodMode: PeriodMode,
  propertyId?: string,
): ChartSlice[] {
  const lookup = categoryLookup(categories);
  const totals = new Map<string, { name: string; color: string; value: number }>();

  ledgerEntries.forEach((e) => {
    if (e.type !== 'income') return;
    if (propertyId ? e.propertyId !== propertyId : false) return;
    if (!inPeriod(e.year, e.month, selectedYear, selectedMonth, periodMode)) return;
    const { name, color } = lookup(e.category);
    const key = e.category || '';
    const existing = totals.get(key);
    if (existing) existing.value += e.amount;
    else totals.set(key, { name, color, value: e.amount });
  });

  return toSlices(totals);
}
