import { useState } from 'react';

export default function SermonForm({ event, canEdit, busy, onSave }) {
  const [theme, setTheme] = useState(event.sermon_theme ?? '');
  const [text, setText] = useState(event.bible_text ?? '');

  return (
    <section className="card">
      <h3>📖 Pregação</h3>
      {canEdit ? (
        <form onSubmit={(e) => { e.preventDefault(); onSave(theme, text); }}>
          <label>Tema<input value={theme} onChange={(e) => setTheme(e.target.value)} /></label>
          <label>Texto bíblico<input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ex.: João 3:16" /></label>
          <button disabled={busy}>Salvar</button>
        </form>
      ) : (
        <p>{theme || 'Tema a definir'}{text && ` — ${text}`}</p>
      )}
    </section>
  );
}
