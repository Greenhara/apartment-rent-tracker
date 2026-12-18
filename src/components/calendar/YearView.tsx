import MonthView from './MonthView';
import { monthLabel } from '../../utils/months';
import type { DayContent } from './types';

interface YearViewProps {
  year: number;
  itemsByDate: Record<string, DayContent>;
  propertyColorMap: Record<string, string>;
  selectedDate: string;
  todayDate: string;
  onSelectDate: (date: string) => void;
  onDoubleClickDate: (date: string) => void;
  onDrillDown: () => void;
}

export default function YearView({
  year,
  itemsByDate,
  propertyColorMap,
  selectedDate,
  todayDate,
  onSelectDate,
  onDoubleClickDate,
  onDrillDown,
}: YearViewProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
        <div key={month} className="rounded-xl border border-app-border bg-app-surface p-2">
          <p className="mb-1 text-center text-xs font-medium text-app-text">
            {monthLabel(year, month).split(' ')[0]}
          </p>
          <MonthView
            year={year}
            month={month}
            itemsByDate={itemsByDate}
            propertyColorMap={propertyColorMap}
            selectedDate={selectedDate}
            todayDate={todayDate}
            onDoubleClickDate={onDoubleClickDate}
            onSelectDate={(date) => {
              onSelectDate(date);
              onDrillDown();
            }}
            compact
          />
        </div>
      ))}
    </div>
  );
}
