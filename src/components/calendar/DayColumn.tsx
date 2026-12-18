import { Link } from 'react-router-dom';
import type { CalendarEvent } from '../../types';
import {
  HOUR_HEIGHT,
  HOURS,
  formatTime12h,
  parseTimeToMinutes,
  layoutDayEvents,
} from '../../utils/calendarLayout';
import { toDateKey } from '../../utils/months';
import { colorForEvent, TASK_COLOR, type DayContent } from './types';

interface DayColumnProps {
  date: Date;
  content: DayContent;
  propertyColorMap: Record<string, string>;
  onSelectEvent: (event: CalendarEvent) => void;
  onSelectTimeSlot: (date: string, startTime: string, endTime: string) => void;
}

export default function DayColumn({ date, content, propertyColorMap, onSelectEvent, onSelectTimeSlot }: DayColumnProps) {
  const dateKey = toDateKey(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const timedEvents = content.events.filter((e) => !e.allDay && e.startTime && e.endTime);
  const laidOut = layoutDayEvents(
    timedEvents.map((e) => ({
      id: e.id,
      startMin: parseTimeToMinutes(e.startTime as string),
      endMin: parseTimeToMinutes(e.endTime as string),
      event: e,
    })),
  );

  return (
    <div
      className="relative flex-1 border-l border-app-border"
      onClick={(e) => {
        const bounds = e.currentTarget.getBoundingClientRect();
        const hour = Math.max(0, Math.min(23, Math.floor((e.clientY - bounds.top) / HOUR_HEIGHT)));
        const startTime = `${String(hour).padStart(2, '0')}:00`;
        const endTime = hour === 23 ? '23:59' : `${String(hour + 1).padStart(2, '0')}:00`;
        onSelectTimeSlot(dateKey, startTime, endTime);
      }}
    >
      {HOURS.map((h) => (
        <div key={h} style={{ height: HOUR_HEIGHT }} className="border-b border-app-border/40" />
      ))}

      {laidOut.map((item) => (
        <button
          type="button"
          key={item.id}
          onClick={(e) => {
            e.stopPropagation();
            onSelectEvent(item.event);
          }}
          className="absolute overflow-hidden rounded px-1.5 py-0.5 text-left text-[11px] text-white shadow-sm"
          style={{
            top: (item.startMin / 60) * HOUR_HEIGHT,
            height: Math.max(18, ((item.endMin - item.startMin) / 60) * HOUR_HEIGHT),
            left: `${item.offsetIndex * 10}%`,
            width: `${100 - item.offsetIndex * 10}%`,
            backgroundColor: colorForEvent(propertyColorMap, item.event.propertyId),
            opacity: item.event.completed ? 0.5 : 1,
          }}
        >
          <span className="block truncate font-medium">{item.event.completed ? '✓ ' : ''}{item.event.title}</span>
          <span className="block truncate opacity-90">{formatTime12h(item.event.startTime as string)}</span>
        </button>
      ))}
    </div>
  );
}

interface AllDayCellProps {
  content: DayContent;
  propertyColorMap: Record<string, string>;
  onSelectEvent: (event: CalendarEvent) => void;
}

export function AllDayCell({ content, propertyColorMap, onSelectEvent }: AllDayCellProps) {
  const eventChips = content.events
    .filter((e) => e.allDay)
    .map((e) => ({
      id: e.id,
      label: `${e.completed ? '✓ ' : ''}${e.title}`,
      color: colorForEvent(propertyColorMap, e.propertyId),
      event: e,
      completed: e.completed,
    }));
  const taskChips = content.tasks.map((t) => ({
    id: t.task.id,
    label: t.task.body || t.task.topic,
    propertyId: t.propertyId,
  }));

  return (
    <div className="min-h-[26px] flex-1 space-y-1 px-0.5">
      {eventChips.map((chip) => (
        <button
          type="button"
          key={chip.id}
          onClick={() => onSelectEvent(chip.event)}
          className={`block w-full truncate rounded px-1.5 py-0.5 text-left text-[11px] text-white ${chip.completed ? 'opacity-50' : ''}`}
          style={{ backgroundColor: chip.color }}
        >
          {chip.label}
        </button>
      ))}
      {taskChips.map((chip) => (
        <Link
          key={chip.id}
          to={chip.propertyId ? `/property/${chip.propertyId}` : '/tasks'}
          className="block truncate rounded px-1.5 py-0.5 text-[11px] text-white"
          style={{ backgroundColor: TASK_COLOR }}
        >
          {chip.label}
        </Link>
      ))}
    </div>
  );
}
