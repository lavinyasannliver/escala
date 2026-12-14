import { useState } from 'react';
import { useAsync } from '../hooks/useAsync.js';
import { listSongs, addSong, removeSong } from '../services/songService.js';
import Feedback from './Feedback.jsx';

const EMPTY = { title: '', song_key: '', link: '' };

export default function SongList({ eventId, canEdit, onChange }) {
  const [form, setForm] = useState(EMPTY);
  const { data: songs, error, busy, act } = useAsync(async () => {
    const result = await listSongs(eventId);
    onChange(result);
    return result;
  }, [eventId]);

  const field = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault();
    const position = Math.max(0, ...songs.map((s) => s.position)) + 1;
    const ok = await act(() => addSong({ ...form, link: form.link || null, event_id: eventId, position }));
    if (ok) setForm(EMPTY);
  };

  return (
    <section className="card">
      <h3>🎵 Músicas</h3>
      <Feedback error={error} loading={!songs} />
      {songs?.length === 0 && <p className="muted">Nenhuma música cadastrada.</p>}
      <ol>
        {songs?.map((s) => (
          <li key={s.id}>
            {s.title} {s.song_key && <span className="badge">Tom {s.song_key}</span>}{' '}
            {s.link && <a href={s.link} target="_blank" rel="noreferrer">Cifra/vídeo</a>}
            {canEdit && <button className="link" disabled={busy} onClick={() => act(() => removeSong(s.id))}>remover</button>}
          </li>
        ))}
      </ol>
      {canEdit && songs && (
        <form onSubmit={submit}>
          <label>Música<input {...field('title')} required /></label>
          <label>Tom<input {...field('song_key')} maxLength={6} /></label>
          <label>Link da cifra ou vídeo<input type="url" {...field('link')} placeholder="https://" /></label>
          <button disabled={busy}>Adicionar música</button>
        </form>
      )}
    </section>
  );
}
