import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import type { Property, MonthlyRecord, PropertyNote, PropertyTask, Category } from '../types';
import { subscribeProperties, updateProperty, deleteProperty } from '../services/properties';
import { subscribeMonthlyRecords } from '../services/monthlyRecords';
import { subscribeNotes } from '../services/notes';
import { subscribeTasks } from '../services/tasks';
import { subscribeCategories } from '../services/categories';
import PropertyForm from '../components/PropertyForm';
import MonthlyTracker from '../components/MonthlyTracker';
import NoteList from '../components/NoteList';
import TaskList from '../components/TaskList';
import TrendChart from '../components/TrendChart';
import { formatCurrency, getAvailableYears, getEarliestPropertyDate } from '../utils/months';
import { buildMonthlyTrend } from '../utils/financeTrend';
import { getPropertyImages } from '../utils/propertyImages';
import PropertyImageGallery from '../components/PropertyImageGallery';

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [property, setProperty] = useState<Property | null>(null);
  const [records, setRecords] = useState<MonthlyRecord[]>([]);
  const [notes, setNotes] = useState<PropertyNote[]>([]);
  const [tasks, setTasks] = useState<PropertyTask[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [trendYear, setTrendYear] = useState(new Date().getFullYear());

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

  useEffect(() => {
    return subscribeCategories(setCategories);
  }, []);

  const trendYears = useMemo(() => {
    if (!property) return [trendYear];
    const earliest = getEarliestPropertyDate([property]);
    return earliest ? getAvailableYears(earliest) : [trendYear];
  }, [property, trendYear]);

  const trendData = useMemo(() => {
    if (!property) return [];
    return buildMonthlyTrend([property], { [property.id]: records }, [], trendYear, property.id);
  }, [property, records, trendYear]);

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

  const isRented = property.isRented !== false;

  return (
    <div>
      <Link to="/" className="mb-4 inline-flex items-center text-sm font-medium text-link">
        ← Back to dashboard
      </Link>

      <div className="card mb-6">
        {property.kind !== 'source' && (
          <div className="mb-5">
            <PropertyImageGallery name={property.name} images={getPropertyImages(property.name)} />
          </div>
        )}
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-app-text sm:text-3xl">
            {property.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            {property.kind !== 'source' && (
              <label className="flex items-center gap-2 rounded-lg border border-app-border bg-app-surface px-3 py-1.5 text-sm font-medium text-app-text">
                <input
                  type="checkbox"
                  className="size-4 accent-app-accent"
                  checked={isRented}
                  onChange={(event) => void updateProperty(property.id, { isRented: event.target.checked })}
                />
                Rented
              </label>
            )}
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
            {property.kind !== 'source' && (
              <>
                <p>
                  <span className="font-medium text-app-text">Building:</span> {property.building}
                </p>
                <p>
                  <span className="font-medium text-app-text">Tenant:</span>{' '}
                  {property.tenantName || '—'}
                </p>
              </>
            )}
            <p>
              <span className="font-medium text-app-text">
                {property.kind === 'source' ? 'Expected monthly:' : 'Default rent:'}
              </span>{' '}
              {formatCurrency(property.monthlyRent)}
            </p>
          </div>
        )}
      </div>

      {!isRented && property.kind !== 'source' && (
        <div className="card mb-6 border-[#cbb89d] bg-[#f3eadc] text-sm text-app-text">
          Mark this apartment as rented to enable its finance overview, tasks, notes, and monthly tracking.
        </div>
      )}

      {isRented && <section className="card mb-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="section-title">Finance overview</h2>
          <label className="text-sm text-app-text-muted">
            Year
            <select
              className="input-field mt-1 w-auto min-w-[90px] py-2"
              value={trendYear}
              onChange={(e) => setTrendYear(Number(e.target.value))}
            >
              {trendYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        </div>
        <TrendChart data={trendData} title={`Income, expenses & net — ${trendYear}`} />
      </section>}

      {isRented && <TaskList propertyId={property.id} tasks={tasks} />}
      {isRented && <NoteList propertyId={property.id} notes={notes} />}

      {isRented && <MonthlyTracker
        propertyId={property.id}
        kind={property.kind}
        monthlyRent={property.monthlyRent}
        createdAt={property.createdAt}
        records={records}
        categories={categories}
      />}
    </div>
  );
}
