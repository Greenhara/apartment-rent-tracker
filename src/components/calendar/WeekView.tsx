import type { CalendarEvent } from '../../types';
import HourGutter from './HourGutter';
import DayColumn, { AllDayCell } from './DayColumn';
import { EMPTY_DAY, type DayContent } from './types';
import { getWeekDays, formatWeekdayDay } from '../../utils/calendarLayout';
import { toDateKey } from '../../utils/months';

interface WeekViewProps {
  date: Date;
  itemsByDate: Record<string, DayContent>;
  propertyColorMap: Record<string, string>;
  selectedDate: string;
  todayDate: string;
  onSelectDate: (date: string) => void;
  onDoubleClickDate: (date: string) => void;
  onSelectEvent: (event: CalendarEvent) => void;
  onSelectTimeSlot: (date: string, startTime: string, endTime: string) => void;
}

export default function WeekView({
  date,
  itemsByDate,
  propertyColorMap,
  selectedDate,
  todayDate,
  onSelectDate,
  onDoubleClickDate,
  onSelectEvent,
  onSelectTimeSlot,
}: WeekViewProps) {
  const days = getWeekDays(date);

  return (
    <div className="max-h-[70vh] overflow-y-auto">
      <div className="flex gap-1">
        <div className="w-12 shrink-0" />
        {days.map((d) => {
          const key = toDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate());
          const isToday = key === todayDate;
          const isSelected = key === selectedDate;
          return (
            <button
              type="button"
              key={key}
              onClick={() => onSelectDate(key)}
              onDoubleClick={() => onDoubleClickDate(key)}
              className={`flex-1 rounded-lg py-1 text-center text-xs font-medium transition ${
                isSelected ? 'bg-app-accent/10' : 'hover:bg-app-highlight'
              }`}
            >
              <span
                className={`inline-block rounded-full px-2 py-0.5 ${
                  isToday ? 'bg-app-accent text-white' : 'text-app-text'
                }`}
              >
                {formatWeekdayDay(d)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-1 flex items-start gap-1 border-b border-app-border/60 pb-2">
        <div className="w-12 shrink-0 text-[10px] font-medium text-app-text-muted">All day</div>
        {days.map((d) => {
          const key = toDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate());
          const content = itemsByDate[key] ?? EMPTY_DAY;
          return (
            <AllDayCell
              key={key}
              content={content}
              propertyColorMap={propertyColorMap}
              onSelectEvent={onSelectEvent}
            />
          );
        })}
      </div>

      <div className="mt-2 flex">
        <HourGutter />
        {days.map((d) => {
          const key = toDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate());
          const content = itemsByDate[key] ?? EMPTY_DAY;
          return (
            <DayColumn
              key={key}
              date={d}
              content={content}
              propertyColorMap={propertyColorMap}
              onSelectEvent={onSelectEvent}
              onSelectTimeSlot={onSelectTimeSlot}
            />
          );
        })}
      </div>
    </div>
  );
}
