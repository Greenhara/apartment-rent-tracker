import { useEffect, useState, useMemo } from 'react';
import { subscribeProperties } from '../services/properties';
import { subscribeMonthlyRecords } from '../services/monthlyRecords';
import type { Property, MonthlyRecord } from '../types';
import PropertyCard from '../components/PropertyCard';
import PropertyForm from '../components/PropertyForm';
import { addProperty } from '../services/properties';
import { formatCurrency } from '../utils/months';

export default function Dashboard() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [allRecords, setAllRecords] = useState<Record<string, MonthlyRecord[]>>({});
  const [showForm, setShowForm] = useState(false);
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear());

  useEffect(() => {
    return subscribeProperties(setProperties);
  }, []);

  useEffect(() => {
    const unsubs: (() => void)[] = [];
    properties.forEach((p) => {
      const unsub = subscribeMonthlyRecords(p.id, (records) => {
        setAllRecords((prev) => ({ ...prev, [p.id]: records }));
      });
      unsubs.push(unsub);
    });
    return () => unsubs.forEach((u) => u());
  }, [properties]);

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const stats = useMemo(() => {
    let monthlyIncome = 0;
    let monthlyExpenses = 0;
    let yearlyIncome = 0;
    let yearlyExpenses = 0;

    properties.forEach((p) => {
      const records = allRecords[p.id] ?? [];
      records.forEach((r) => {
        const expenseTotal = r.expenses.reduce((s, e) => s + e.amount, 0);
        if (r.year === currentYear && r.month === currentMonth) {
          monthlyIncome += r.income;
          monthlyExpenses += expenseTotal;
        }
        if (r.year === yearFilter) {
          yearlyIncome += r.income;
          yearlyExpenses += expenseTotal;
        }
      });
    });

    return { monthlyIncome, monthlyExpenses, yearlyIncome, yearlyExpenses };
  }, [properties, allRecords, currentYear, currentMonth, yearFilter]);

  const getCurrentMonthRecord = (propertyId: string) => {
    const records = allRecords[propertyId] ?? [];
    return records.find((r) => r.year === currentYear && r.month === currentMonth);
  };

  const handleAdd = async (data: Omit<Property, 'id'>) => {
    await addProperty(data);
    setShowForm(false);
  };

  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <button type="button" className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Property'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h2>New Property</h2>
          <PropertyForm
            onSubmit={handleAdd}
            onCancel={() => setShowForm(false)}
            submitLabel="Add Property"
          />
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">This Month Income</span>
          <span className="stat-value">{formatCurrency(stats.monthlyIncome)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">This Month Expenses</span>
          <span className="stat-value">{formatCurrency(stats.monthlyExpenses)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">This Month Net</span>
          <span className="stat-value">
            {formatCurrency(stats.monthlyIncome - stats.monthlyExpenses)}
          </span>
        </div>
        <div className="stat-card stat-card-wide">
          <div className="year-filter">
            <span className="stat-label">Yearly Income ({yearFilter})</span>
            <select value={yearFilter} onChange={(e) => setYearFilter(Number(e.target.value))}>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <span className="stat-value">{formatCurrency(stats.yearlyIncome)}</span>
          <span className="stat-sub">
            Expenses: {formatCurrency(stats.yearlyExpenses)} · Net:{' '}
            {formatCurrency(stats.yearlyIncome - stats.yearlyExpenses)}
          </span>
        </div>
      </div>

      <h2 className="section-title">Properties ({properties.length})</h2>
      {properties.length === 0 ? (
        <p className="empty-text">No properties yet. Add your first apartment above.</p>
      ) : (
        <div className="property-grid">
          {properties.map((p) => (
            <PropertyCard
              key={p.id}
              property={p}
              currentMonthRecord={getCurrentMonthRecord(p.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
