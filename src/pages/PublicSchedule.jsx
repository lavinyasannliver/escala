import { Link } from 'react-router-dom';
import { LogIn, Send } from 'lucide-react';
import { useAsync } from '../hooks/useAsync.js';
import { getPublicSchedule } from '../services/publicService.js';
import { formatDate, formatTime, today } from '../utils/dates.js';
import { scheduleRows, scheduleText, shareWhatsApp } from '../utils/share.js';
import Brand from '../components/Brand.jsx';
import Feedback from '../components/Feedback.jsx';
import Footer from '../components/Footer.jsx';
import PageHeader from '../components/PageHeader.jsx';

/** Página inicial de quem não fez login: só leitura. */
export default function PublicSchedule() {
  const { data, error } = useAsync(() => getPublicSchedule(today()), []);

  return (
    <div className="public">
      <header className="public-top">
        <Brand />
        <Link className="button ghost" to="/entrar"><LogIn size={18} /> Área do líder</Link>
      </header>

      <main className="public-main">
        <PageHeader eyebrow="Servir juntos, com propósito" title="Próximas escalas" subtitle="Veja quem serve em cada culto." />
        <Feedback error={error} loading={!data} />
        {data && !data.events.length && <p className="card">Nenhum culto agendado por enquanto.</p>}
        {data?.events.map((event) => <PublicEvent key={event.id} event={event} data={data} />)}
      </main>

      <Footer />
    </div>
  );
}

function PublicEvent({ event, data }) {
  const rows = scheduleRows(event, data);
  const songs = data.songs.filter((s) => s.event_id === event.id);

  return (
    <article className="card">
      <h2>{event.name}</h2>
      <p className="muted capitalize">{formatDate(event.date)} às {formatTime(event.start_time)}</p>

      {!rows.length && <p>Escala em montagem.</p>}
      {data.ministries.map((ministry) => {
        const mine = rows.filter(([name]) => name === ministry.name);
        if (!mine.length) return null;
        return (
          <section key={ministry.id}>
            <h3><i className="dot" style={{ background: ministry.color }} />{ministry.name}</h3>
            {mine.map(([, role, names]) => (
              <div key={role} className="public-row"><span>{role}</span><strong>{names}</strong></div>
            ))}
          </section>
        );
      })}

      {songs.length > 0 && (
        <section>
          <h3>🎵 Músicas</h3>
          <ol>
            {songs.map((s) => (
              <li key={s.id}>
                {s.title} {s.song_key && <span className="badge">Tom {s.song_key}</span>}{' '}
                {s.link && <a href={s.link} target="_blank" rel="noreferrer">Cifra/vídeo</a>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {(event.sermon_theme || event.bible_text) && (
        <p>📖 {[event.sermon_theme, event.bible_text].filter(Boolean).join(' — ')}</p>
      )}

      <button className="ghost" onClick={() => shareWhatsApp(scheduleText(event, data, songs))}>
        <Send size={18} /> Compartilhar no WhatsApp
      </button>
    </article>
  );
}
