import type { MonthInfo, Property } from '../types';

export const MONTHS_AHEAD = 12;

export function monthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function isPastDate(date: string, now = new Date()): boolean {
  return date < toDateKey(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function monthLabel(year: number, month: number): string {
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function monthShortLabel(month: number): string {
  return new Date(2000, month - 1, 1).toLocaleDateString('en-US', { month: 'long' });
}

export function trackingStartFromDate(dateStr: string): Date {
  const d = new Date(dateStr);
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function trackingEndDate(fromDate = new Date(), monthsAhead = MONTHS_AHEAD): Date {
  return new Date(fromDate.getFullYear(), fromDate.getMonth() + monthsAhead, 1);
}

export function isFutureMonth(year: number, month: number, fromDate = new Date()): boolean {
  const y = fromDate.getFullYear();
  const m = fromDate.getMonth() + 1;
  return year > y || (year === y && month > m);
}

export function isCurrentMonth(year: number, month: number, fromDate = new Date()): boolean {
  return year === fromDate.getFullYear() && month === fromDate.getMonth() + 1;
}

export function generateMonths(
  fromDate: string,
  from = new Date(),
  monthsAhead = MONTHS_AHEAD,
): MonthInfo[] {
  const start = trackingStartFromDate(fromDate);
  const end = trackingEndDate(from, monthsAhead);
  const months: MonthInfo[] = [];

  let current = new Date(start.getFullYear(), start.getMonth(), 1);

  while (current <= end) {
    const year = current.getFullYear();
    const month = current.getMonth() + 1;
    months.push({
      year,
      month,
      key: monthKey(year, month),
      label: monthLabel(year, month),
    });
    current = new Date(year, current.getMonth() + 1, 1);
  }

  return months.reverse();
}

export function getEarliestPropertyDate(properties: Property[]): Date | null {
  if (properties.length === 0) return null;
  const timestamps = properties.map((p) => trackingStartFromDate(p.createdAt).getTime());
  return new Date(Math.min(...timestamps));
}

export function getAvailableYears(
  earliest: Date,
  fromDate = new Date(),
  monthsAhead = MONTHS_AHEAD,
): number[] {
  const end = trackingEndDate(fromDate, monthsAhead);
  const endYear = end.getFullYear();
  const startYear = earliest.getFullYear();
  const years: number[] = [];
  for (let y = endYear; y >= startYear; y--) {
    years.push(y);
  }
  return years;
}

export function getAvailableMonths(
  earliest: Date,
  year: number,
  fromDate = new Date(),
  monthsAhead = MONTHS_AHEAD,
): number[] {
  const end = trackingEndDate(fromDate, monthsAhead);
  const endYear = end.getFullYear();
  const startYear = earliest.getFullYear();

  if (year > endYear || year < startYear) return [];

  // Once a year is selectable at all, show every month in it (Jan-Dec) —
  // the "+monthsAhead" horizon (and the earliest property's year) only
  // limits which *years* appear, not how much of a selected year is
  // browsable. Months before a property existed simply show $0.
  const months: number[] = [];
  for (let m = 1; m <= 12; m++) {
    months.push(m);
  }
  return months;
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
