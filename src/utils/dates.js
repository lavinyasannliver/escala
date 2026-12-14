// Datas sempre como texto 'AAAA-MM-DD', para não mudar de dia por causa do fuso.
export const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

const pad = (n) => String(n).padStart(2, '0');
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (s) => {
  const [y, m, d = 1] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const today = () => toISO(new Date());
export const currentMonth = () => today().slice(0, 7);

export function addMonths(month, delta) {
  const d = fromISO(month);
  d.setMonth(d.getMonth() + delta);
  return toISO(d).slice(0, 7);
}

export function monthRange(month) {
  const first = fromISO(month);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  return { from: toISO(first), to: toISO(last) };
}

export const monthLabel = (month) =>
  fromISO(month).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

export const formatDate = (iso) =>
  fromISO(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' });

export const formatTime = (time) => time.slice(0, 5);
