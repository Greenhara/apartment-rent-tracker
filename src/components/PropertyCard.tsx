import { Link } from 'react-router-dom';
import type { Property, MonthlyRecord } from '../types';
import { formatCurrency } from '../utils/months';
import { getPaymentStatus, getSourceStatus, STATUS_STYLES } from '../utils/paymentStatus';

interface PropertyCardProps {
  property: Property;
  currentMonthRecord?: MonthlyRecord;
  periodLabel?: string;
  incomeAmount?: number;
  viewYear: number;
  viewMonth: number;
}

const EMPTY_RECORD: MonthlyRecord = {
  id: '',
  propertyId: '',
  year: 0,
  month: 0,
  rentPaid: false,
  income: 0,
  utilities: { electric: false, water: false, gas: false, internet: false, trash: false },
  expenses: [],
};

export default function PropertyCard({
  property,
  currentMonthRecord,
  periodLabel,
  incomeAmount,
  viewYear,
  viewMonth,
}: PropertyCardProps) {
  const record = currentMonthRecord ?? { ...EMPTY_RECORD, year: viewYear, month: viewMonth };
  const isSource = property.kind === 'source';
  const status = isSource
    ? getSourceStatus(record, viewYear, viewMonth)
    : getPaymentStatus(record, viewYear, viewMonth);
  const styles = STATUS_STYLES[status];
  const displayIncome = incomeAmount ?? record.income;

  return (
    <Link
      to={`/property/${property.id}`}
      className={`block rounded-2xl border-2 bg-app-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${styles.border} ${styles.bg}`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="font-semibold text-app-text">{property.name}</h3>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${styles.badge}`}>
          {isSource && status === 'complete' ? 'Received' : styles.label}
        </span>
      </div>
      {isSource ? (
        <p className="text-sm text-app-text-muted">
          Expected monthly: {formatCurrency(property.monthlyRent)}
        </p>
      ) : (
        <>
          <p className="text-sm text-app-text-muted">{property.building}</p>
          <p className="mt-2 text-sm text-app-text-muted">Tenant: {property.tenantName || '—'}</p>
          <p className="mt-1 text-sm text-app-text-muted">Rent: {formatCurrency(property.monthlyRent)}</p>
        </>
      )}
      {periodLabel !== undefined && (
        <p className="mt-2 text-sm font-medium text-app-text">
          {periodLabel}: {formatCurrency(displayIncome)}
        </p>
      )}
    </Link>
  );
}
