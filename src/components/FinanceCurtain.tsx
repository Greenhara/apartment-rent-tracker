import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import type { ChartSlice } from '../utils/financeStats';
import { formatCurrency } from '../utils/months';

interface FinanceCurtainProps {
  open: boolean;
  onToggle: () => void;
  incomeSlices: ChartSlice[];
  expenseSlices: ChartSlice[];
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
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={45}
            outerRadius={75}
            paddingAngle={2}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(v) => formatCurrency(Number(v))} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function FinanceCurtain({
  open,
  onToggle,
  incomeSlices,
  expenseSlices,
  overviewSlices,
}: FinanceCurtainProps) {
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
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <DonutChart data={incomeSlices} title="Income by property" />
          <DonutChart data={expenseSlices} title="Expenses by property" />
          <DonutChart data={overviewSlices} title="Income vs expenses" />
        </div>
      )}
    </div>
  );
}

export { LedgerInlineForm } from './LedgerInlineForm';
