import { HOUR_HEIGHT, HOURS, formatHourLabel } from '../../utils/calendarLayout';

export default function HourGutter() {
  return (
    <div className="w-12 shrink-0 text-right">
      {HOURS.map((h) => (
        <div key={h} style={{ height: HOUR_HEIGHT }} className="pr-2 text-[10px] text-app-text-muted">
          {h === 0 ? '' : formatHourLabel(h)}
        </div>
      ))}
    </div>
  );
}
