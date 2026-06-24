import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import type { Property, MonthlyRecord, PropertyNote, PropertyTask } from '../types';
import { subscribeProperties, updateProperty, deleteProperty } from '../services/properties';
import { subscribeMonthlyRecords } from '../services/monthlyRecords';
import { subscribeNotes } from '../services/notes';
import { subscribeTasks } from '../services/tasks';
import PropertyForm from '../components/PropertyForm';
import MonthlyTracker from '../components/MonthlyTracker';
import NoteList from '../components/NoteList';
import TaskList from '../components/TaskList';
import { formatCurrency } from '../utils/months';

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [property, setProperty] = useState<Property | null>(null);
  const [records, setRecords] = useState<MonthlyRecord[]>([]);
  const [notes, setNotes] = useState<PropertyNote[]>([]);
  const [tasks, setTasks] = useState<PropertyTask[]>([]);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    return subscribeProperties((props) => {
      const found = props.find((p) => p.id === id);
      setProperty(found ?? null);
    });
  }, [id]);

  useEffect(() => {
    if (!id) return;
    return subscribeMonthlyRecords(id, setRecords);
  }, [id]);

  useEffect(() => {
    if (!id) return;
    return subscribeNotes(id, setNotes);
  }, [id]);

  useEffect(() => {
    if (!id) return;
    return subscribeTasks(id, setTasks);
  }, [id]);

  if (!property) {
    return (
      <div className="py-12 text-center">
        <p className="text-app-text-muted">Property not found.</p>
        <Link to="/" className="mt-3 inline-block text-sm text-link">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const handleUpdate = async (data: Omit<Property, 'id'>) => {
    await updateProperty(property.id, data);
    setEditing(false);
  };

  const handleDelete = async () => {
    await deleteProperty(property.id);
    navigate('/');
  };

  return (
    <div>
      <Link to="/" className="mb-4 inline-flex items-center text-sm font-medium text-link">
        ← Back to dashboard
      </Link>

      <div className="card mb-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-app-text sm:text-3xl">
            {property.name}
          </h1>
          <div className="flex gap-2">
            <button type="button" className="btn btn-small btn-secondary" onClick={() => setEditing(!editing)}>
              {editing ? 'Cancel edit' : 'Edit'}
            </button>
            <button
              type="button"
              className="btn btn-small btn-danger"
              onClick={() => setConfirmDelete(true)}
            >
              Delete
            </button>
          </div>
        </div>

        {confirmDelete && (
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-app-danger/40 bg-red-50 p-4">
            <p className="text-sm text-app-danger">Delete this property and all its data?</p>
            <button type="button" className="btn btn-small btn-danger" onClick={handleDelete}>
              Yes, delete
            </button>
            <button
              type="button"
              className="btn btn-small btn-secondary"
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </button>
          </div>
        )}

        {editing ? (
          <PropertyForm
            initial={property}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
            submitLabel="Save changes"
          />
        ) : (
          <div className="space-y-2 text-sm text-app-text-muted sm:text-base">
            <p>
              <span className="font-medium text-app-text">Building:</span> {property.building}
            </p>
            <p>
              <span className="font-medium text-app-text">Tenant:</span> {property.tenantName || '—'}
            </p>
            <p>
              <span className="font-medium text-app-text">Default rent:</span>{' '}
              {formatCurrency(property.monthlyRent)}
            </p>
          </div>
        )}
      </div>

      <MonthlyTracker propertyId={property.id} createdAt={property.createdAt} records={records} />
      <TaskList propertyId={property.id} tasks={tasks} />
      <NoteList propertyId={property.id} notes={notes} />
    </div>
  );
}
