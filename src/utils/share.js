import { formatDate, formatTime } from './dates.js';

/** Linhas [ministério, função, nomes] de um culto. */
export function scheduleRows(event, { assignments, members, ministries }) {
  return ministries.flatMap((ministry) =>
    ministry.roles.flatMap((role) => {
      const names = assignments
        .filter((a) => a.event_id === event.id && a.role_id === role.id && a.status !== 'declined')
        .map((a) => members.find((m) => m.id === a.profile_id)?.name)
        .filter(Boolean);
      return names.length ? [[ministry.name, role.name, names.join(', ')]] : [];
    }));
}

export function scheduleText(event, data, songs = []) {
  const lines = [`*${event.name}*`, `${formatDate(event.date)} às ${formatTime(event.start_time)}`];
  let current = '';
  for (const [ministry, role, names] of scheduleRows(event, data)) {
    if (ministry !== current) {
      lines.push('', `*${ministry}*`);
      current = ministry;
    }
    lines.push(`${role}: ${names}`);
  }
  if (songs.length) {
    lines.push('', '*Músicas*');
    songs.forEach((s, i) =>
      lines.push(`${i + 1}. ${s.title}${s.song_key ? ` (${s.song_key})` : ''}${s.link ? ` - ${s.link}` : ''}`));
  }
  if (event.sermon_theme || event.bible_text) {
    lines.push('', '*Mensagem*', [event.sermon_theme, event.bible_text].filter(Boolean).join(' - '));
  }
  return lines.join('\n');
}

export const shareWhatsApp = (text) =>
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
