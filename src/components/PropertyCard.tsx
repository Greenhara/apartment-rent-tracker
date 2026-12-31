import { Link } from 'react-router-dom';
import type { Property, MonthlyRecord } from '../types';
import { formatCurrency } from '../utils/months';
import { getPaymentStatus, getSourceStatus, STATUS_STYLES } from '../utils/paymentStatus';
import { getPropertyImages } from '../utils/propertyImages';
import { updateProperty } from '../services/properties';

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
  const isRented = property.isRented !== false;
  const cardBackground = !isSource && !isRented ? 'bg-[#f3eadc]' : styles.bg;

  return (
    <div className={`relative rounded-2xl border-2 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${styles.border} ${cardBackground}`}>
      <Link to={`/property/${property.id}`} className="block rounded-2xl p-4 pb-14 sm:p-5 sm:pb-14">
        <div className="mb-3 overflow-hidden rounded-xl bg-app-surface-muted">
          {images.length ? (
            <img src={images[0]} alt={`${property.name} cover`} className="aspect-[4/3] w-full rounded-xl object-cover" />
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center text-center text-sm text-app-text-muted">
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
      {!isSource && (
        <label className="absolute bottom-4 right-4 flex items-center gap-2 rounded-lg px-1 py-0.5 text-sm font-medium text-app-text" onClick={(event) => event.stopPropagation()}>
          <input
            type="checkbox"
            className="size-4 accent-app-accent"
            checked={isRented}
            onChange={(event) => void updateProperty(property.id, { isRented: event.target.checked })}
            aria-label={`Rented ${property.name}`}
          />
          Rented
        </label>
      )}
    </div>
  );
}
