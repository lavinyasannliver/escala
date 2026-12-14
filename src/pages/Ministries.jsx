import { useAsync } from '../hooks/useAsync.js';
import * as service from '../services/ministryService.js';
import Feedback from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';

const KINDS = [['geral', 'Comum'], ['louvor', 'Louvor (com músicas)'], ['pregacao', 'Pregação (com tema e texto)']];

function KindSelect({ value = 'geral' }) {
  return (
    <select name="kind" defaultValue={value} aria-label="Tipo de ministério">
      {KINDS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  );
}

export default function Ministries() {
  const { data, error, busy, act } = useAsync(async () => {
    const [ministries, compatibility] = await Promise.all([service.listMinistries(), service.listCompatibility()]);
    return { ministries, compatibility };
  }, []);

  if (!data) return <Feedback error={error} loading />;
  const roles = data.ministries.flatMap((m) => m.roles);
  const roleName = (id) => roles.find((r) => r.id === id)?.name;

  // Envia um formulário e o limpa quando der certo
  const submit = (build) => async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (await act(() => build(values))) form.reset();
  };

  const confirmDelete = (label, action) => {
    if (window.confirm(`Excluir ${label}? As escalas ligadas também serão apagadas.`)) act(action);
  };

  return (
    <>
      <PageHeader eyebrow="Organização" title="Ministérios e funções" subtitle="Cada ministério tem sua cor e suas vagas." />
      <Feedback error={error} />

      {data.ministries.map((m) => (
        <section key={m.id} className="card stripe" style={{ borderColor: m.color }}>
          <form key={`${m.name}${m.color}${m.kind}`} className="row" onSubmit={(e) => {
            e.preventDefault();
            const values = Object.fromEntries(new FormData(e.currentTarget));
            act(() => service.saveMinistry({ id: m.id, ...values }));
          }}>
            <input name="name" defaultValue={m.name} required aria-label="Nome do ministério" />
            <input type="color" name="color" defaultValue={m.color} aria-label="Cor" />
            <KindSelect value={m.kind} />
            <button className="ghost" disabled={busy}>Salvar</button>
            <button type="button" className="danger" disabled={busy}
              onClick={() => confirmDelete(m.name, () => service.deleteMinistry(m.id))}>Excluir</button>
          </form>

          {m.roles.map((r) => (
            <form key={`${r.id}${r.name}${r.quantity}`} className="role-row" onSubmit={(e) => {
              e.preventDefault();
              const values = Object.fromEntries(new FormData(e.currentTarget));
              act(() => service.saveRole({ id: r.id, name: values.name, quantity: Number(values.quantity) }));
            }}>
              <input name="name" defaultValue={r.name} required aria-label="Função" />
              <input name="quantity" type="number" min="1" max="10" defaultValue={r.quantity} className="small" aria-label="Vagas" />
              <button className="ghost" disabled={busy}>Salvar</button>
              <button type="button" className="ghost" disabled={busy} aria-label={`Excluir ${r.name}`}
                onClick={() => confirmDelete(r.name, () => service.deleteRole(r.id))}>✕</button>
            </form>
          ))}

          <form className="row" onSubmit={submit((v) => service.saveRole({
            ministry_id: m.id, name: v.name, quantity: 1, position: m.roles.length + 1,
          }))}>
            <input name="name" placeholder="Nova função" required />
            <button disabled={busy}>Adicionar</button>
          </form>
        </section>
      ))}

      <form className="card row" onSubmit={submit((v) => service.saveMinistry(v))}>
        <input name="name" placeholder="Novo ministério" required />
        <input type="color" name="color" defaultValue="#0f766e" aria-label="Cor" />
        <KindSelect />
        <button disabled={busy}>Criar</button>
      </form>

      <section className="card">
        <h3>Funções que podem ser acumuladas</h3>
        <p className="muted">A mesma pessoa pode exercer as duas no mesmo culto sem gerar conflito.</p>
        {data.compatibility.map((c) => (
          <div key={c.role_a + c.role_b} className="row between">
            <span>{roleName(c.role_a)} + {roleName(c.role_b)}</span>
            <button className="ghost" disabled={busy} aria-label="Remover"
              onClick={() => act(() => service.removeCompatibility(c.role_a, c.role_b))}>✕</button>
          </div>
        ))}
        <form className="row" onSubmit={submit((v) => {
          if (v.a === v.b) throw new Error('Escolha duas funções diferentes.');
          return service.addCompatibility(v.a, v.b);
        })}>
          {['a', 'b'].map((field) => (
            <select key={field} name={field} required aria-label="Função">
              <option value="">Função…</option>
              {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          ))}
          <button disabled={busy}>Permitir</button>
        </form>
      </section>
    </>
  );
}
