import type { MonthInfo } from '../types';

export function monthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function generateMonths(fromDate: string, toDate = new Date()): MonthInfo[] {
  const start = new Date(fromDate);
  const end = new Date(toDate.getFullYear(), toDate.getMonth(), 1);
  const months: MonthInfo[] = [];

  let current = new Date(start.getFullYear(), start.getMonth(), 1);

  while (current <= end) {
    const year = current.getFullYear();
    const month = current.getMonth() + 1;
    months.push({
      year,
      month,
      key: monthKey(year, month),
      label: current.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    });
    current = new Date(year, current.getMonth() + 1, 1);
  }

  return months.reverse();
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

export function defaultUtilities() {
  return {
    electric: false,
    water: false,
    gas: false,
    internet: false,
    trash: false,
  };
}
