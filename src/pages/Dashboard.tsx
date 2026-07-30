import { useEffect, useState, useMemo, useCallback } from 'react';
import { subscribeProperties } from '../services/properties';
import { subscribeMonthlyRecords } from '../services/monthlyRecords';
import { subscribeLedger } from '../services/ledger';
import { subscribeCategories } from '../services/categories';
import type {
  Property,
  PropertyKind,
  MonthlyRecord,
  LedgerEntry,
  Category,
  PeriodMode,
  LedgerType,
} from '../types';
import PropertyCard from '../components/PropertyCard';
import PropertyForm from '../components/PropertyForm';
import FinanceCurtain from '../components/FinanceCurtain';
import { LedgerInlineForm } from '../components/LedgerInlineForm';
import FinanceLineItemList from '../components/FinanceLineItemList';
import { addProperty } from '../services/properties';
import {
  formatCurrency,
  getEarliestPropertyDate,
  getAvailableYears,
  getAvailableMonths,
  monthShortLabel,
} from '../utils/months';
import {
  buildIncomeByProperty,
  buildExpenseByProperty,
  buildIncomeVsExpense,
} from '../utils/financeStats';
import { buildIncomeByCategory, buildExpenseByCategory } from '../utils/financeCategoryStats';
import { buildMonthlyTrend } from '../utils/financeTrend';
import {
  buildIncomeLineItems,
  buildExpenseLineItems,
  buildNetLineItems,
} from '../utils/financeLineItems';

function sumRecordExpenses(record: MonthlyRecord): number {
  return record.expenses.reduce((s, e) => s + e.amount, 0);
}

function ledgerTotals(entries: LedgerEntry[], year: number, month?: number) {
  let income = 0;
  let expenses = 0;
  entries.forEach((e) => {
    if (e.year !== year) return;
    if (month !== undefined && e.month !== month) return;
    if (e.propertyId) return;
    if (e.type === 'income') income += e.amount;
    else expenses += e.amount;
  });
  return { income, expenses };
}

