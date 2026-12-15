import { useState } from 'react';

const EMPTY = { name: '', email: '', phone: '', access: 'member', active: true, roleIds: [], leaderOf: [] };

export default function MemberForm({ member, ministries, busy, error, onSave, onDelete }) {
  const [form, setForm] = useState(member.id ? member : EMPTY);
  const set = (name, value) => setForm({ ...form, [name]: value });
  const toggle = (list, id) =>
    set(list, form[list].includes(id) ? form[list].filter((x) => x !== id) : [...form[list], id]);

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form); }}>
      <label>Nome<input value={form.name} onChange={(e) => set('name', e.target.value)} required /></label>
      <label>E-mail<input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required /></label>
      <label>Telefone<input type="tel" value={form.phone ?? ''} onChange={(e) => set('phone', e.target.value)} /></label>
      <label>
        Perfil de acesso
        <select value={form.access} onChange={(e) => set('access', e.target.value)}>
          <option value="member">Membro</option>
          <option value="leader">Líder</option>
          <option value="admin">Administrador</option>
        </select>
      </label>
      <label className="check">
        <input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} /> Ativo
      </label>

      {ministries.map((m) => (
        <fieldset key={m.id} style={{ borderColor: m.color }}>
          <legend style={{ color: m.color }}>{m.name}</legend>
          {m.roles.map((r) => (
            <label key={r.id} className="check">
              <input type="checkbox" checked={form.roleIds.includes(r.id)} onChange={() => toggle('roleIds', r.id)} />
              {r.name}
            </label>
          ))}
          {form.access === 'leader' && (
            <label className="check">
              <input type="checkbox" checked={form.leaderOf.includes(m.id)} onChange={() => toggle('leaderOf', m.id)} />
              <strong>Lidera este ministério</strong>
            </label>
          )}
        </fieldset>
      ))}

      {error && <p className="alert error">{error}</p>}
      <div className="row between">
        <button disabled={busy}>Salvar</button>
        {form.id && <button type="button" className="danger" disabled={busy} onClick={() => onDelete(form)}>Excluir</button>}
      </div>
    </form>
  );
}
