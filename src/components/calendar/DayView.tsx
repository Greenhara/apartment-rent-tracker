import type { CalendarEvent } from '../../types';
import HourGutter from './HourGutter';
import DayColumn, { AllDayCell } from './DayColumn';
import { EMPTY_DAY, type DayContent } from './types';
import { toDateKey } from '../../utils/months';

interface DayViewProps {
  date: Date;
  itemsByDate: Record<string, DayContent>;
  propertyColorMap: Record<string, string>;
  onSelectEvent: (event: CalendarEvent) => void;
  onSelectTimeSlot: (date: string, startTime: string, endTime: string) => void;
}

export default function DayView({ date, itemsByDate, propertyColorMap, onSelectEvent, onSelectTimeSlot }: DayViewProps) {
  const key = toDateKey(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const content = itemsByDate[key] ?? EMPTY_DAY;

  return (
    <div className="max-h-[70vh] overflow-y-auto">
      <div className="flex items-start gap-1 border-b border-app-border/60 pb-2">
        <div className="w-12 shrink-0 text-[10px] font-medium text-app-text-muted">All day</div>
        <AllDayCell content={content} propertyColorMap={propertyColorMap} onSelectEvent={onSelectEvent} />
      </div>
      <div className="mt-2 flex">
        <HourGutter />
        <DayColumn date={date} content={content} propertyColorMap={propertyColorMap} onSelectEvent={onSelectEvent} onSelectTimeSlot={onSelectTimeSlot} />
      </div>
    </div>
  );
}
