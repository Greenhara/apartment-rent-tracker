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
      <div className="empty-page">
        <p>Property not found.</p>
        <Link to="/">Back to Dashboard</Link>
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
    <div className="property-detail">
      <Link to="/" className="back-link">
        ← Back to Dashboard
      </Link>

      <div className="card property-info-card">
        <div className="section-header">
          <h1>{property.name}</h1>
          <div className="header-actions">
            <button type="button" className="btn btn-small" onClick={() => setEditing(!editing)}>
              {editing ? 'Cancel Edit' : 'Edit'}
            </button>
            <button
              type="button"
              className="btn btn-danger btn-small"
              onClick={() => setConfirmDelete(true)}
            >
              Delete
            </button>
          </div>
        </div>

        {confirmDelete && (
          <div className="confirm-delete">
            <p>Delete this property and all its data?</p>
            <button type="button" className="btn btn-danger btn-small" onClick={handleDelete}>
              Yes, Delete
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-small"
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
            submitLabel="Save Changes"
          />
        ) : (
          <div className="property-meta">
            <p>
              <strong>Building:</strong> {property.building}
            </p>
            <p>
              <strong>Tenant:</strong> {property.tenantName || '—'}
            </p>
            <p>
              <strong>Default Rent:</strong> {formatCurrency(property.monthlyRent)}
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
