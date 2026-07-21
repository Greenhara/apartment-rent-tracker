import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Property, PropertyTask, CalendarEvent } from '../types';
import { subscribeProperties } from '../services/properties';
import { subscribeTasks } from '../services/tasks';
import { subscribeEvents, addEvent, updateEvent, deleteEvent } from '../services/events';
import CalendarGrid, { type CalendarDayItem } from '../components/CalendarGrid';
import { toDateKey, monthLabel } from '../utils/months';

function isOverdueDeadline(deadline: string): boolean {
  return new Date(deadline + 'T00:00:00') < new Date();
}

export default function Calendar() {
  const today = new Date();
  const todayKey = toDateKey(today.getFullYear(), today.getMonth() + 1, today.getDate());

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(todayKey);

  const [properties, setProperties] = useState<Property[]>([]);
  const [tasksByProperty, setTasksByProperty] = useState<Record<string, PropertyTask[]>>({});
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => subscribeProperties(setProperties), []);
  useEffect(() => subscribeEvents(setEvents), []);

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

  const propertyName = (id: string | null) => properties.find((p) => p.id === id)?.name ?? 'General';

  const activeTasks = useMemo(() => {
    const list: { task: PropertyTask; propertyId: string }[] = [];
    properties.forEach((p) => {
      (tasksByProperty[p.id] ?? []).forEach((t) => {
        if (!t.completed) list.push({ task: t, propertyId: p.id });
      });
    });
    return list;
  }, [properties, tasksByProperty]);

  const itemsByDate = useMemo(() => {
    const map: Record<string, CalendarDayItem[]> = {};
    const add = (date: string, item: CalendarDayItem) => {
      if (!map[date]) map[date] = [];
      map[date].push(item);
    };
    events.forEach((e) => add(e.date, { id: e.id, kind: 'event' }));
    activeTasks.forEach(({ task }) =>
      add(task.deadline, { id: task.id, kind: 'task', overdue: isOverdueDeadline(task.deadline) }),
    );
    return map;
  }, [events, activeTasks]);

  const eventsForDay = events.filter((e) => e.date === selectedDate);
  const tasksForDay = activeTasks.filter(({ task }) => task.deadline === selectedDate);

  const resetForm = () => {
    setTitle('');
    setBody('');
    setPropertyId('');
    setEditing(null);
    setShowForm(false);
    setError('');
  };

  const startEdit = (event: CalendarEvent) => {
    setEditing(event);
    setTitle(event.title);
    setBody(event.body);
    setPropertyId(event.propertyId ?? '');
    setShowForm(true);
    setError('');
  };

  const save = async () => {
    if (!title.trim() || saving) return;
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await updateEvent(editing.id, {
          title: title.trim(),
          body: body.trim(),
          propertyId: propertyId || null,
        });
      } else {
        await addEvent({
          title: title.trim(),
          body: body.trim(),
          date: selectedDate,
          propertyId: propertyId || null,
        });
      }
      resetForm();
    } catch (err) {
      console.error(err);
      setError('Could not save event. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await save();
  };

  const handleFieldKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      save();
    }
  };

  const goToMonth = (year: number, month: number) => {
    setViewYear(year);
    setViewMonth(month);
    setSelectedDate(toDateKey(year, month, 1));
  };

  const prevMonth = () => {
    const m = viewMonth === 1 ? 12 : viewMonth - 1;
    const y = viewMonth === 1 ? viewYear - 1 : viewYear;
    goToMonth(y, m);
  };

  const nextMonth = () => {
    const m = viewMonth === 12 ? 1 : viewMonth + 1;
    const y = viewMonth === 12 ? viewYear + 1 : viewYear;
    goToMonth(y, m);
  };

  const goToToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth() + 1);
    setSelectedDate(todayKey);
  };

  const isViewingCurrentMonth =
    viewYear === today.getFullYear() && viewMonth === today.getMonth() + 1;

  const formatSelectedDate = (dateStr: string) =>
    new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-app-text sm:text-3xl">Calendar</h1>
        <p className="mt-1 text-sm text-app-text-muted">Family events and task deadlines</p>
      </div>

      <div className="card mb-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-small btn-secondary" onClick={prevMonth}>
              ←
            </button>
            <h2 className="section-title min-w-[160px] text-center">{monthLabel(viewYear, viewMonth)}</h2>
            <button type="button" className="btn btn-small btn-secondary" onClick={nextMonth}>
              →
            </button>
          </div>
          {!isViewingCurrentMonth && (
            <button type="button" className="btn btn-small btn-secondary" onClick={goToToday}>
              Today
            </button>
          )}
        </div>

        <CalendarGrid
          year={viewYear}
          month={viewMonth}
          itemsByDate={itemsByDate}
          selectedDate={selectedDate}
          todayDate={todayKey}
          onSelectDate={setSelectedDate}
        />
      </div>

      <div className="card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-title">{formatSelectedDate(selectedDate)}</h2>
          <button
            type="button"
            className="btn btn-small btn-primary"
            onClick={() => (showForm ? resetForm() : setShowForm(true))}
          >
            {showForm ? 'Cancel' : '+ Add event'}
          </button>
        </div>

        {showForm && (
          <form className="mb-5 space-y-3" onSubmit={handleSubmit}>
            <input
              className="input-field"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={handleFieldKeyDown}
              required
              autoFocus
            />
            <textarea
              className="input-field resize-y"
              placeholder="Notes (optional)"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onKeyDown={handleFieldKeyDown}
              rows={3}
            />
            <select
              className="input-field w-auto py-2 text-sm"
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
            >
              <option value="">General</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {error && <p className="text-sm text-app-danger">{error}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Update event' : 'Save event'}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {eventsForDay.length === 0 && tasksForDay.length === 0 && (
            <p className="text-sm text-app-text-muted italic">Nothing for this day.</p>
          )}

          {eventsForDay.map((event) => (
            <div
              key={event.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-app-border bg-app-surface-muted p-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-app-text">{event.title}</p>
                {event.body && <p className="mt-0.5 text-sm text-app-text-muted">{event.body}</p>}
                <span className="mt-1 block text-xs text-app-text-muted">{propertyName(event.propertyId)}</span>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" className="btn btn-small btn-secondary" onClick={() => startEdit(event)}>
                  Edit
                </button>
                <button type="button" className="btn btn-small btn-danger" onClick={() => deleteEvent(event.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}

          {tasksForDay.map(({ task, propertyId: pid }) => {
            const overdue = isOverdueDeadline(task.deadline);
            return (
              <Link
                key={task.id}
                to={`/property/${pid}`}
                className={`block rounded-xl border p-3 transition hover:-translate-y-0.5 ${
                  overdue ? 'border-app-danger/40 bg-red-50/50' : 'border-app-border bg-app-surface-muted'
                }`}
              >
                <p className="text-sm font-medium text-app-text">{task.body || task.topic}</p>
                <span className={`mt-1 block text-xs ${overdue ? 'font-medium text-app-danger' : 'text-app-text-muted'}`}>
                  Task deadline · {propertyName(pid)}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
