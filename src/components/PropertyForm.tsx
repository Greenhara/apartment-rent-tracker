import { useState } from 'react';
import type { Property } from '../types';

interface PropertyFormProps {
  initial?: Partial<Property>;
  onSubmit: (data: Omit<Property, 'id'>) => void;
  onCancel: () => void;
  submitLabel: string;
}

export default function PropertyForm({ initial, onSubmit, onCancel, submitLabel }: PropertyFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [building, setBuilding] = useState(initial?.building ?? '');
  const [monthlyRent, setMonthlyRent] = useState(String(initial?.monthlyRent ?? ''));
  const [tenantName, setTenantName] = useState(initial?.tenantName ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      building,
      monthlyRent: parseFloat(monthlyRent) || 0,
      tenantName,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    });
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>
        Apartment Name
        <input value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label>
        Building
        <input value={building} onChange={(e) => setBuilding(e.target.value)} required />
      </label>
      <label>
        Monthly Rent (USD)
        <input
          type="number"
          min="0"
          step="0.01"
          value={monthlyRent}
          onChange={(e) => setMonthlyRent(e.target.value)}
          required
        />
      </label>
      <label>
        Tenant Name
        <input value={tenantName} onChange={(e) => setTenantName(e.target.value)} />
      </label>
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