export default function Dashboard() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [allRecords, setAllRecords] = useState<Record<string, MonthlyRecord[]>>({});
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [addingKind, setAddingKind] = useState<PropertyKind | null>(null);
  const [curtainOpen, setCurtainOpen] = useState(true);
  const [addingType, setAddingType] = useState<LedgerType | null>(null);

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const [periodMode, setPeriodMode] = useState<PeriodMode>('month');
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  useEffect(() => {
    return subscribeProperties(setProperties);
  }, []);

  useEffect(() => {
    return subscribeLedger(setLedgerEntries);
  }, []);

  useEffect(() => {
    return subscribeCategories(setCategories);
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

  const earliestDate = useMemo(() => getEarliestPropertyDate(properties), [properties]);

  const availableYears = useMemo(() => {
    if (!earliestDate) return [currentYear];
    return getAvailableYears(earliestDate);
  }, [earliestDate, currentYear]);

  const availableMonths = useMemo(() => {
    if (!earliestDate) return [currentMonth];
    return getAvailableMonths(earliestDate, selectedYear);
  }, [earliestDate, selectedYear, currentMonth]);

  const getMonthsForYear = (year: number) =>
    earliestDate ? getAvailableMonths(earliestDate, year) : [currentMonth];

  useEffect(() => {
    if (!availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[0] ?? currentYear);
    }
  }, [availableYears, selectedYear, currentYear]);

  useEffect(() => {
    if (!availableMonths.includes(selectedMonth)) {
      setSelectedMonth(availableMonths[availableMonths.length - 1] ?? currentMonth);
    }
  }, [availableMonths, selectedMonth, currentMonth]);

  const stats = useMemo(() => {
    let income = 0;
    let expenses = 0;

    properties.forEach((p) => {
      const records = allRecords[p.id] ?? [];
      records.forEach((r) => {
        if (r.year !== selectedYear) return;
        if (periodMode === 'month' && r.month !== selectedMonth) return;
        income += r.income;
        expenses += sumRecordExpenses(r);
      });
    });

    const general =
      periodMode === 'month'
        ? ledgerTotals(ledgerEntries, selectedYear, selectedMonth)
        : ledgerTotals(ledgerEntries, selectedYear);

    income += general.income;
    expenses += general.expenses;

    return { income, expenses, net: income - expenses };
  }, [properties, allRecords, ledgerEntries, selectedYear, selectedMonth, periodMode]);

  const periodLabel =
    periodMode === 'month'
      ? `${monthShortLabel(selectedMonth)} ${selectedYear}`
      : `${selectedYear}`;

  const incomeLineItems = useMemo(
    () =>
      buildIncomeLineItems(
        properties,
        allRecords,
        ledgerEntries,
        selectedYear,
        selectedMonth,
        periodMode,
      ),
    [properties, allRecords, ledgerEntries, selectedYear, selectedMonth, periodMode],
  );

  const expenseLineItems = useMemo(
    () =>
      buildExpenseLineItems(
        properties,
        allRecords,
        ledgerEntries,
        selectedYear,
        selectedMonth,
        periodMode,
      ),
    [properties, allRecords, ledgerEntries, selectedYear, selectedMonth, periodMode],
  );

  const netLineItems = useMemo(
    () => buildNetLineItems(incomeLineItems, expenseLineItems),
    [incomeLineItems, expenseLineItems],
  );

  const incomeByProperty = useMemo(
    () =>
      buildIncomeByProperty(
        properties,
        allRecords,
        ledgerEntries,
        selectedYear,
        selectedMonth,
        periodMode,
      ),
    [properties, allRecords, ledgerEntries, selectedYear, selectedMonth, periodMode],
  );

  const expenseByProperty = useMemo(
    () =>
      buildExpenseByProperty(
        properties,
        allRecords,
        ledgerEntries,
        selectedYear,
        selectedMonth,
        periodMode,
      ),
    [properties, allRecords, ledgerEntries, selectedYear, selectedMonth, periodMode],
  );

  const incomeByCategory = useMemo(
    () =>
      buildIncomeByCategory(ledgerEntries, categories, selectedYear, selectedMonth, periodMode),
    [ledgerEntries, categories, selectedYear, selectedMonth, periodMode],
  );

  const expenseByCategory = useMemo(
    () =>
      buildExpenseByCategory(
        properties,
        allRecords,
        ledgerEntries,
        categories,
        selectedYear,
        selectedMonth,
        periodMode,
      ),
    [properties, allRecords, ledgerEntries, categories, selectedYear, selectedMonth, periodMode],
  );

  const overviewSlices = useMemo(
    () => buildIncomeVsExpense(stats.income, stats.expenses),
    [stats.income, stats.expenses],
  );

  const trendData = useMemo(
    () => buildMonthlyTrend(properties, allRecords, ledgerEntries, selectedYear),
    [properties, allRecords, ledgerEntries, selectedYear],
  );

  const getMonthRecord = (propertyId: string, year: number, month: number) => {
    const records = allRecords[propertyId] ?? [];
    return records.find((r) => r.year === year && r.month === month);
  };

  const getYearTotals = (propertyId: string, year: number) => {
    const records = allRecords[propertyId] ?? [];
    let income = 0;
    records
      .filter((r) => r.year === year)
      .forEach((r) => {
        income += r.income;
      });
    return { income };
  };

  const handleAdd = async (data: Omit<Property, 'id'>) => {
    await addProperty(data);
    setAddingKind(null);
  };

  const isViewingCurrent =
    periodMode === 'month'
      ? selectedYear === currentYear && selectedMonth === currentMonth
      : selectedYear === currentYear;

  const goToCurrent = () => {
    setSelectedYear(currentYear);
    setSelectedMonth(currentMonth);
  };

  const toggleCurtain = useCallback(() => setCurtainOpen((o) => !o), []);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-app-text sm:text-3xl">Dashboard</h1>
          <p className="mt-1 text-sm text-app-text-muted">Overview of your properties</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setAddingKind(addingKind === 'property' ? null : 'property')}
          >
            {addingKind === 'property' ? 'Cancel' : '+ Add property'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setAddingKind(addingKind === 'source' ? null : 'source')}
          >
            {addingKind === 'source' ? 'Cancel' : '+ Add income source'}
          </button>
        </div>
      </div>

      {addingKind && (
        <div className="card mb-6">
          <h2 className="section-title mb-4">
            {addingKind === 'source' ? 'New income source' : 'New property'}
          </h2>
          <PropertyForm
            kind={addingKind}
            onSubmit={handleAdd}
            onCancel={() => setAddingKind(null)}
            submitLabel={addingKind === 'source' ? 'Add income source' : 'Add property'}
          />
        </div>
      )}

      <div className="card mb-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-app-border/50 pb-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex rounded-xl border border-app-border p-1">
              <button
                type="button"
                className={`btn btn-small rounded-lg ${periodMode === 'month' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setPeriodMode('month')}
              >
                By month
              </button>
              <button
                type="button"
                className={`btn btn-small rounded-lg ${periodMode === 'year' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setPeriodMode('year')}
              >
                By year
              </button>
            </div>

            {periodMode === 'month' && (
              <label className="text-sm text-app-text-muted">
                Month
                <select
                  className="input-field mt-1 w-auto min-w-[120px] py-2"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                >
                  {availableMonths.map((m) => (
                    <option key={m} value={m}>
                      {monthShortLabel(m)}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="text-sm text-app-text-muted">
              Year
              <select
                className="input-field mt-1 w-auto min-w-[90px] py-2"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {!isViewingCurrent && (
            <button type="button" className="btn btn-small btn-secondary" onClick={goToCurrent}>
              {periodMode === 'month' ? 'Go to current month' : 'Go to current year'}
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <StatWithAdd
            label={`Income — ${periodLabel}`}
            value={formatCurrency(stats.income)}
            addOpen={addingType === 'income'}
            onAdd={() => setAddingType(addingType === 'income' ? null : 'income')}
          >
            {addingType === 'income' && (
              <LedgerInlineForm
                type="income"
                properties={properties}
                categories={categories}
                selectedYear={selectedYear}
                selectedMonth={selectedMonth}
                availableYears={availableYears}
                getMonthsForYear={getMonthsForYear}
                onClose={() => setAddingType(null)}
                onSaved={() => setAddingType(null)}
              />
            )}
            <FinanceLineItemList
              categories={categories}
              items={incomeLineItems}
              properties={properties}
              availableYears={availableYears}
              getMonthsForYear={getMonthsForYear}
              emptyMessage="No income yet — tap + Add"
            />
          </StatWithAdd>

          <StatWithAdd
            label={`Expenses — ${periodLabel}`}
            value={formatCurrency(stats.expenses)}
            addOpen={addingType === 'expense'}
            onAdd={() => setAddingType(addingType === 'expense' ? null : 'expense')}
          >
            {addingType === 'expense' && (
              <LedgerInlineForm
                type="expense"
                properties={properties}
                categories={categories}
                selectedYear={selectedYear}
                selectedMonth={selectedMonth}
                availableYears={availableYears}
                getMonthsForYear={getMonthsForYear}
                onClose={() => setAddingType(null)}
                onSaved={() => setAddingType(null)}
              />
            )}
            <FinanceLineItemList
              categories={categories}
              items={expenseLineItems}
              properties={properties}
              availableYears={availableYears}
              getMonthsForYear={getMonthsForYear}
              emptyMessage="No expenses yet — tap + Add"
            />
          </StatWithAdd>

          <div className="rounded-xl bg-app-surface-muted px-4 py-3">
            <span className="text-sm text-app-text-muted">Net — {periodLabel}</span>
            <span className="mt-1 block text-xl font-semibold text-app-text">
              {formatCurrency(stats.net)}
            </span>
            <FinanceLineItemList
              categories={categories}
              items={netLineItems}
              properties={properties}
              availableYears={availableYears}
              getMonthsForYear={getMonthsForYear}
              emptyMessage="Income minus expenses"
              compact
            />
          </div>
        </div>

        <FinanceCurtain
          open={curtainOpen}
          onToggle={toggleCurtain}
          trendData={trendData}
          trendTitle={`Income, expenses & net — ${selectedYear}`}
          incomeByProperty={incomeByProperty}
          expenseByProperty={expenseByProperty}
          incomeByCategory={incomeByCategory}
          expenseByCategory={expenseByCategory}
          overviewSlices={overviewSlices}
        />
      </div>

      {(['property', 'source'] as PropertyKind[]).map((kind) => {
        const list = properties.filter((p) => p.kind === kind);
        if (kind === 'source' && list.length === 0) return null;
        return (
          <div key={kind} className="mb-8">
            <h2 className="section-title mb-4">
              {kind === 'property' ? `Properties (${list.length})` : `Income sources (${list.length})`}
            </h2>
            {list.length === 0 ? (
              <p className="text-sm text-app-text-muted italic">
                No properties yet. Add your first apartment above.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((p) => {
                  if (periodMode === 'year') {
                    const totals = getYearTotals(p.id, selectedYear);
                    return (
                      <PropertyCard
                        key={p.id}
                        property={p}
                        periodLabel={`${selectedYear}`}
                        incomeAmount={totals.income}
                        viewYear={currentYear}
                        viewMonth={currentMonth}
                        currentMonthRecord={getMonthRecord(p.id, currentYear, currentMonth)}
                      />
                    );
                  }
                  const record = getMonthRecord(p.id, selectedYear, selectedMonth);
                  return (
                    <PropertyCard
                      key={p.id}
                      property={p}
                      periodLabel={periodLabel}
                      incomeAmount={record?.income ?? 0}
                      viewYear={selectedYear}
                      viewMonth={selectedMonth}
                      currentMonthRecord={record}
                    />
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function StatWithAdd({
  label,
  value,
  addOpen,
  onAdd,
  children,
}: {
  label: string;
  value: string;
  addOpen: boolean;
  onAdd: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[200px] flex-col rounded-xl bg-app-surface-muted px-4 py-3 lg:min-h-[280px]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-app-text-muted">{label}</span>
        <button
          type="button"
          className={`text-sm font-medium ${addOpen ? 'text-app-text' : 'text-app-link'}`}
          onClick={onAdd}
        >
          + Add
        </button>
      </div>
      <span className="mt-1 block text-xl font-semibold text-app-text">{value}</span>
      <div className="flex-1">{children}</div>
    </div>
  );
}
