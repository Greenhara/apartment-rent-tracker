import { Link } from 'react-router-dom';
import type { Property, MonthlyRecord } from '../types';
import { formatCurrency } from '../utils/months';

interface PropertyCardProps {
  property: Property;
  currentMonthRecord?: MonthlyRecord;
}

export default function PropertyCard({ property, currentMonthRecord }: PropertyCardProps) {
  const rentPaid = currentMonthRecord?.rentPaid ?? false;

  return (
    <Link to={`/property/${property.id}`} className="property-card">
      <div className="property-card-header">
        <h3>{property.name}</h3>
        <span className={`badge ${rentPaid ? 'badge-success' : 'badge-warning'}`}>
          {rentPaid ? 'Rent Paid' : 'Rent Pending'}
        </span>
      </div>
      <p className="property-building">{property.building}</p>
      <p className="property-tenant">Tenant: {property.tenantName || '—'}</p>
      <p className="property-rent">Rent: {formatCurrency(property.monthlyRent)}</p>
      {currentMonthRecord && (
        <p className="property-income">
          This month income: {formatCurrency(currentMonthRecord.income)}
        </p>
      )}
    </Link>
  );
}
