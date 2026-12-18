import { useState } from 'react';
import type { FinanceLineItem } from '../utils/financeLineItems';
import type { Category, Property } from '../types';
import { assignLedgerEntry, deleteLedgerEntry, updateLedgerEntry } from '../services/ledger';
import {
  setPropertyIncome,
  setPropertyRentPaid,
  updatePropertyExpense,
  deletePropertyExpense,
  movePropertyExpense,
} from '../services/monthlyRecords';
import { formatCurrency, monthShortLabel } from '../utils/months';
import AssignSelect, { decodeAssignment, encodeAssignment } from './AssignSelect';
import CategorySelect from './CategorySelect';

interface FinanceLineItemListProps {
  items: FinanceLineItem[];
  properties: Property[];
  categories: Category[];
  availableYears: number[];
  getMonthsForYear: (year: number) => number[];
  emptyMessage: string;
  compact?: boolean;
}

export default function FinanceLineItemList({
  items,
  properties,
  categories,
  availableYears,
  getMonthsForYear,
  emptyMessage,
  compact,
}: FinanceLineItemListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  if (items.length === 0) {
    return <p className="mt-2 text-xs text-app-text-muted italic">{emptyMessage}</p>;
  }

  return (
    <ul className={`mt-3 space-y-1.5 border-t border-app-border/40 ${compact ? 'pt-2' : 'pt-3'}`}>
      {items.map((item) => (
        <FinanceLineItemRow
          key={item.id}
          item={item}
          properties={properties}
          categories={categories}
          availableYears={availableYears}
          getMonthsForYear={getMonthsForYear}
          editing={editingId === item.id}
          onEdit={() => setEditingId(item.id)}
          onCancelEdit={() => setEditingId(null)}
          onSaved={() => setEditingId(null)}
        />
      ))}
    </ul>
  );
}

