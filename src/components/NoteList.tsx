import { useState } from 'react';
import type { PropertyNote } from '../types';
import { addNote, updateNote, deleteNote } from '../services/notes';

interface NoteListProps {
  propertyId: string;
  notes: PropertyNote[];
}

export default function NoteList({ propertyId, notes }: NoteListProps) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PropertyNote | null>(null);
  const [topic, setTopic] = useState('');
  const [body, setBody] = useState('');

  const resetForm = () => {
    setTopic('');
    setBody('');
    setEditing(null);
    setShowForm(false);
  };

  const startEdit = (note: PropertyNote) => {
    setEditing(note);
    setTopic(note.topic);
    setBody(note.body);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    if (editing) {
      await updateNote(propertyId, editing.id, topic.trim(), body.trim());
    } else {
      await addNote(propertyId, topic.trim(), body.trim());
    }
    resetForm();
  };

  return (
    <div className="notes-section">
      <div className="section-header">
        <h2>Notes</h2>
        <button type="button" className="btn btn-primary btn-small" onClick={() => setShowForm(!showForm)}>
          {showForm && !editing ? 'Cancel' : '+ Add Note'}
        </button>
      </div>

      {showForm && (
        <form className="form note-form" onSubmit={handleSubmit}>
          <input
            placeholder="Topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
          />
          <textarea
            placeholder="Body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
          />
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={resetForm}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editing ? 'Update Note' : 'Save Note'}
            </button>
          </div>
        </form>
      )}

      <div className="notes-list">
        {notes.length === 0 && <p className="empty-text">No notes yet.</p>}
        {notes.map((note) => (
          <div key={note.id} className="note-card">
            <h4>{note.topic}</h4>
            {note.body && <p>{note.body}</p>}
            <div className="note-actions">
              <button type="button" className="btn btn-small" onClick={() => startEdit(note)}>
                Edit
              </button>
              <button
                type="button"
                className="btn btn-danger btn-small"
                onClick={() => deleteNote(propertyId, note.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
