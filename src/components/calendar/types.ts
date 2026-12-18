import type { CalendarEvent, Property, PropertyTask } from '../../types';
import { colorForIndex } from '../../utils/chartColors';

export interface CalendarTaskItem {
  task: PropertyTask;
  propertyId: string | null;
}

export interface DayContent {
  events: CalendarEvent[];
  tasks: CalendarTaskItem[];
}

export const EMPTY_DAY: DayContent = { events: [], tasks: [] };
export const GENERAL_COLOR = '#7a9a72';
export const TASK_COLOR = '#c47a6a';

export function buildPropertyColorMap(properties: Property[]): Record<string, string> {
  const map: Record<string, string> = {};
  properties.forEach((p, i) => {
    map[p.id] = colorForIndex(i);
  });
  return map;
}

export function colorForEvent(
  propertyColorMap: Record<string, string>,
  propertyId: string | null,
): string {
  if (!propertyId) return GENERAL_COLOR;
  return propertyColorMap[propertyId] ?? GENERAL_COLOR;
}
