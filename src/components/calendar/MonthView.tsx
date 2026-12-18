import { toDateKey } from '../../utils/months';
import { daysInMonth } from '../../utils/calendarLayout';
import { colorForEvent, EMPTY_DAY, TASK_COLOR, type DayContent } from './types';

interface MonthViewProps {
  year: number;
  month: number;
  itemsByDate: Record<string, DayContent>;
  propertyColorMap: Record<string, string>;
  selectedDate: string;
  todayDate: string;
  onSelectDate: (date: string) => void;
  onDoubleClickDate: (date: string) => void;
  compact?: boolean;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_MIN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function MonthView({
  year,
  month,
  itemsByDate,
  propertyColorMap,
  selectedDate,
  todayDate,
  onSelectDate,
  onDoubleClickDate,
  compact = false,
}: MonthViewProps) {
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const totalDays = daysInMonth(year, month);

  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const maxChips = compact ? 0 : 3;

  return (
    <div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-app-text-muted sm:text-xs">
        {(compact ? WEEKDAYS_MIN : WEEKDAYS).map((d, i) => (
          <div key={i} className="py-0.5">
            {d}
          </div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) return <div key={`b-${i}`} />;

          const key = toDateKey(year, month, day);
          const content = itemsByDate[key] ?? EMPTY_DAY;
          const chips = [
            ...content.events.map((e) => ({
              id: e.id,
              label: `${e.completed ? '✓ ' : ''}${e.title}`,
              color: colorForEvent(propertyColorMap, e.propertyId),
              completed: e.completed,
            })),
            ...content.tasks.map((t) => ({
              id: t.task.id,
              label: t.task.body || t.task.topic,
              color: TASK_COLOR,
              completed: false,
            })),
          ];
          const isToday = key === todayDate;
          const isSelected = key === selectedDate;

          return (
            <button
              type="button"
              key={key}
              onClick={() => onSelectDate(key)}
              onDoubleClick={() => onDoubleClickDate(key)}
              className={`flex flex-col items-start gap-0.5 rounded-lg border p-1 text-left transition sm:p-1.5 ${
                compact ? 'min-h-[24px] sm:min-h-[30px]' : 'min-h-[56px] sm:min-h-[88px]'
              } ${
                isSelected
                  ? 'border-app-accent bg-app-accent/10'
                  : 'border-app-border bg-app-surface-muted hover:bg-app-highlight'
              }`}
            >
              <span
                className={`text-[10px] font-medium sm:text-xs ${
                  isToday
                    ? 'flex size-4 items-center justify-center rounded-full bg-app-accent text-white sm:size-5'
                    : 'text-app-text'
                }`}
              >
                {day}
              </span>

              {compact ? (
                chips.length > 0 && <span className="size-1 rounded-full bg-app-accent" />
              ) : (
                <div className="flex w-full flex-col gap-0.5">
                  {chips.slice(0, maxChips).map((chip) => (
                    <span
                      key={chip.id}
                      className={`w-full truncate rounded px-1 py-0.5 text-[10px] text-white ${chip.completed ? 'opacity-50' : ''}`}
                      style={{ backgroundColor: chip.color }}
                    >
                      {chip.label}
                    </span>
                  ))}
                  {chips.length > maxChips && (
                    <span className="text-[10px] text-app-text-muted">+{chips.length - maxChips} more</span>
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
