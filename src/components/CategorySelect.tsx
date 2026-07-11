import { useState } from 'react';
import type { Category, LedgerType } from '../types';
import { addCategory } from '../services/categories';
import { colorForIndex } from '../utils/chartColors';

const NEW_VALUE = '__new__';

interface CategorySelectProps {
  categories: Category[];
  type: LedgerType;
  value: string;
  onChange: (categoryId: string) => void;
  className?: string;
}

export default function CategorySelect({
  categories,
  type,
  value,
  onChange,
  className,
}: CategorySelectProps) {
  const [addingName, setAddingName] = useState<string | null>(null);
  const options = categories.filter((c) => c.type === type);

  const handleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (e.target.value === NEW_VALUE) {
      setAddingName('');
      return;
    }
    onChange(e.target.value);
  };

  const handleCreate = async () => {
    const name = (addingName ?? '').trim();
    if (!name) {
      setAddingName(null);
      return;
    }
    const category = await addCategory({
      name,
      type,
      color: colorForIndex(categories.length),
    });
    setAddingName(null);
    onChange(category.id);
  };

  if (addingName !== null) {
    return (
      <div className={`flex gap-2 ${className ?? ''}`}>
        <input
          className="input-field w-auto min-w-[140px] flex-1 py-2 text-sm"
          placeholder="New category name"
          value={addingName}
          onChange={(e) => setAddingName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleCreate();
            }
            if (e.key === 'Escape') setAddingName(null);
          }}
          autoFocus
        />
        <button type="button" className="btn btn-small btn-secondary" onClick={handleCreate}>
          Add
        </button>
        <button type="button" className="btn btn-small btn-ghost" onClick={() => setAddingName(null)}>
          Cancel
        </button>
      </div>
    );
  }

  return (
    <select
      className={`input-field w-auto min-w-[140px] py-2 text-sm ${className ?? ''}`}
      value={value}
      onChange={handleSelect}
    >
      <option value="">Overall</option>
      {options.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
      <option value={NEW_VALUE}>+ New category</option>
    </select>
  );
}
