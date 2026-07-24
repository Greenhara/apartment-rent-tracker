export const HOUR_HEIGHT = 56;
export const HOURS = Array.from({ length: 24 }, (_, i) => i);

const SHORT_DATE = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const WEEKDAY_SHORT = new Intl.DateTimeFormat('en-US', { weekday: 'short' });

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function formatTime12h(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatHourLabel(hour: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12} ${period}`;
}

export function addDays(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

export function addMonths(date: Date, delta: number): Date {
  const monthIndex = date.getMonth() + delta;
  const targetYear = date.getFullYear() + Math.floor(monthIndex / 12);
  const targetMonth0 = ((monthIndex % 12) + 12) % 12;
  const day = Math.min(date.getDate(), daysInMonth(targetYear, targetMonth0 + 1));
  return new Date(targetYear, targetMonth0, day);
}

export function addYears(date: Date, delta: number): Date {
  const targetYear = date.getFullYear() + delta;
  const day = Math.min(date.getDate(), daysInMonth(targetYear, date.getMonth() + 1));
  return new Date(targetYear, date.getMonth(), day);
}

export function startOfWeek(date: Date): Date {
  return addDays(date, -date.getDay());
}

export function getWeekDays(date: Date): Date[] {
  const start = startOfWeek(date);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function formatDateRangeShort(start: Date, end: Date): string {
  const startLabel =
    start.getFullYear() === end.getFullYear()
      ? SHORT_DATE.format(start)
      : `${SHORT_DATE.format(start)}, ${start.getFullYear()}`;
  return `${startLabel} – ${SHORT_DATE.format(end)}, ${end.getFullYear()}`;
}

export function formatWeekdayDay(date: Date): string {
  return `${WEEKDAY_SHORT.format(date)} ${date.getDate()}`;
}

export interface TimedItem {
  id: string;
  startMin: number;
  endMin: number;
}

export function layoutDayEvents<T extends TimedItem>(items: T[]): (T & { offsetIndex: number })[] {
  const sorted = [...items].sort((a, b) => a.startMin - b.startMin);
  const open: { endMin: number }[] = [];
  return sorted.map((item) => {
    for (let i = open.length - 1; i >= 0; i--) {
      if (open[i].endMin <= item.startMin) open.splice(i, 1);
    }
    const offsetIndex = Math.min(open.length, 3);
    open.push({ endMin: item.endMin });
    return { ...item, offsetIndex };
  });
}
