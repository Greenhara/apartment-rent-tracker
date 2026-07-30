import type { MonthlyRecord, UtilityType } from '../types';
import { isCurrentMonth, isFutureMonth } from './months';

const UTILITIES: UtilityType[] = ['electric', 'water', 'gas', 'internet', 'trash'];

export type PaymentStatus = 'pending' | 'partial' | 'complete' | 'upcoming';

function coreStatus(record: MonthlyRecord): PaymentStatus {
  const rentPaid = record.rentPaid;
  const utilitiesPaid = UTILITIES.filter((u) => record.utilities[u]).length;
  const allUtilitiesPaid = utilitiesPaid === UTILITIES.length;

  if (rentPaid && allUtilitiesPaid) return 'complete';
  if (rentPaid || utilitiesPaid > 0) return 'partial';
  return 'pending';
}

export function getPaymentStatus(
  record: MonthlyRecord,
  year: number,
  month: number,
  now = new Date(),
): PaymentStatus {
  const status = coreStatus(record);
  const hasPrepay = record.rentPaid || record.income > 0 || UTILITIES.some((u) => record.utilities[u]);

  if (isFutureMonth(year, month, now)) {
    if (status === 'complete') return 'complete';
    if (hasPrepay || status === 'partial') return 'partial';
    return 'upcoming';
  }

  if (isCurrentMonth(year, month, now)) {
    return status;
  }

  return status;
}

// Income sources (deposits, dividends…) have no rent/utilities — status is
// simply whether the month's income has been recorded yet.
export function getSourceStatus(
  record: MonthlyRecord,
  year: number,
  month: number,
  now = new Date(),
): PaymentStatus {
  if (record.income > 0) return 'complete';
  if (isFutureMonth(year, month, now)) return 'upcoming';
  return 'pending';
}

export const STATUS_STYLES: Record<
  PaymentStatus,
  { border: string; bg: string; badge: string; label: string }
> = {
  pending: {
    border: 'border-orange-400/70',
    bg: 'bg-orange-50/80',
    badge: 'bg-orange-100 text-orange-700',
    label: 'Pending',
  },
  partial: {
    border: 'border-blue-400/70',
    bg: 'bg-blue-50/80',
    badge: 'bg-blue-100 text-blue-700',
    label: 'In progress',
  },
  complete: {
    border: 'border-emerald-400/70',
    bg: 'bg-emerald-50/80',
    badge: 'bg-emerald-100 text-emerald-700',
    label: 'All paid',
  },
  upcoming: {
    border: 'border-gray-300/80',
    bg: 'bg-gray-100/90',
    badge: 'bg-gray-200 text-gray-600',
    label: 'Upcoming',
  },
};

export function allUtilitiesPaid(record: MonthlyRecord): boolean {
  return UTILITIES.every((u) => record.utilities[u]);
}

export function setAllUtilities(paid: boolean): MonthlyRecord['utilities'] {
  return {
    electric: paid,
    water: paid,
    gas: paid,
    internet: paid,
    trash: paid,
  };
}