function FinanceLineItemRow({
  item,
  properties,
  categories,
  availableYears,
  getMonthsForYear,
  editing,
  onEdit,
  onCancelEdit,
  onSaved,
}: {
  item: FinanceLineItem;
  properties: Property[];
  categories: Category[];
  availableYears: number[];
  getMonthsForYear: (year: number) => number[];
  editing: boolean;
  onEdit: () => void;
  onCancelEdit: () => void;
  onSaved: () => void;
}) {
  const [amount, setAmount] = useState(String(item.amount));
  const [title, setTitle] = useState(item.title);
  const [entryYear, setEntryYear] = useState(item.year);
  const [entryMonth, setEntryMonth] = useState(item.month);
  const [assign, setAssign] = useState(encodeAssignment(item.propertyId, item.category ?? null));
  const [expenseCategory, setExpenseCategory] = useState(item.category ?? '');
  const isIncome = item.type === 'income';

  const handleDelete = async () => {
    if (item.source === 'ledger' && item.ledgerEntry) {
      await deleteLedgerEntry(item.ledgerEntry);
    } else if (item.source === 'property-income' && item.recordPropertyId) {
      await setPropertyIncome(item.recordPropertyId, item.year, item.month, item.linkedIncomeTotal ?? 0);
    } else if (item.source === 'property-rent' && item.recordPropertyId) {
      await setPropertyRentPaid(item.recordPropertyId, item.year, item.month, false, 0);
    } else if (item.source === 'property-expense' && item.recordPropertyId && item.expenseId) {
      await deletePropertyExpense(item.recordPropertyId, item.year, item.month, item.expenseId);
      if (item.ledgerEntry) {
        await deleteLedgerEntry(item.ledgerEntry);
      }
    }
  };

  const handleMove = async (toPropertyId: string) => {
    if (!toPropertyId) return;
    if (item.source === 'ledger' && item.ledgerEntry) {
      await assignLedgerEntry(item.ledgerEntry, toPropertyId);
    } else if (item.source === 'property-expense' && item.recordPropertyId && item.expenseId) {
      await movePropertyExpense(
        item.recordPropertyId,
        toPropertyId,
        item.year,
        item.month,
        item.year,
        item.month,
        item.expenseId,
      );
    }
  };

  if (editing) {
    const monthsForYear = getMonthsForYear(entryYear);
    return (
      <li className="rounded-lg border border-app-border bg-app-surface p-2">
        <form
          className="space-y-2"
          onSubmit={async (e) => {
            e.preventDefault();
            const value = parseFloat(amount);
            if (!value || value <= 0) return;

            if (item.source === 'ledger' && item.ledgerEntry) {
              const { propertyId, categoryId } = decodeAssignment(assign);
              await updateLedgerEntry(item.ledgerEntry, {
                amount: value,
                description: title.trim(),
                year: entryYear,
                month: entryMonth,
                propertyId,
                category: categoryId ?? undefined,
              });
            } else if (item.source === 'property-income' && item.recordPropertyId) {
              await setPropertyIncome(item.recordPropertyId, item.year, item.month, value + (item.linkedIncomeTotal ?? 0));
            } else if (item.source === 'property-rent' && item.recordPropertyId) {
              await setPropertyRentPaid(item.recordPropertyId, item.year, item.month, true, value);
            } else if (item.source === 'property-expense' && item.recordPropertyId && item.expenseId) {
              const expenseUpdates = {
                description: title.trim() || 'Expense',
                amount: value,
                year: entryYear,
                month: entryMonth,
                category: expenseCategory || undefined,
              };
              if (item.ledgerEntry) {
                await updateLedgerEntry(item.ledgerEntry, expenseUpdates);
              } else if (entryYear !== item.year || entryMonth !== item.month) {
                await movePropertyExpense(
                  item.recordPropertyId,
                  item.recordPropertyId,
                  item.year,
                  item.month,
                  entryYear,
                  entryMonth,
                  item.expenseId,
                  { topic: expenseUpdates.description, amount: value, category: expenseCategory || undefined },
                );
              } else {
                await updatePropertyExpense(item.recordPropertyId, item.year, item.month, item.expenseId, {
                  topic: expenseUpdates.description,
                  amount: value,
                  category: expenseCategory || undefined,
                });
              }
            }
            onSaved();
          }}
        >
          <input className="input-number py-1.5 text-sm" value={amount} onChange={(e) => setAmount(e.target.value)} />
          {item.source !== 'property-income' && item.source !== 'property-rent' && <input className="input-field py-1.5 text-sm" value={title} onChange={(e) => setTitle(e.target.value)} />}
          <div className="flex flex-wrap gap-1">
            {item.source !== 'property-income' && item.source !== 'property-rent' && <select className="input-field w-auto py-1 text-xs" value={entryMonth} onChange={(e) => setEntryMonth(Number(e.target.value))}>
              {monthsForYear.map((m) => (
                <option key={m} value={m}>{monthShortLabel(m)}</option>
              ))}
            </select>}
            {item.source !== 'property-income' && item.source !== 'property-rent' && <select className="input-field w-auto py-1 text-xs" value={entryYear} onChange={(e) => setEntryYear(Number(e.target.value))}>
              {availableYears.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>}
            {item.source === 'ledger' && (
              <AssignSelect
                properties={properties}
                categories={categories}
                type={item.type}
                value={assign}
                onChange={setAssign}
                className="min-w-0 flex-1 py-1 text-xs"
              />
            )}
            {item.source === 'property-expense' && (
              <CategorySelect
                categories={categories}
                type="expense"
                value={expenseCategory}
                onChange={setExpenseCategory}
                className="min-w-0 flex-1 py-1 text-xs"
              />
            )}
          </div>
          <div className="flex gap-1">
            <button type="button" className="btn btn-small btn-secondary" onClick={onCancelEdit}>Cancel</button>
            <button type="submit" className="btn btn-small btn-primary">Save</button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="group rounded-lg px-1 py-1.5 hover:bg-app-surface/80">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className={`text-sm font-semibold ${isIncome ? 'text-emerald-700' : 'text-red-700'}`}>
              {isIncome ? '+' : '−'}{formatCurrency(item.amount)}
            </span>
            <span className="text-sm text-app-text">{item.title}</span>
          </div>
          <p className="text-xs text-app-text-muted">
            {monthShortLabel(item.month)} {item.year} · {item.propertyName}
            {item.subtitle && item.subtitle !== item.propertyName ? ` · ${item.subtitle}` : ''}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-1">
          {(item.source === 'ledger' || item.source === 'property-expense') && (
            <select
              className="input-field w-auto max-w-[110px] py-0.5 text-xs"
              defaultValue=""
              title="Move to property"
              onChange={(e) => {
                if (e.target.value) {
                  handleMove(e.target.value);
                  e.target.value = '';
                }
              }}
            >
              <option value="">Move…</option>
              {properties
                .filter((p) => p.id !== item.propertyId)
                .map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
            </select>
          )}
          <button type="button" className="btn btn-small btn-secondary px-2 py-0.5 text-xs" onClick={onEdit}>
            Edit
          </button>
          <button type="button" className="btn btn-small btn-danger px-2 py-0.5 text-xs" onClick={handleDelete}>
            Del
          </button>
        </div>
      </div>
    </li>
  );
}
