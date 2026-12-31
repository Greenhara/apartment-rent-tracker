import { useState } from 'react';
import type { Property, PropertyKind } from '../types';

interface PropertyFormProps {
  initial?: Partial<Property>;
  kind?: PropertyKind;
  onSubmit: (data: Omit<Property, 'id'>) => void;
  onCancel: () => void;
  submitLabel: string;
}

export default function PropertyForm({
  initial,
  kind = 'property',
  onSubmit,
  onCancel,
  submitLabel,
}: PropertyFormProps) {
  const effectiveKind = initial?.kind ?? kind;
  const isSource = effectiveKind === 'source';
  const [name, setName] = useState(initial?.name ?? '');
  const [building, setBuilding] = useState(initial?.building ?? '');
  const [monthlyRent, setMonthlyRent] = useState(String(initial?.monthlyRent ?? ''));
  const [tenantName, setTenantName] = useState(initial?.tenantName ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      kind: effectiveKind,
      isRented: isSource ? false : (initial?.isRented ?? false),
      name,
      building: isSource ? '' : building,
      monthlyRent: parseFloat(monthlyRent) || 0,
      tenantName: isSource ? '' : tenantName,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    });
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <label className="block text-sm font-medium text-app-text">
        {isSource ? 'Source name' : 'Apartment name'}
        <input
          className="input-field mt-1.5"
          placeholder={isSource ? 'e.g. Bank deposit, Dividends' : undefined}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </label>
      {!isSource && (
        <label className="block text-sm font-medium text-app-text">
          Building
          <input
            className="input-field mt-1.5"
            value={building}
            onChange={(e) => setBuilding(e.target.value)}
            required
          />
        </label>
      )}
      <label className="block text-sm font-medium text-app-text">
        {isSource ? 'Expected monthly income (USD)' : 'Monthly rent (USD)'}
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
      {!isSource && (
        <label className="block text-sm font-medium text-app-text">
          Tenant name
          <input
            className="input-field mt-1.5"
            value={tenantName}
            onChange={(e) => setTenantName(e.target.value)}
          />
        </label>
      )}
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
