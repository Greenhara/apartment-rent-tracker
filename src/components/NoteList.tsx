import { useState } from 'react';
import type { PropertyNote } from '../types';
import { addNote, updateNote, deleteNote } from '../services/notes';

interface NoteListProps {
  propertyId: string;
  notes: PropertyNote[];
}

function noteText(note: PropertyNote): string {
  return note.body.trim() || note.topic.trim();
}

export default function NoteList({ propertyId, notes }: NoteListProps) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PropertyNote | null>(null);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const resetForm = () => {
    setText('');
    setEditing(null);
    setShowForm(false);
    setError('');
  };

  const startEdit = (note: PropertyNote) => {
    setEditing(note);
    setText(noteText(note));
    setShowForm(true);
    setError('');
  };

  const save = async () => {
    if (!text.trim() || saving) return;
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await updateNote(propertyId, editing.id, '', text.trim());
      } else {
        await addNote(propertyId, '', text.trim());
      }
      resetForm();
    } catch (err) {
      console.error(err);
      setError('Could not save note. Please try again.');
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

  return (
    <section className="card mb-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="section-title">Notes</h2>
        <button
          type="button"
          className="btn btn-small btn-primary"
          onClick={() => (showForm ? resetForm() : setShowForm(true))}
        >
          {showForm ? 'Cancel' : '+ Add note'}
        </button>
      </div>

      {showForm && (
        <form className="mb-5" onSubmit={handleSubmit}>
          <textarea
            className="note-paper input-field min-h-[120px] resize-y border-0 shadow-none focus:ring-0"
            placeholder="Write a note... (Enter to save, Shift+Enter for a new line)"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleFieldKeyDown}
            rows={5}
            required
          />
          {error && <p className="mt-2 text-sm text-app-danger">{error}</p>}
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={resetForm}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update note' : 'Save note'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {notes.length === 0 && <p className="text-sm text-app-text-muted italic">No notes yet.</p>}
        {notes.map((note) => (
          <div key={note.id} className="note-paper">
            <p className="whitespace-pre-wrap text-sm text-app-text">{noteText(note)}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" className="btn btn-small btn-secondary" onClick={() => startEdit(note)}>
                Edit
              </button>
              <button
                type="button"
                className="btn btn-small btn-danger"
                onClick={() => deleteNote(propertyId, note.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
