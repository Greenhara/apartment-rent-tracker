import { useState } from 'react';
import type { Category, LedgerType, Property } from '../types';
import { addLedgerEntry } from '../services/ledger';
import { monthShortLabel } from '../utils/months';
import CategorySelect from './CategorySelect';

interface LedgerInlineFormProps {
  type: LedgerType;
  properties: Property[];
  categories: Category[];
  selectedYear: number;
  selectedMonth: number;
  availableYears: number[];
  getMonthsForYear: (year: number) => number[];
  onClose: () => void;
  onSaved: () => void;
}

export function LedgerInlineForm({
  type,
  properties,
  categories,
  selectedYear,
  selectedMonth,
  availableYears,
  getMonthsForYear,
  onClose,
  onSaved,
}: LedgerInlineFormProps) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [entryYear, setEntryYear] = useState(selectedYear);
  const [entryMonth, setEntryMonth] = useState(selectedMonth);
  const monthsForYear = getMonthsForYear(entryYear);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseFloat(amount);
    if (!value || value <= 0) return;
    await addLedgerEntry({
      type,
      amount: value,
      description: description.trim(),
      year: entryYear,
      month: entryMonth,
      propertyId: propertyId || null,
      category: categoryId || undefined,
    });
    onSaved();
    onClose();
  };

  return (
    <form
      className="mt-3 space-y-2 rounded-xl border border-app-border bg-app-surface p-3"
      onSubmit={handleSubmit}
    >
      <input
        type="number"
        className="input-number"
        placeholder="Amount (USD)"
        min="0"
        step="0.01"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        required
        autoFocus
      />
      <input
        className="input-field"
        placeholder="What is this for?"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <div className="flex flex-wrap gap-2">
        <label className="block text-xs font-medium text-app-text-muted">
          Month
          <select
            className="input-field mt-1 w-auto py-2 text-sm"
            value={entryMonth}
            onChange={(e) => setEntryMonth(Number(e.target.value))}
          >
            {monthsForYear.map((m) => (
              <option key={m} value={m}>
                {monthShortLabel(m)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-medium text-app-text-muted">
          Year
          <select
            className="input-field mt-1 w-auto py-2 text-sm"
            value={entryYear}
            onChange={(e) => {
              const y = Number(e.target.value);
              setEntryYear(y);
              const months = getMonthsForYear(y);
              if (!months.includes(entryMonth)) {
                setEntryMonth(months[months.length - 1] ?? 1);
              }
            }}
          >
            {availableYears.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
        <label className="block min-w-[140px] flex-1 text-xs font-medium text-app-text-muted">
          Property
          <select
            className="input-field mt-1 w-full py-2 text-sm"
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
          >
            <option value="">General</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block min-w-[140px] flex-1 text-xs font-medium text-app-text-muted">
          Category
          <CategorySelect
            categories={categories}
            type={type}
            value={categoryId}
            onChange={setCategoryId}
            className="mt-1 w-full"
          />
        </label>
      </div>
      <div className="flex gap-2">
        <button type="button" className="btn btn-small btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-small btn-primary">
          Save
        </button>
      </div>
    </form>
  );
}
