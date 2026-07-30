import { memo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import type { ChartSlice } from '../utils/financeStats';
import type { MonthlyTrendPoint } from '../utils/financeTrend';
import { formatCurrency } from '../utils/months';
import TrendChart from './TrendChart';

interface FinanceCurtainProps {
  open: boolean;
  onToggle: () => void;
  trendData: MonthlyTrendPoint[];
  trendTitle: string;
  incomeByProperty: ChartSlice[];
  expenseByProperty: ChartSlice[];
  incomeByCategory: ChartSlice[];
  expenseByCategory: ChartSlice[];
  overviewSlices: ChartSlice[];
}

function DonutChart({ data, title }: { data: ChartSlice[]; title: string }) {
  if (data.length === 0) {
    return (
      <div className="flex h-48 flex-col items-center justify-center rounded-xl bg-app-surface-muted p-4">
        <p className="text-sm font-medium text-app-text">{title}</p>
        <p className="mt-2 text-xs text-app-text-muted">No data</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-app-surface-muted p-3">
      <p className="mb-2 text-center text-sm font-medium text-app-text">{title}</p>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart margin={{ bottom: 8 }}>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="42%"
            innerRadius={42}
            outerRadius={70}
            paddingAngle={2}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(v) => formatCurrency(Number(v))} />
          <Legend iconSize={10} wrapperStyle={{ fontSize: 12, lineHeight: '20px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

function FinanceCurtain({
  open,
  onToggle,
  trendData,
  trendTitle,
  incomeByProperty,
  expenseByProperty,
  incomeByCategory,
  expenseByCategory,
  overviewSlices,
}: FinanceCurtainProps) {
  const [groupBy, setGroupBy] = useState<'property' | 'category'>('property');
  const incomeSlices = groupBy === 'property' ? incomeByProperty : incomeByCategory;
  const expenseSlices = groupBy === 'property' ? expenseByProperty : expenseByCategory;

  return (
    <div className="border-t border-app-border/50 pt-3">
      <button
        type="button"
        className="flex w-full cursor-pointer items-center justify-between text-sm font-medium text-app-text-muted hover:text-app-text"
        onClick={onToggle}
      >
        <span>Charts</span>
        <span>{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="mt-4 space-y-4">
          <TrendChart data={trendData} title={trendTitle} />

          <div className="flex justify-center">
            <div className="flex rounded-xl border border-app-border p-1">
              <button
                type="button"
                className={`btn btn-small rounded-lg ${groupBy === 'property' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setGroupBy('property')}
              >
                By property
              </button>
              <button
                type="button"
                className={`btn btn-small rounded-lg ${groupBy === 'category' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setGroupBy('category')}
              >
                By category
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <DonutChart data={incomeSlices} title={groupBy === 'property' ? 'Income by property' : 'Income by category'} />
            <DonutChart data={expenseSlices} title={groupBy === 'property' ? 'Expenses by property' : 'Expenses by category'} />
            <DonutChart data={overviewSlices} title="Income vs expenses" />
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(FinanceCurtain);
export { LedgerInlineForm } from './LedgerInlineForm';
