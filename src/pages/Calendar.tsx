import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Property, PropertyTask, CalendarEvent, CalendarViewMode } from '../types';
import { subscribeProperties } from '../services/properties';
import { subscribeSharedTasks, subscribeTasks } from '../services/tasks';
import { subscribeEvents } from '../services/events';
import MonthView from '../components/calendar/MonthView';
import WeekView from '../components/calendar/WeekView';
import DayView from '../components/calendar/DayView';
import YearView from '../components/calendar/YearView';
import EventForm from '../components/calendar/EventForm';
import { buildPropertyColorMap, colorForEvent, EMPTY_DAY, type DayContent } from '../components/calendar/types';
import { toDateKey, monthLabel, isPastDate } from '../utils/months';
import { addDays, addMonths, addYears, formatDateRangeShort, formatTime12h, getWeekDays } from '../utils/calendarLayout';

const VIEWS: CalendarViewMode[] = ['day', 'week', 'month', 'year'];

function isOverdueDeadline(deadline: string): boolean {
  return isPastDate(deadline);
}

export default function Calendar() {
  const today = new Date();
  const todayKey = toDateKey(today.getFullYear(), today.getMonth() + 1, today.getDate());

  const [view, setView] = useState<CalendarViewMode>('month');
  const [cursor, setCursor] = useState<Date>(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
  const [selectedDate, setSelectedDate] = useState(todayKey);

  const [properties, setProperties] = useState<Property[]>([]);
  const [tasksByProperty, setTasksByProperty] = useState<Record<string, PropertyTask[]>>({});
  const [sharedTasks, setSharedTasks] = useState<PropertyTask[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [newEventTime, setNewEventTime] = useState<{ startTime: string; endTime: string } | null>(null);

  useEffect(() => subscribeProperties(setProperties), []);
  useEffect(() => subscribeEvents(setEvents), []);
  useEffect(() => subscribeSharedTasks(setSharedTasks), []);

  useEffect(() => {
    const unsubs: (() => void)[] = [];
    properties.forEach((p) => {
      const unsub = subscribeTasks(p.id, (tasks) => {
        setTasksByProperty((prev) => ({ ...prev, [p.id]: tasks }));
      });
      unsubs.push(unsub);
    });
    return () => unsubs.forEach((u) => u());
  }, [properties]);

  const propertyColorMap = useMemo(() => buildPropertyColorMap(properties), [properties]);
  const propertyName = (id: string | null) => properties.find((p) => p.id === id)?.name ?? 'General';

  const activeTasks = useMemo(() => {
    const list: { task: PropertyTask; propertyId: string | null }[] = [];
    properties.forEach((p) => {
      (tasksByProperty[p.id] ?? []).forEach((t) => {
        if (!t.completed) list.push({ task: t, propertyId: p.id });
      });
    });
    sharedTasks.forEach((task) => {
      if (!task.completed) list.push({ task, propertyId: null });
    });
    return list;
  }, [properties, tasksByProperty, sharedTasks]);

  const itemsByDate = useMemo(() => {
    const map: Record<string, DayContent> = {};
    const get = (date: string) => {
      if (!map[date]) map[date] = { events: [], tasks: [] };
      return map[date];
    };
    events.forEach((e) => get(e.date).events.push(e));
    activeTasks.forEach((t) => get(t.task.deadline).tasks.push(t));
    return map;
  }, [events, activeTasks]);

  const cursorKey = toDateKey(cursor.getFullYear(), cursor.getMonth() + 1, cursor.getDate());

  useEffect(() => {
    if (view === 'day' || view === 'week') setSelectedDate(cursorKey);
  }, [view, cursorKey]);

  const handleSelectDate = (date: string) => {
    setSelectedDate(date);
    const [y, m, d] = date.split('-').map(Number);
    setCursor(new Date(y, m - 1, d));
  };

  const goPrev = () => {
    if (view === 'day') setCursor((c) => addDays(c, -1));
    else if (view === 'week') setCursor((c) => addDays(c, -7));
    else if (view === 'month') setCursor((c) => addMonths(c, -1));
    else setCursor((c) => addYears(c, -1));
  };

  const goNext = () => {
    if (view === 'day') setCursor((c) => addDays(c, 1));
    else if (view === 'week') setCursor((c) => addDays(c, 7));
    else if (view === 'month') setCursor((c) => addMonths(c, 1));
    else setCursor((c) => addYears(c, 1));
  };

  const goToday = () => {
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    setCursor(t);
    setSelectedDate(todayKey);
  };

  const openNewEvent = () => {
    setEditingEvent(null);
    setNewEventTime(null);
    setFormOpen(true);
  };
  const openNewEventForDate = (date: string) => {
    handleSelectDate(date);
    setEditingEvent(null);
    setNewEventTime(null);
    setFormOpen(true);
  };
  const openNewEventForTime = (date: string, startTime: string, endTime: string) => {
    handleSelectDate(date);
    setEditingEvent(null);
    setNewEventTime({ startTime, endTime });
    setFormOpen(true);
  };
  const openEditEvent = (event: CalendarEvent) => {
    setEditingEvent(event);
    setFormOpen(true);
  };
  const closeForm = () => {
    setFormOpen(false);
    setEditingEvent(null);
    setNewEventTime(null);
  };

  const headerLabel = useMemo(() => {
    if (view === 'day') {
      return cursor.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    }
    if (view === 'week') {
      const days = getWeekDays(cursor);
      return formatDateRangeShort(days[0], days[6]);
    }
    if (view === 'year') {
      return String(cursor.getFullYear());
    }
    return monthLabel(cursor.getFullYear(), cursor.getMonth() + 1);
  }, [view, cursor]);

  const isViewingToday = cursorKey === todayKey;
  const selectedContent = itemsByDate[selectedDate] ?? EMPTY_DAY;
  const showDayPanel = view === 'month' || view === 'year';

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-app-text sm:text-3xl">Calendar</h1>
          <p className="mt-1 text-sm text-app-text-muted">Family events and task deadlines</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNewEvent}>
          + Add event
        </button>
      </div>

      <div className="card mb-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-small btn-secondary" onClick={goPrev}>
              ←
            </button>
            <h2 className="section-title min-w-[180px] text-center">{headerLabel}</h2>
            <button type="button" className="btn btn-small btn-secondary" onClick={goNext}>
              →
            </button>
            {!isViewingToday && (
              <button type="button" className="btn btn-small btn-secondary" onClick={goToday}>
                Today
              </button>
            )}
          </div>

          <div className="flex rounded-xl border border-app-border p-1">
            {VIEWS.map((v) => (
              <button
                key={v}
                type="button"
                className={`btn btn-small rounded-lg capitalize ${view === v ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setView(v)}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {view === 'month' && (
          <MonthView
            year={cursor.getFullYear()}
            month={cursor.getMonth() + 1}
            itemsByDate={itemsByDate}
            propertyColorMap={propertyColorMap}
            selectedDate={selectedDate}
            todayDate={todayKey}
            onSelectDate={handleSelectDate}
            onDoubleClickDate={openNewEventForDate}
          />
        )}
        {view === 'year' && (
          <YearView
            year={cursor.getFullYear()}
            itemsByDate={itemsByDate}
            propertyColorMap={propertyColorMap}
            selectedDate={selectedDate}
            todayDate={todayKey}
            onSelectDate={handleSelectDate}
            onDoubleClickDate={openNewEventForDate}
            onDrillDown={() => setView('month')}
          />
        )}
        {view === 'week' && (
          <WeekView
            date={cursor}
            itemsByDate={itemsByDate}
            propertyColorMap={propertyColorMap}
            selectedDate={selectedDate}
            todayDate={todayKey}
            onSelectDate={handleSelectDate}
            onDoubleClickDate={openNewEventForDate}
            onSelectEvent={openEditEvent}
            onSelectTimeSlot={openNewEventForTime}
          />
        )}
        {view === 'day' && (
          <DayView
            date={cursor}
            itemsByDate={itemsByDate}
            propertyColorMap={propertyColorMap}
            onSelectEvent={openEditEvent}
            onSelectTimeSlot={openNewEventForTime}
          />
        )}
      </div>

      {showDayPanel && (
        <div className="card">
          <h2 className="section-title mb-4">
            {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </h2>
          <div className="space-y-2">
            {selectedContent.events.length === 0 && selectedContent.tasks.length === 0 && (
              <p className="text-sm text-app-text-muted italic">Nothing for this day.</p>
            )}

            {selectedContent.events.map((event) => (
              <button
                type="button"
                key={event.id}
                onClick={() => openEditEvent(event)}
                className={`flex w-full items-start justify-between gap-3 rounded-xl border border-app-border p-3 text-left transition hover:bg-app-highlight ${event.completed ? 'bg-app-surface opacity-60' : 'bg-app-surface-muted'}`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-app-text">{event.completed ? '✓ ' : ''}{event.title}</p>
                  {event.body && <p className="mt-0.5 text-sm text-app-text-muted">{event.body}</p>}
                  <span className="mt-1 block text-xs text-app-text-muted">
                    {event.allDay
                      ? 'All day'
                      : `${formatTime12h(event.startTime as string)} – ${formatTime12h(event.endTime as string)}`}
                    {' · '}
                    {propertyName(event.propertyId)}
                  </span>
                </div>
                <span
                  className="mt-1 size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: colorForEvent(propertyColorMap, event.propertyId) }}
                />
              </button>
            ))}

            {selectedContent.tasks.map(({ task, propertyId }) => {
              const overdue = isOverdueDeadline(task.deadline);
              return (
                <Link
                  key={task.id}
              to={propertyId ? `/property/${propertyId}` : '/tasks'}
                  className={`block rounded-xl border p-3 transition hover:-translate-y-0.5 ${
                    overdue ? 'border-app-danger/40 bg-red-50/50' : 'border-app-border bg-app-surface-muted'
                  }`}
                >
                  <p className="text-sm font-medium text-app-text">{task.body || task.topic}</p>
                  <span
                    className={`mt-1 block text-xs ${overdue ? 'font-medium text-app-danger' : 'text-app-text-muted'}`}
                  >
                    Task deadline · {propertyName(propertyId)}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {formOpen && (
        <EventForm
          properties={properties}
          initialDate={selectedDate}
          initialStartTime={newEventTime?.startTime}
          initialEndTime={newEventTime?.endTime}
          initialAllDay={newEventTime ? false : undefined}
          editing={editingEvent}
          onClose={closeForm}
        />
      )}
    </div>
  );
}
