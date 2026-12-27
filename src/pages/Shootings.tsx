import { useEffect, useMemo, useState } from 'react';
import importedData from '../data_shootings.json';

type Entry = { id: string; date: string; project: string; price: string };
type Summary = { label: string; value: string };
type ShootingData = { shootings: Entry[]; transfers: Entry[]; summary: Summary[] };

const STORAGE_KEY = 'rent-tracker-shootings-v1';
const initialData = importedData as Omit<ShootingData, 'shootings' | 'transfers'> & {
  shootings: Omit<Entry, 'id'>[];
  transfers: Omit<Entry, 'id'>[];
};
const seededData: ShootingData = {
  shootings: initialData.shootings.map((entry, index) => ({ ...entry, id: `shooting-${index + 1}` })),
  transfers: initialData.transfers.map((entry, index) => ({ ...entry, id: `transfer-${index + 1}` })),
  summary: initialData.summary,
};

function loadData(): ShootingData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) as ShootingData : seededData;
  } catch {
    return seededData;
  }
}

function formatYen(value: string) {
  const number = Number(value);
  return value !== '' && Number.isFinite(number)
    ? `¥${new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 2 }).format(number)}`
    : value || '—';
}

function EntryTable({
  title,
  entries,
  search,
  onChange,
  onDelete,
  onAdd,
}: {
  title: string;
  entries: Entry[];
  search: string;
  onChange: (id: string, field: keyof Omit<Entry, 'id'>, value: string) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
}) {
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    if (!term) return entries;
    return entries.filter((entry) => `${entry.date} ${entry.project} ${entry.price}`.toLocaleLowerCase().includes(term));
  }, [entries, search]);

  return (
    <section className="card overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-app-border/70 px-4 py-4 sm:px-5">
        <div>
          <h2 className="section-title">{title}</h2>
          <p className="text-sm text-app-text-muted">{filtered.length} of {entries.length} entries</p>
        </div>
        <button type="button" className="btn btn-secondary btn-small" onClick={onAdd}>+ Add entry</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead className="bg-app-surface-muted text-xs font-semibold uppercase tracking-wide text-app-text-muted">
            <tr>
              <th className="px-4 py-3 sm:px-5">Date</th>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Price ¥</th>
              <th className="w-16 px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((entry) => (
              <tr key={entry.id} className="border-t border-app-border/50 align-middle hover:bg-app-surface-muted/60">
                <td className="w-44 px-3 py-2 sm:px-4">
                  <input aria-label={`${title} date`} className="input-field !rounded-lg !px-2.5 !py-2" value={entry.date} onChange={(event) => onChange(entry.id, 'date', event.target.value)} />
                </td>
                <td className="min-w-64 px-2 py-2">
                  <input aria-label={`${title} project`} className="input-field !rounded-lg !px-2.5 !py-2" value={entry.project} onChange={(event) => onChange(entry.id, 'project', event.target.value)} />
                </td>
                <td className="w-44 px-2 py-2">
                  <input aria-label={`${title} price in yen`} inputMode="decimal" className="input-field !rounded-lg !px-2.5 !py-2" value={entry.price} onChange={(event) => onChange(entry.id, 'price', event.target.value)} />
                </td>
                <td className="px-3 py-2 text-right sm:px-4">
                  <button type="button" aria-label={`Delete ${entry.project || 'entry'}`} className="rounded-lg px-2 py-2 text-app-text-muted hover:bg-app-highlight hover:text-app-danger" onClick={() => onDelete(entry.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={4} className="px-5 py-8 text-center text-app-text-muted">No entries found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function Shootings() {
  const [data, setData] = useState<ShootingData>(loadData);
  const [search, setSearch] = useState('');
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setSaved(true);
  }, [data]);

  const updateEntry = (list: 'shootings' | 'transfers', id: string, field: keyof Omit<Entry, 'id'>, value: string) => {
    setSaved(false);
    setData((current) => ({
      ...current,
      [list]: current[list].map((entry) => entry.id === id ? { ...entry, [field]: value } : entry),
    }));
  };

  const addEntry = (list: 'shootings' | 'transfers') => {
    const id = `${list}-${crypto.randomUUID()}`;
    setData((current) => ({ ...current, [list]: [...current[list], { id, date: '', project: '', price: '' }] }));
  };

  const deleteEntry = (list: 'shootings' | 'transfers', id: string) => {
    setData((current) => ({ ...current, [list]: current[list].filter((entry) => entry.id !== id) }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-app-text sm:text-3xl">Shootings</h1>
          <p className="mt-1 text-sm text-app-text-muted">Shooting income and transfer records from your workbook.</p>
        </div>
        <span className="text-xs text-app-text-muted" aria-live="polite">{saved ? 'Changes saved on this device' : 'Saving…'}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {data.summary.map((item) => (
          <div key={item.label} className="card !p-4 sm:!p-5">
            <p className="text-sm text-app-text-muted">{item.label}</p>
            <p className="mt-1 text-xl font-semibold tracking-tight text-app-text">{formatYen(item.value)}</p>
          </div>
        ))}
      </div>

      <label className="block max-w-lg text-sm font-medium text-app-text">
        Search entries
        <input className="input-field mt-1.5" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by date, project, or price" />
      </label>

      <EntryTable title="Shootings" entries={data.shootings} search={search}
        onChange={(id, field, value) => updateEntry('shootings', id, field, value)}
        onDelete={(id) => deleteEntry('shootings', id)} onAdd={() => addEntry('shootings')} />
      <EntryTable title="Transfers" entries={data.transfers} search={search}
        onChange={(id, field, value) => updateEntry('transfers', id, field, value)}
        onDelete={(id) => deleteEntry('transfers', id)} onAdd={() => addEntry('transfers')} />
    </div>
  );
}
