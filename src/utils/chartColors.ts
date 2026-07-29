export const COLORS = [
  '#7a8f76',
  '#a3b5a0',
  '#8a9687',
  '#c4a86a',
  '#7a9a72',
  '#6b5e4f',
  '#c47a6a',
  '#5c7cfa',
];

export function colorForIndex(index: number): string {
  return COLORS[index % COLORS.length];
}

export const EXPENSE_COLORS = [
  '#c47a6a',
  '#b56a5a',
  '#c4926a',
  '#a3653f',
  '#8f5a4e',
  '#c4a86a',
  '#9c6b52',
  '#d08770',
];

export function expenseColorForIndex(index: number): string {
  return EXPENSE_COLORS[index % EXPENSE_COLORS.length];
}
