import { useEffect, useState } from 'react';
import type { CalendarEvent, Property } from '../../types';
import { addEvent, updateEvent, deleteEvent } from '../../services/events';

interface EventFormProps {
  properties: Property[];
  initialDate: string;
  initialStartTime?: string;
  initialEndTime?: string;
  initialAllDay?: boolean;
  editing: CalendarEvent | null;
  onClose: () => void;
}

export default function EventForm({ properties, initialDate, initialStartTime, initialEndTime, initialAllDay, editing, onClose }: EventFormProps) {
  const [title, setTitle] = useState(editing?.title ?? '');
  const [body, setBody] = useState(editing?.body ?? '');
  const [completed, setCompleted] = useState(editing?.completed ?? false);
  const [date, setDate] = useState(editing?.date ?? initialDate);
  const [allDay, setAllDay] = useState(editing?.allDay ?? initialAllDay ?? true);
  const [startTime, setStartTime] = useState(editing?.startTime ?? initialStartTime ?? '09:00');
  const [endTime, setEndTime] = useState(editing?.endTime ?? initialEndTime ?? '10:00');
  const [propertyId, setPropertyId] = useState(editing?.propertyId ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const save = async () => {
    if (!title.trim() || !date || saving) return;
    if (!allDay && startTime && endTime && endTime <= startTime) {
      setError('End time must be after start time.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const data = {
        title: title.trim(),
        body: body.trim(),
        completed,
        date,
        allDay,
        startTime: allDay ? null : startTime,
        endTime: allDay ? null : endTime,
        propertyId: propertyId || null,
      };
      if (editing) {
        await updateEvent(editing.id, data);
      } else {
        await addEvent(data);
      }
      onClose();
    } catch (err) {
      console.error(err);
      setError('Could not save event. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editing || saving) return;
    setSaving(true);
    setError('');
    try {
      await deleteEvent(editing.id);
      onClose();
    } catch (err) {
      console.error(err);
      setError('Could not delete event. Please try again.');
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div className="card w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="section-title">{editing ? 'Edit event' : 'New event'}</h2>
          <button type="button" className="btn btn-small btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        <form className="space-y-3" onSubmit={handleSubmit}>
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
            rows={2}
          />

          <label className="check-row">
            <input type="checkbox" checked={completed} onChange={(e) => setCompleted(e.target.checked)} />
            <span>Completed</span>
          </label>

          <label className="block text-xs font-medium text-app-text-muted">
            Date
            <input
              type="date"
              className="input-field mt-1"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <label className="check-row">
            <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} />
            <span>All day</span>
          </label>

          {!allDay && (
            <div className="flex gap-2">
              <label className="flex-1 text-xs font-medium text-app-text-muted">
                Start
                <input
                  type="time"
                  className="input-field mt-1"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                />
              </label>
              <label className="flex-1 text-xs font-medium text-app-text-muted">
                End
                <input
                  type="time"
                  className="input-field mt-1"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                />
              </label>
            </div>
          )}

          <label className="block text-xs font-medium text-app-text-muted">
            Property
            <select
              className="input-field mt-1"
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
          </label>

          {error && <p className="text-sm text-app-danger">{error}</p>}

          <div className="flex items-center justify-between gap-2 pt-2">
            {editing ? (
              <button
                type="button"
                className="btn btn-small btn-danger"
                onClick={handleDelete}
                disabled={saving}
              >
                Delete
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Update event' : 'Save event'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
