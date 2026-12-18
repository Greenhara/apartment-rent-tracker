import { useEffect, useState } from 'react';
import type { Category, MonthlyRecord, MonthlyExpense, PropertyKind, UtilityType } from '../types';
import { UTILITY_LABELS } from '../types';
import { generateMonths, formatCurrency, isFutureMonth } from '../utils/months';
import {
  getPaymentStatus,
  getSourceStatus,
  STATUS_STYLES,
  allUtilitiesPaid,
} from '../utils/paymentStatus';
import { saveMonthlyRecord, setPropertyRentPaid, setAllPropertyPaymentsPaid } from '../services/monthlyRecords';
import CategorySelect from './CategorySelect';

interface MonthlyTrackerProps {
  propertyId: string;
  kind: PropertyKind;
  monthlyRent: number;
  createdAt: string;
  records: MonthlyRecord[];
  categories: Category[];
}

const UTILITIES: UtilityType[] = ['electric', 'water', 'gas', 'internet', 'trash'];

export default function MonthlyTracker({
  propertyId,
  kind,
  monthlyRent,
  createdAt,
  records,
  categories,
}: MonthlyTrackerProps) {
  const [showUpcoming, setShowUpcoming] = useState(false);
  const allMonths = generateMonths(createdAt);
  const pastAndCurrent = allMonths.filter((m) => !isFutureMonth(m.year, m.month));
  const upcoming = allMonths.filter((m) => isFutureMonth(m.year, m.month)).reverse();
  const recordMap = new Map(records.map((r) => [`${r.year}-${String(r.month).padStart(2, '0')}`, r]));

  const getRecord = (year: number, month: number): MonthlyRecord => {
    const key = `${year}-${String(month).padStart(2, '0')}`;
    return (
      recordMap.get(key) ?? {
        id: key,
        propertyId,
        year,
        month,
        rentPaid: false,
        rentIncomeAmount: 0,
        income: 0,
        utilities: { electric: false, water: false, gas: false, internet: false, trash: false },
        expenses: [],
      }
    );
  };

  const update = async (year: number, month: number, patch: Partial<MonthlyRecord>) => {
    const current = getRecord(year, month);
    await saveMonthlyRecord(propertyId, year, month, { ...current, ...patch });
  };

  const isSource = kind === 'source';

  return (
    <section className="card mb-6">
      <h2 className="section-title">{isSource ? 'Monthly income' : 'Monthly payments'}</h2>
      <p className="mt-1 mb-5 text-sm text-app-text-muted">
        {isSource
          ? 'Orange = not received yet · Green = received · Gray = upcoming'
          : 'Orange = due · Blue = in progress · Green = all paid · Gray = upcoming. Marking rent paid adds the default rent to income.'}
      </p>
      <div className="flex flex-col gap-3">
        {pastAndCurrent.map(({ year, month, label }) => (
          <MonthRow
            key={`${year}-${month}`}
            label={label}
            year={year}
            month={month}
            isSource={isSource}
            monthlyRent={monthlyRent}
            record={getRecord(year, month)}
            onUpdate={(patch) => update(year, month, patch)}
            onToggleRentPaid={() => setPropertyRentPaid(propertyId, year, month, !getRecord(year, month).rentPaid, monthlyRent)}
            onToggleAllPaid={(paid) => setAllPropertyPaymentsPaid(propertyId, year, month, paid, monthlyRent)}
            categories={categories}
          />
        ))}
      </div>

      {upcoming.length > 0 && (
        <div className="mt-6 border-t border-app-border pt-4">
          <button
            type="button"
            className="w-full cursor-pointer text-left text-sm font-medium text-app-text-muted hover:text-app-text"
            onClick={() => setShowUpcoming(!showUpcoming)}
          >
            {showUpcoming ? '▲' : '▼'} Upcoming ({upcoming.length})
          </button>
          {showUpcoming && (
            <div className="mt-3 flex flex-col gap-3">
              {upcoming.map(({ year, month, label }) => (
                <MonthRow
                  key={`${year}-${month}`}
                  label={label}
                  year={year}
                  month={month}
                  isSource={isSource}
                  monthlyRent={monthlyRent}
                  record={getRecord(year, month)}
                  onUpdate={(patch) => update(year, month, patch)}
                  onToggleRentPaid={() => setPropertyRentPaid(propertyId, year, month, !getRecord(year, month).rentPaid, monthlyRent)}
                  onToggleAllPaid={(paid) => setAllPropertyPaymentsPaid(propertyId, year, month, paid, monthlyRent)}
                  categories={categories}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function MonthRow({
  label,
  year,
  month,
  isSource,
  monthlyRent,
  record,
  onUpdate,
  onToggleRentPaid,
  onToggleAllPaid,
  categories,
}: {
  label: string;
  year: number;
  month: number;
  isSource: boolean;
  monthlyRent: number;
  record: MonthlyRecord;
  onUpdate: (patch: Partial<MonthlyRecord>) => void;
  onToggleRentPaid: () => void;
  onToggleAllPaid: (paid: boolean) => void;
  categories: Category[];
}) {
  const [expanded, setExpanded] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [expTopic, setExpTopic] = useState('');
  const [expBody, setExpBody] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState('');
  const [incomeDraft, setIncomeDraft] = useState(record.income ? String(record.income) : '');

  useEffect(() => {
    setIncomeDraft(record.income ? String(record.income) : '');
  }, [record.income]);

  const status = isSource ? getSourceStatus(record, year, month) : getPaymentStatus(record, year, month);
  const styles = STATUS_STYLES[status];
  const totalExpenses = record.expenses.reduce((sum, e) => sum + e.amount, 0);
  const utilitiesAllPaid = allUtilitiesPaid(record);

  const commitIncome = () => {
    const value = parseFloat(incomeDraft) || 0;
    if (value !== record.income) {
      onUpdate({ income: value });
    }
  };

  const addExpense = () => {
    if (!expTopic.trim() && !expBody.trim()) return;
    const expense: MonthlyExpense = {
      id: crypto.randomUUID(),
      topic: expTopic.trim() || 'Expense',
      body: expBody.trim(),
      amount: parseFloat(expAmount) || 0,
      ...(expCategory ? { category: expCategory } : {}),
    };
    onUpdate({ expenses: [...record.expenses, expense] });
    setExpTopic('');
    setExpBody('');
    setExpAmount('');
    setExpCategory('');
    setShowExpenseForm(false);
  };

  const removeExpense = (id: string) => {
    onUpdate({ expenses: record.expenses.filter((e) => e.id !== id) });
  };

  const toggleRentPaid = (e: React.MouseEvent) => {
    e.stopPropagation();
    void onToggleRentPaid();
  };

  return (
    <div className={`overflow-hidden rounded-xl border-2 ${styles.border} ${styles.bg}`}>
      <div
        role="button"
        tabIndex={0}
        className="flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-white/40 sm:items-center sm:px-5"
        onClick={() => setExpanded(!expanded)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setExpanded(!expanded);
          }
        }}
      >
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-app-text">{label}</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${styles.badge}`}>
              {isSource && status === 'complete' ? 'Received' : styles.label}
            </span>
          </div>
          {!isSource && (
            <button
              type="button"
              onClick={toggleRentPaid}
              title={`Mark rent paid and ${record.rentPaid ? 'remove' : 'add'} ${formatCurrency(monthlyRent)} ${record.rentPaid ? 'from' : 'to'} income`}
              className={`rent-toggle ${record.rentPaid ? 'rent-toggle-paid' : 'rent-toggle-unpaid'}`}
            >
              {record.rentPaid ? '✓ Rent paid' : 'Mark rent paid'}
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="text-sm font-semibold text-app-text sm:text-base">
            {formatCurrency(record.income)}
          </span>
          <span className="text-xs text-app-text-muted">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {expanded && (
        <div className="space-y-5 border-t border-app-border/60 bg-app-surface/60 px-4 py-4 sm:px-5 sm:py-5">
          <label className="block text-sm font-medium text-app-text">
            Income (USD)
            <input
              type="number"
              min="0"
              step="0.01"
              className="input-number mt-1.5"
              value={incomeDraft}
              onChange={(e) => setIncomeDraft(e.target.value)}
              onBlur={commitIncome}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitIncome();
                  (e.target as HTMLInputElement).blur();
                }
              }}
            />
            <span className="mt-1 block text-xs text-app-text-muted">Press Enter to save</span>
          </label>

          {!isSource && (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-app-text">Rent and utilities</p>
                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={utilitiesAllPaid && record.rentPaid}
                    onChange={(e) => void onToggleAllPaid(e.target.checked)}
                  />
                  <span>All paid</span>
                </label>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {UTILITIES.map((util) => (
                  <label key={util} className="check-row">
                    <input
                      type="checkbox"
                      checked={record.utilities[util]}
                      onChange={(e) =>
                        onUpdate({ utilities: { ...record.utilities, [util]: e.target.checked } })
                      }
                    />
                    <span>{UTILITY_LABELS[util]}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-app-border/60 pt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-medium text-app-text">
                Expenses — {formatCurrency(totalExpenses)}
              </h4>
              <button
                type="button"
                className="btn btn-small btn-secondary"
                onClick={() => setShowExpenseForm(!showExpenseForm)}
              >
                {showExpenseForm ? 'Cancel' : '+ Add expense'}
              </button>
            </div>

            {showExpenseForm && (
              <div className="mb-4 space-y-3 rounded-xl bg-app-surface-muted p-4">
                <input
                  className="input-field"
                  placeholder="Topic (optional)"
                  value={expTopic}
                  onChange={(e) => setExpTopic(e.target.value)}
                />
                <textarea
                  className="input-field resize-y"
                  placeholder="Notes"
                  value={expBody}
                  onChange={(e) => setExpBody(e.target.value)}
                  rows={2}
                />
                <input
                  type="number"
                  className="input-number"
                  placeholder="Amount (USD)"
                  min="0"
                  step="0.01"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addExpense();
                    }
                  }}
                />
                <CategorySelect
                  categories={categories}
                  type="expense"
                  value={expCategory}
                  onChange={setExpCategory}
                />
                <button type="button" className="btn btn-small btn-primary" onClick={addExpense}>
                  Save expense
                </button>
              </div>
            )}

            {record.expenses.map((exp) => (
              <div
                key={exp.id}
                className="flex items-start justify-between gap-3 border-b border-app-border/40 py-3 last:border-0"
              >
                <div className="min-w-0">
                  <strong className="text-sm text-app-text">{exp.topic}</strong>
                  {exp.body && <p className="mt-0.5 text-sm text-app-text-muted">{exp.body}</p>}
                  <span className="mt-1 block text-sm font-medium text-app-text">
                    {formatCurrency(exp.amount)}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-small btn-danger shrink-0"
                  onClick={() => removeExpense(exp.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
