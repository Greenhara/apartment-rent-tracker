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
    <form className="space-y-4" onSubmit={handleSubmit}>
      <label className="block text-sm font-medium text-app-text">
        Apartment name
        <input className="input-field mt-1.5" value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label className="block text-sm font-medium text-app-text">
        Building
        <input
          className="input-field mt-1.5"
          value={building}
          onChange={(e) => setBuilding(e.target.value)}
          required
        />
      </label>
      <label className="block text-sm font-medium text-app-text">
        Monthly rent (USD)
        <input
          type="number"
          min="0"
          step="0.01"
          className="input-number mt-1.5"
          value={monthlyRent}
          onChange={(e) => setMonthlyRent(e.target.value)}
          required
        />
      </label>
      <label className="block text-sm font-medium text-app-text">
        Tenant name
        <input
          className="input-field mt-1.5"
          value={tenantName}
          onChange={(e) => setTenantName(e.target.value)}
        />
      </label>
      <div className="flex justify-end gap-2 pt-2">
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
