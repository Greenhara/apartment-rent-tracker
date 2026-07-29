import { useState } from 'react';
import type { Category, LedgerType, Property } from '../types';
import { addLedgerEntry } from '../services/ledger';
import { monthShortLabel } from '../utils/months';
import AssignSelect, { decodeAssignment } from './AssignSelect';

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
  const [assign, setAssign] = useState('');
  const [entryYear, setEntryYear] = useState(selectedYear);
  const [entryMonth, setEntryMonth] = useState(selectedMonth);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const monthsForYear = getMonthsForYear(entryYear);

  const save = async () => {
    const value = parseFloat(amount);
    if (!value || value <= 0 || saving) return;
    setSaving(true);
    setError('');
    try {
      const { propertyId, categoryId } = decodeAssignment(assign);
      await addLedgerEntry({
        type,
        amount: value,
        description: description.trim(),
        year: entryYear,
        month: entryMonth,
        propertyId,
        ...(categoryId ? { category: categoryId } : {}),
      });
      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
      setError('Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await save();
  };

  const handleFieldKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      save();
    }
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
        onKeyDown={handleFieldKeyDown}
        required
        autoFocus
      />
      <input
        className="input-field"
        placeholder="What is this for?"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        onKeyDown={handleFieldKeyDown}
      />
      <div className="flex flex-wrap gap-2">
        <select
          className="input-field w-auto py-2 text-sm"
          value={entryMonth}
          onChange={(e) => setEntryMonth(Number(e.target.value))}
        >
          {monthsForYear.map((m) => (
            <option key={m} value={m}>
              {monthShortLabel(m)}
            </option>
          ))}
        </select>
        <select
          className="input-field w-auto py-2 text-sm"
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
        <AssignSelect
          properties={properties}
          categories={categories}
          type={type}
          value={assign}
          onChange={setAssign}
          className="flex-1"
        />
      </div>
      {error && <p className="text-sm text-app-danger">{error}</p>}
      <div className="flex gap-2">
        <button type="button" className="btn btn-small btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-small btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
}
