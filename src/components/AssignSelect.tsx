import { useEffect, useRef, useState } from 'react';
import type { Category, LedgerType, Property } from '../types';
import { addCategory, updateCategory, deleteCategory } from '../services/categories';
import { colorForIndex } from '../utils/chartColors';

export interface Assignment {
  propertyId: string | null;
  categoryId: string | null;
}

export function decodeAssignment(value: string): Assignment {
  if (value.startsWith('prop:')) return { propertyId: value.slice(5), categoryId: null };
  if (value.startsWith('cat:')) return { propertyId: null, categoryId: value.slice(4) };
  return { propertyId: null, categoryId: null };
}

export function encodeAssignment(propertyId: string | null, categoryId: string | null): string {
  if (propertyId) return `prop:${propertyId}`;
  if (categoryId) return `cat:${categoryId}`;
  return '';
}

interface AssignSelectProps {
  properties: Property[];
  categories: Category[];
  type: LedgerType;
  value: string;
  onChange: (value: string) => void;
  noneLabel?: string;
  className?: string;
}

export default function AssignSelect({
  properties,
  categories,
  type,
  value,
  onChange,
  noneLabel = 'General',
  className,
}: AssignSelectProps) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const options = categories.filter((c) => c.type === type);

  const close = () => {
    setOpen(false);
    setAdding(null);
    setEditingId(null);
    setConfirmingId(null);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const { propertyId, categoryId } = decodeAssignment(value);
  const currentLabel = propertyId
    ? properties.find((p) => p.id === propertyId)?.name ?? noneLabel
    : categoryId
      ? categories.find((c) => c.id === categoryId)?.name ?? noneLabel
      : noneLabel;

  const select = (v: string) => {
    onChange(v);
    close();
  };

  const handleCreate = async () => {
    const name = (adding ?? '').trim();
    if (!name) {
      setAdding(null);
      return;
    }
    const category = await addCategory({ name, type, color: colorForIndex(categories.length) });
    select(`cat:${category.id}`);
  };

  const handleRename = async (id: string) => {
    const name = editName.trim();
    setEditingId(null);
    if (!name) return;
    await updateCategory(id, { name });
  };

  const handleDelete = async (c: Category) => {
    setConfirmingId(null);
    await deleteCategory(c.id);
    if (value === `cat:${c.id}`) onChange('');
  };

  return (
    <div ref={wrapRef} className={`relative ${className ?? ''}`}>
      <button
        type="button"
        className="input-field flex w-full items-center justify-between gap-2 py-2 text-sm"
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span className="truncate">{currentLabel}</span>
        <svg
          className="size-4 shrink-0 text-app-text-muted"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 8l4 4 4-4" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 z-30 mt-1 max-h-72 w-full min-w-[230px] overflow-y-auto rounded-xl border border-app-border bg-app-surface p-1 shadow-lg">
          <button
            type="button"
            className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-sm text-app-text hover:bg-app-surface-muted"
            onClick={() => select('')}
          >
            <span className="flex-1 truncate">{noneLabel}</span>
            {value === '' && <span className="text-xs text-app-accent">✓</span>}
          </button>

          {properties.length > 0 && (
            <p className="px-2.5 pt-2 pb-1 text-[10px] font-semibold tracking-wide text-app-text-muted uppercase">
              Properties
            </p>
          )}
          {properties.map((p) => (
            <button
              key={p.id}
              type="button"
              className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-sm text-app-text hover:bg-app-surface-muted"
              onClick={() => select(`prop:${p.id}`)}
            >
              <span className="flex-1 truncate">{p.name}</span>
              {value === `prop:${p.id}` && <span className="text-xs text-app-accent">✓</span>}
            </button>
          ))}

          <p className="px-2.5 pt-2 pb-1 text-[10px] font-semibold tracking-wide text-app-text-muted uppercase">
            Categories
          </p>
          {options.map((c) =>
            confirmingId === c.id ? (
              <div key={c.id} className="flex items-center gap-1.5 rounded-lg bg-app-surface-muted px-2 py-1">
                <span className="min-w-0 flex-1 truncate text-xs text-app-text">
                  Delete “{c.name}”?
                </span>
                <button
                  type="button"
                  className="btn btn-small btn-danger px-2 py-0.5 text-xs"
                  onClick={() => handleDelete(c)}
                >
                  Delete
                </button>
                <button
                  type="button"
                  className="btn btn-small btn-ghost px-2 py-0.5 text-xs"
                  onClick={() => setConfirmingId(null)}
                >
                  Cancel
                </button>
              </div>
            ) : editingId === c.id ? (
              <div key={c.id} className="flex items-center gap-1 px-1 py-0.5">
                <input
                  autoFocus
                  className="input-field min-w-0 flex-1 px-2 py-1 text-sm"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleRename(c.id);
                    }
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                />
                <button
                  type="button"
                  className="btn btn-small btn-primary px-2 py-1 text-xs"
                  onClick={() => handleRename(c.id)}
                >
                  Save
                </button>
              </div>
            ) : (
              <div key={c.id} className="group flex items-center rounded-lg hover:bg-app-surface-muted">
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-1.5 text-left text-sm text-app-text"
                  onClick={() => select(`cat:${c.id}`)}
                >
                  <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="truncate">{c.name}</span>
                  {value === `cat:${c.id}` && <span className="ml-auto text-xs text-app-accent">✓</span>}
                </button>
                <button
                  type="button"
                  title="Rename"
                  className="px-1 text-xs text-app-text-muted opacity-0 transition group-hover:opacity-100 hover:text-app-text"
                  onClick={() => {
                    setEditingId(c.id);
                    setEditName(c.name);
                  }}
                >
                  ✎
                </button>
                <button
                  type="button"
                  title="Delete"
                  className="px-1.5 text-xs text-app-text-muted opacity-0 transition group-hover:opacity-100 hover:text-app-danger"
                  onClick={() => setConfirmingId(c.id)}
                >
                  ✕
                </button>
              </div>
            ),
          )}

          {adding === null ? (
            <button
              type="button"
              className="w-full rounded-lg px-2.5 py-1.5 text-left text-sm text-app-link hover:bg-app-surface-muted"
              onClick={() => setAdding('')}
            >
              + New category
            </button>
          ) : (
            <div className="flex items-center gap-1 px-1 py-1">
              <input
                autoFocus
                className="input-field min-w-0 flex-1 px-2 py-1 text-sm"
                placeholder="Category name"
                value={adding}
                onChange={(e) => setAdding(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCreate();
                  }
                  if (e.key === 'Escape') setAdding(null);
                }}
              />
              <button
                type="button"
                className="btn btn-small btn-primary px-2 py-1 text-xs"
                onClick={handleCreate}
              >
                Add
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
