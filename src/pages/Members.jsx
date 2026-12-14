import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { deleteMember, listMembers, saveMember } from '../services/memberService.js';
import { listMinistries } from '../services/ministryService.js';
import Avatar from '../components/Avatar.jsx';
import Feedback from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import MemberForm from '../components/MemberForm.jsx';
import Modal from '../components/Modal.jsx';

export default function Members() {
  const { profile } = useAuth();
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const { data, error, busy, act } = useAsync(async () => {
    const [members, ministries] = await Promise.all([listMembers(), listMinistries()]);
    return { members, ministries };
  }, []);

  const save = async (form) => {
    if (await act(() => saveMember(form))) setEditing(null);
  };
  const remove = async (member) => {
    if (member.id === profile.id) return window.alert('Você não pode excluir o seu próprio cadastro.');
    if (!window.confirm(`Excluir ${member.name}?`)) return;
    if (await act(() => deleteMember(member.id))) setEditing(null);
  };

  const roles = data?.ministries.flatMap((m) => m.roles.map((r) => ({ ...r, color: m.color, ministry: m.name }))) ?? [];

  const found = data?.members.filter((m) => m.name.toLowerCase().includes(search.toLowerCase())) ?? [];

  return (
    <>
      <PageHeader eyebrow="Sua comunidade" title="Membros" subtitle="Pessoas e funções da equipe da igreja.">
        <button onClick={() => setEditing({})}><Plus size={18} /> Novo membro</button>
      </PageHeader>
      <Feedback error={!editing && error} loading={!data} />
      {data && (
        <section className="card">
          <div className="row between">
            <h2>Todos os membros</h2>
            <small className="muted">{found.length} pessoas</small>
          </div>
          <input type="search" placeholder="Buscar por nome" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Buscar por nome" />
          {found.map((m) => (
            <button key={m.id} className="member" onClick={() => setEditing(m)}>
              <Avatar name={m.name} />
              <span className="grow">
                <strong>{m.name}{!m.active && ' (inativo)'}</strong>
                <small>{m.phone}</small>
              </span>
              <span className="member-roles">
                {roles.filter((r) => m.roleIds.includes(r.id)).map((r) => (
                  <small key={r.id}><i className="dot" style={{ background: r.color }} />{r.ministry} · {r.name}</small>
                ))}
              </span>
            </button>
          ))}
        </section>
      )}
      {editing && data && (
        <Modal title={editing.id ? 'Editar membro' : 'Novo membro'} onClose={() => setEditing(null)}>
          <MemberForm member={editing} ministries={data.ministries} busy={busy} error={error} onSave={save} onDelete={remove} />
        </Modal>
      )}
    </>
  );
}
