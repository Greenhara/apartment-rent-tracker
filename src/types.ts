export type UtilityType = 'electric' | 'water' | 'gas' | 'internet' | 'trash';

export const UTILITY_LABELS: Record<UtilityType, string> = {
  electric: 'Electric',
  water: 'Water',
  gas: 'Gas',
  internet: 'Internet',
  trash: 'Trash',
};

export type PropertyKind = 'property' | 'source';

export interface Property {
  id: string;
  kind: PropertyKind;
  isRented?: boolean;
  name: string;
  building: string;
  monthlyRent: number;
  tenantName: string;
  createdAt: string;
}

export interface UtilitiesPaid {
  electric: boolean;
  water: boolean;
  gas: boolean;
  internet: boolean;
  trash: boolean;
}

export interface MonthlyExpense {
  id: string;
  topic: string;
  body: string;
  amount: number;
  category?: string;
}

export interface MonthlyRecord {
  id: string;
  propertyId: string;
  year: number;
  month: number;
  rentPaid: boolean;
  rentIncomeAmount?: number;
  income: number;
  utilities: UtilitiesPaid;
  expenses: MonthlyExpense[];
}

export interface PropertyNote {
  id: string;
  propertyId: string;
  topic: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyTask {
  id: string;
  propertyId: string | null;
  taskGroupId?: string;
  topic: string;
  body: string;
  deadline: string;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
}

export interface TaskGroup {
  id: string;
  name: string;
  createdAt: string;
}

export interface MonthInfo {
  year: number;
  month: number;
  key: string;
  label: string;
}

export type LedgerType = 'income' | 'expense';

export interface LedgerEntry {
  id: string;
  type: LedgerType;
  amount: number;
  description: string;
  year: number;
  month: number;
  propertyId: string | null;
  category?: string;
  createdAt: string;
}

export type PeriodMode = 'month' | 'year';

export interface Category {
  id: string;
  name: string;
  type: LedgerType;
  color: string;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  body: string;
  completed: boolean;
  date: string;
  allDay: boolean;
  startTime: string | null;
  endTime: string | null;
  propertyId: string | null;
  createdAt: string;
}

export type CalendarViewMode = 'day' | 'week' | 'month' | 'year';
