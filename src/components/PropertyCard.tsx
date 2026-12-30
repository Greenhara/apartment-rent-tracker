import { Link } from 'react-router-dom';
import type { Property, MonthlyRecord } from '../types';
import { formatCurrency } from '../utils/months';
import { getPaymentStatus, getSourceStatus, STATUS_STYLES } from '../utils/paymentStatus';
import { getPropertyImages } from '../utils/propertyImages';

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
  const images = isSource ? [] : getPropertyImages(property.name);

  return (
    <Link
      to={`/property/${property.id}`}
      className={`block rounded-2xl border-2 bg-app-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${styles.border} ${styles.bg}`}
    >
      <div className="mb-3 overflow-hidden rounded-xl bg-app-surface-muted">
        {images.length ? (
          <img src={images[0]} alt={`${property.name} cover`} className="mx-auto aspect-[4/3] w-1/2 rounded-xl object-cover" />
        ) : (
          <div className="mx-auto flex aspect-[4/3] w-1/2 items-center justify-center text-center text-sm text-app-text-muted">
            Photos coming soon
          </div>
        )}
      </div>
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
