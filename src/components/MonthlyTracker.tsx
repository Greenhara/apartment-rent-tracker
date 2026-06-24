import { useState } from 'react';
import type { MonthlyRecord, MonthlyExpense, UtilityType } from '../types';
import { UTILITY_LABELS } from '../types';
import { generateMonths, formatCurrency } from '../utils/months';
import { saveMonthlyRecord } from '../services/monthlyRecords';

interface MonthlyTrackerProps {
  propertyId: string;
  createdAt: string;
  records: MonthlyRecord[];
}

const UTILITIES: UtilityType[] = ['electric', 'water', 'gas', 'internet', 'trash'];

export default function MonthlyTracker({ propertyId, createdAt, records }: MonthlyTrackerProps) {
  const months = generateMonths(createdAt);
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

  return (
    <div className="monthly-tracker">
      <h2>Monthly Payments</h2>
      <p className="section-hint">Track rent, income, utilities (paid by tenant), and expenses.</p>
      <div className="monthly-list">
        {months.map(({ year, month, label }) => (
          <MonthRow
            key={`${year}-${month}`}
            label={label}
            record={getRecord(year, month)}
            onUpdate={(patch) => update(year, month, patch)}
          />
        ))}
      </div>
    </div>
  );
}

function MonthRow({
  label,
  record,
  onUpdate,
}: {
  label: string;
  record: MonthlyRecord;
  onUpdate: (patch: Partial<MonthlyRecord>) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [expTopic, setExpTopic] = useState('');
  const [expBody, setExpBody] = useState('');
  const [expAmount, setExpAmount] = useState('');

  const totalExpenses = record.expenses.reduce((sum, e) => sum + e.amount, 0);

  const addExpense = () => {
    if (!expTopic.trim()) return;
    const expense: MonthlyExpense = {
      id: crypto.randomUUID(),
      topic: expTopic.trim(),
      body: expBody.trim(),
      amount: parseFloat(expAmount) || 0,
    };
    onUpdate({ expenses: [...record.expenses, expense] });
    setExpTopic('');
    setExpBody('');
    setExpAmount('');
    setShowExpenseForm(false);
  };

  const removeExpense = (id: string) => {
    onUpdate({ expenses: record.expenses.filter((e) => e.id !== id) });
  };

  return (
    <div className={`month-row ${expanded ? 'expanded' : ''}`}>
      <div className="month-row-header" onClick={() => setExpanded(!expanded)}>
        <span className="month-label">{label}</span>
        <div className="month-summary">
          <label className="checkbox-inline" onClick={(e) => e.stopPropagation()}>
            <input
              type="checkbox"
              checked={record.rentPaid}
              onChange={(e) => onUpdate({ rentPaid: e.target.checked })}
            />
            Rent paid
          </label>
          <span className="month-income">{formatCurrency(record.income)}</span>
          <span className="expand-icon">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {expanded && (
        <div className="month-row-body">
          <label>
            Income (USD)
            <input
              type="number"
              min="0"
              step="0.01"
              value={record.income || ''}
              onChange={(e) => onUpdate({ income: parseFloat(e.target.value) || 0 })}
            />
          </label>

          <div className="utilities-grid">
            <p className="utilities-title">Utilities paid by tenant:</p>
            {UTILITIES.map((util) => (
              <label key={util} className="checkbox-inline">
                <input
                  type="checkbox"
                  checked={record.utilities[util]}
                  onChange={(e) =>
                    onUpdate({ utilities: { ...record.utilities, [util]: e.target.checked } })
                  }
                />
                {UTILITY_LABELS[util]}
              </label>
            ))}
          </div>

          <div className="expenses-section">
            <div className="expenses-header">
              <h4>Expenses — {formatCurrency(totalExpenses)}</h4>
              <button
                type="button"
                className="btn btn-small"
                onClick={() => setShowExpenseForm(!showExpenseForm)}
              >
                {showExpenseForm ? 'Cancel' : '+ Add Expense'}
              </button>
            </div>

            {showExpenseForm && (
              <div className="expense-form">
                <input
                  placeholder="Topic"
                  value={expTopic}
                  onChange={(e) => setExpTopic(e.target.value)}
                />
                <textarea
                  placeholder="Notes"
                  value={expBody}
                  onChange={(e) => setExpBody(e.target.value)}
                  rows={2}
                />
                <input
                  type="number"
                  placeholder="Amount (USD)"
                  min="0"
                  step="0.01"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                />
                <button type="button" className="btn btn-primary btn-small" onClick={addExpense}>
                  Save Expense
                </button>
              </div>
            )}

            {record.expenses.map((exp) => (
              <div key={exp.id} className="expense-item">
                <div>
                  <strong>{exp.topic}</strong>
                  {exp.body && <p>{exp.body}</p>}
                  <span>{formatCurrency(exp.amount)}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-danger btn-small"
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
