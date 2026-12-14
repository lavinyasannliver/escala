import { addMonths, monthLabel } from '../utils/dates.js';

export default function MonthNav({ month, onChange }) {
  return (
    <div className="row between">
      <button className="ghost" onClick={() => onChange(addMonths(month, -1))} aria-label="Mês anterior">‹</button>
      <h2 className="capitalize">{monthLabel(month)}</h2>
      <button className="ghost" onClick={() => onChange(addMonths(month, 1))} aria-label="Próximo mês">›</button>
    </div>
  );
}
