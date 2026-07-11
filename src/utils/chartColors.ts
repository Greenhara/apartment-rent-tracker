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
