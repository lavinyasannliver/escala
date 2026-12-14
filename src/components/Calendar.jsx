import { fromISO, monthRange, today, WEEKDAYS } from '../utils/dates.js';

export default function Calendar({ month, events, colorsFor, selected, onSelect }) {
  const start = fromISO(month).getDay();
  const total = Number(monthRange(month).to.slice(8));
  const days = Array.from({ length: total }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);

  return (
    <div className="calendar">
      {WEEKDAYS.map((d) => <small key={d}>{d.slice(0, 3)}</small>)}
      {Array.from({ length: start }, (_, i) => <span key={`blank${i}`} />)}
      {days.map((date) => {
        const dayEvents = events.filter((e) => e.date === date);
        const colors = [...new Set(dayEvents.flatMap(colorsFor))];
        const classes = ['day', dayEvents.length && 'has', date === today() && 'today', date === selected && 'selected'];
        return (
          <button
            key={date}
            className={classes.filter(Boolean).join(' ')}
            onClick={() => onSelect(date === selected ? null : date)}
            aria-label={`Dia ${Number(date.slice(8))}, ${dayEvents.length} culto(s)`}
          >
            {Number(date.slice(8))}
            <span className="dots">
              {colors.map((c) => <i key={c} style={{ background: c }} />)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
