// Dados fictícios do modo demonstração (ficam só na memória do navegador).
import { today, toISO, fromISO } from '../utils/dates.js';

const ministries = [
  { id: 'louvor', name: 'Louvor', color: '#7c66c4', kind: 'louvor' },
  { id: 'som', name: 'Som e mídia', color: '#268a84', kind: 'geral' },
  { id: 'pregacao', name: 'Pregação', color: '#c07a45', kind: 'pregacao' },
];

const role = (id, ministry_id, name, position, quantity = 1) => ({ id, ministry_id, name, position, quantity });
const roles = [
  role('ministro', 'louvor', 'Ministro', 1), role('back', 'louvor', 'Back vocal', 2),
  role('violao', 'louvor', 'Violão', 3), role('guitarra', 'louvor', 'Guitarra', 4),
  role('baixo', 'louvor', 'Baixo', 5), role('teclado', 'louvor', 'Teclado', 6),
  role('bateria', 'louvor', 'Bateria', 7),
  role('som-op', 'som', 'Operador de som', 1), role('projecao', 'som', 'Projeção', 2),
  role('transmissao', 'som', 'Transmissão', 3),
  role('pregador', 'pregacao', 'Pregador', 1), role('dirigente', 'pregacao', 'Dirigente do culto', 2),
];

const people = [
  ['demo', 'Mariana Costa', '(11) 99912-3456', 'admin', ['ministro', 'back']],
  ['rafael', 'Rafael Oliveira', '(11) 98876-5432', 'member', ['violao', 'guitarra']],
  ['ana', 'Ana Paula Santos', '(11) 97765-4321', 'member', ['projecao', 'transmissao']],
  ['lucas', 'Lucas Ferreira', '(11) 96654-3210', 'member', ['pregador', 'dirigente']],
  ['pedro', 'Pedro Almeida', '(11) 95543-2109', 'member', ['bateria', 'baixo']],
  ['julia', 'Júlia Ramos', '(11) 94432-1098', 'member', ['teclado', 'back']],
  ['bruno', 'Bruno Lima', '(11) 93321-0987', 'member', ['som-op', 'transmissao']],
];

/** Próximos domingos e quartas, a partir de hoje. */
function upcomingEvents() {
  const events = [];
  const day = fromISO(today());
  while (events.length < 8) {
    const weekday = day.getDay();
    if (weekday === 0 || weekday === 3) {
      events.push({
        id: `culto-${events.length + 1}`,
        template_id: weekday === 0 ? 'domingo' : 'quarta',
        name: weekday === 0 ? 'Domingo à noite' : 'Culto de quarta',
        date: toISO(day),
        start_time: weekday === 0 ? '19:00:00' : '19:30:00',
        duration_min: weekday === 0 ? 120 : 90,
        sermon_theme: null,
        bible_text: null,
      });
    }
    day.setDate(day.getDate() + 1);
  }
  return events;
}

export function createDemoData() {
  const events = upcomingEvents();
  const assign = (id, role_id, profile_id) =>
    ({ id, event_id: events[0].id, role_id, profile_id, status: 'pending', decline_reason: null });

  return {
    ministries,
    roles,
    events,
    profiles: people.map(([id, name, , access]) => ({ id, user_id: id, name, access, active: true })),
    profile_contacts: people.map(([id, , phone]) => ({ profile_id: id, phone, email: `${id}@exemplo.com` })),
    member_roles: people.flatMap(([id, , , , list]) => list.map((role_id) => ({ profile_id: id, role_id }))),
    ministry_leaders: [],
    role_compatibility: [{ role_a: 'ministro', role_b: 'violao' }],
    service_templates: [
      { id: 'domingo', name: 'Domingo à noite', weekday: 0, start_time: '19:00:00', duration_min: 120 },
      { id: 'quarta', name: 'Culto de quarta', weekday: 3, start_time: '19:30:00', duration_min: 90 },
    ],
    assignments: [assign('a1', 'ministro', 'demo'), assign('a2', 'violao', 'rafael'), assign('a3', 'projecao', 'ana')],
    unavailability: [],
    songs: [],
  };
}
