import { toDateKey } from '../utils/months';

export interface CalendarDayItem {
  id: string;
  kind: 'event' | 'task';
  overdue?: boolean;
}

interface CalendarGridProps {
  year: number;
  month: number;
  itemsByDate: Record<string, CalendarDayItem[]>;
  selectedDate: string;
  todayDate: string;
  onSelectDate: (date: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarGrid({
  year,
  month,
  itemsByDate,
  selectedDate,
  todayDate,
  onSelectDate,
}: CalendarGridProps) {
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-app-text-muted">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) return <div key={`blank-${i}`} />;

          const key = toDateKey(year, month, day);
          const items = itemsByDate[key] ?? [];
          const isToday = key === todayDate;
          const isSelected = key === selectedDate;
          const hasOverdue = items.some((it) => it.overdue);

          return (
            <button
              type="button"
              key={key}
              onClick={() => onSelectDate(key)}
              className={`flex min-h-[56px] flex-col items-start gap-1.5 rounded-lg border p-1.5 text-left transition sm:min-h-[80px] sm:p-2 ${
                isSelected
                  ? 'border-app-accent bg-app-accent/10'
                  : hasOverdue
                    ? 'border-app-danger/40 bg-red-50/50'
                    : 'border-app-border bg-app-surface-muted hover:bg-app-highlight'
              }`}
            >
              <span
                className={`text-xs font-medium sm:text-sm ${
                  isToday
                    ? 'flex size-5 items-center justify-center rounded-full bg-app-accent text-white sm:size-6'
                    : 'text-app-text'
                }`}
              >
                {day}
              </span>
              {items.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {items.slice(0, 4).map((it) => (
                    <span
                      key={it.id}
                      className={`size-1.5 rounded-full ${
                        it.kind === 'event'
                          ? 'bg-app-accent'
                          : it.overdue
                            ? 'bg-app-danger'
                            : 'bg-app-primary-dark'
                      }`}
                    />
                  ))}
                  {items.length > 4 && (
                    <span className="text-[10px] leading-none text-app-text-muted">
                      +{items.length - 4}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
