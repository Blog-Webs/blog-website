import { useMemo, useState } from 'react';
import { addDays, formatShortDate, getLocalDateKey, DEFAULT_TIMEZONE } from '../../data/dateUtils';

const LEVEL_STYLES = [
  { background: 'var(--fill)', opacity: 1 },
  { background: 'var(--green)', opacity: 0.28 },
  { background: 'var(--green)', opacity: 0.52 },
  { background: 'var(--green)', opacity: 0.76 },
  { background: 'var(--green)', opacity: 1 },
];

function getIntensity(minutes) {
  if (!minutes || minutes <= 0) return 0;
  if (minutes < 15) return 1;
  if (minutes < 35) return 2;
  if (minutes < 60) return 3;
  return 4;
}

export function Heatmap({
  minutesByDay = {},
  weeks = 26,
  timeZone = DEFAULT_TIMEZONE,
  onSelectDay,
}) {
  const [hovered, setHovered] = useState(null);

  const grid = useMemo(() => {
    const today = getLocalDateKey(new Date(), timeZone);
    const totalDays = weeks * 7;
    const cells = [];
    for (let i = totalDays - 1; i >= 0; i--) {
      const date = addDays(today, -i);
      const mins = minutesByDay[date] || 0;
      cells.push({ date, mins, level: getIntensity(mins) });
    }
    const cols = [];
    for (let w = 0; w < weeks; w++) {
      cols.push(cells.slice(w * 7, w * 7 + 7));
    }
    return cols;
  }, [minutesByDay, weeks, timeZone]);

  return (
    <div className="relative">
      <div className="overflow-x-auto ms-scroll pb-2">
        <div className="inline-flex gap-[4px] min-w-max">
          {grid.map((col, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-[4px]">
              {col.map((cell) => (
                <button
                  key={cell.date}
                  type="button"
                  onMouseEnter={() => setHovered(cell)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(cell)}
                  onBlur={() => setHovered(null)}
                  onClick={() => onSelectDay?.(cell.date)}
                  aria-label={`${formatShortDate(cell.date)}: ${cell.mins} minutes`}
                  className="w-[12px] h-[12px] rounded-[3px] cursor-pointer transition-transform hover:scale-125"
                  style={LEVEL_STYLES[cell.level]}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Footer legend + live glass tooltip */}
      <div className="flex items-center justify-between gap-4 mt-2 min-h-[26px]">
        <div className="text-[12px] ms-tabular" style={{ color: 'var(--text-secondary)' }}>
          {hovered ? (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ms-glass"
              style={{ color: 'var(--text)' }}
            >
              <strong>{formatShortDate(hovered.date)}</strong>
              <span>· {hovered.mins} min</span>
            </span>
          ) : (
            <span>Hover or tap a square to inspect daily study time</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
          <span>Less</span>
          {LEVEL_STYLES.map((st, idx) => (
            <span key={idx} className="w-[10px] h-[10px] rounded-[2px]" style={st} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

export default Heatmap;
