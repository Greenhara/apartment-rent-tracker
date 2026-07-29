import { memo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { MonthlyTrendPoint } from '../utils/financeTrend';
import { formatCurrency } from '../utils/months';

interface TrendChartProps {
  data: MonthlyTrendPoint[];
  title: string;
}

function TrendChart({ data, title }: TrendChartProps) {
  const hasData = data.some((d) => d.income > 0 || d.expenses > 0);

  return (
    <div className="rounded-xl bg-app-surface-muted p-3">
      <p className="mb-2 text-center text-sm font-medium text-app-text">{title}</p>
      {!hasData ? (
        <div className="flex h-64 flex-col items-center justify-center">
          <p className="text-xs text-app-text-muted">No data yet</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--app-border)" />
            <XAxis dataKey="monthLabel" tickFormatter={(v: string) => v.slice(0, 3)} fontSize={12} />
            <YAxis fontSize={12} width={60} tickFormatter={(v: number) => formatCurrency(v)} />
            <Tooltip formatter={(v) => formatCurrency(Number(v))} />
            <Legend />
            <Line type="monotone" dataKey="income" name="Income" stroke="#7a9a72" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#c47a6a" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="net" name="Net" stroke="#5c7cfa" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default memo(TrendChart);
