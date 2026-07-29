import type { Category, LedgerType } from '../types';
import AssignSelect from './AssignSelect';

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
  return (
    <AssignSelect
      properties={[]}
      categories={categories}
      type={type}
      value={value ? `cat:${value}` : ''}
      onChange={(v) => onChange(v.startsWith('cat:') ? v.slice(4) : '')}
      noneLabel="Overall"
      className={className}
    />
  );
}
