// Imita o pedaço do Supabase que o app usa, para a demonstração funcionar sem banco.
import { createDemoData } from './demoData.js';
import { monthRange, toISO, fromISO } from '../utils/dates.js';

export function createDemoClient(active) {
  const db = createDemoData();
  const newId = () => crypto.randomUUID();
  const copy = (value) => structuredClone(value);
  const pick = (table, key, value) => db[table].filter((row) => row[key] === value);

  // Relações que o app pede junto com cada tabela
  const embed = {
    profiles: (p) => ({
      ...p,
      member_roles: pick('member_roles', 'profile_id', p.id),
      profile_contacts: pick('profile_contacts', 'profile_id', p.id)[0],
      ministry_leaders: pick('ministry_leaders', 'profile_id', p.id),
    }),
    ministries: (m) => ({ ...m, roles: pick('roles', 'ministry_id', m.id) }),
    assignments: (a) => ({ ...a, events: pick('events', 'id', a.event_id)[0] }),
  };

  // Apaga também o que depende do registro
  function cascade() {
    const has = (table, id) => db[table].some((row) => row.id === id);
    db.roles = db.roles.filter((r) => has('ministries', r.ministry_id));
    db.member_roles = db.member_roles.filter((r) => has('roles', r.role_id) && has('profiles', r.profile_id));
    db.assignments = db.assignments.filter((a) =>
      has('roles', a.role_id) && has('profiles', a.profile_id) && has('events', a.event_id));
    db.role_compatibility = db.role_compatibility.filter((c) => has('roles', c.role_a) && has('roles', c.role_b));
    db.songs = db.songs.filter((s) => has('events', s.event_id));
  }

  function from(table) {
    const filters = [];
    const orders = [];
    let operation = 'select';
    let payload;
    let single = false;
    const read = (row, path) => path.split('.').reduce((value, key) => value?.[key], row);
    const where = (test) => { filters.push(test); return query; };
    const matches = (row) => filters.every((test) => test(row));

    function execute() {
      if (operation === 'insert') {
        db[table].push(...[payload].flat().map((row) => ({
          id: newId(), ...(table === 'assignments' && { status: 'pending' }), ...row,
        })));
        return null;
      }
      if (operation === 'update') {
        db[table].filter(matches).forEach((row) => Object.assign(row, payload));
        return null;
      }
      if (operation === 'delete') {
        db[table] = db[table].filter((row) => !matches(row));
        cascade();
        return null;
      }
      const rows = db[table].map(embed[table] ?? ((row) => row)).filter(matches);
      rows.sort((a, b) => orders.reduce((result, key) =>
        result || String(a[key]).localeCompare(String(b[key]), 'pt-BR', { numeric: true }), 0));
      return copy(single ? rows[0] ?? null : rows);
    }

    const query = {
      select: () => query,
      insert: (data) => { operation = 'insert'; payload = data; return query; },
      update: (data) => { operation = 'update'; payload = data; return query; },
      delete: () => { operation = 'delete'; return query; },
      eq: (path, value) => where((row) => read(row, path) === value),
      gte: (path, value) => where((row) => read(row, path) >= value),
      lte: (path, value) => where((row) => read(row, path) <= value),
      in: (path, values) => where((row) => values.includes(read(row, path))),
      match: (values) => where((row) => Object.entries(values).every(([k, v]) => row[k] === v)),
      order: (key) => { orders.push(key); return query; },
      single: () => { single = true; return query; },
      maybeSingle: () => { single = true; return query; },
      then: (resolve, reject) => Promise.resolve({ data: execute(), error: null }).then(resolve, reject),
    };
    return query;
  }

  const procedures = {
    save_member(p) {
      const id = p.p_id ?? newId();
      const profile = { id, name: p.p_name, access: p.p_access, active: p.p_active };
      const current = db.profiles.find((row) => row.id === id);
      if (current) Object.assign(current, profile);
      else db.profiles.push(profile);
      db.profile_contacts = db.profile_contacts.filter((c) => c.profile_id !== id);
      db.profile_contacts.push({ profile_id: id, email: p.p_email, phone: p.p_phone });
      db.member_roles = db.member_roles.filter((r) => r.profile_id !== id);
      db.member_roles.push(...p.p_roles.map((role_id) => ({ profile_id: id, role_id })));
      db.ministry_leaders = db.ministry_leaders.filter((l) => l.profile_id !== id);
      db.ministry_leaders.push(...p.p_ministries.map((ministry_id) => ({ profile_id: id, ministry_id })));
    },
    respond_assignment({ p_id, p_status, p_reason }) {
      Object.assign(db.assignments.find((a) => a.id === p_id), { status: p_status, decline_reason: p_reason });
    },
    save_sermon({ p_event, p_theme, p_text }) {
      Object.assign(db.events.find((e) => e.id === p_event), { sermon_theme: p_theme, bible_text: p_text });
    },
    create_month_events({ p_month }) {
      const range = monthRange(p_month.slice(0, 7));
      for (let day = fromISO(range.from); toISO(day) <= range.to; day.setDate(day.getDate() + 1)) {
        const date = toISO(day);
        db.service_templates
          .filter((t) => t.weekday === day.getDay())
          .filter((t) => !db.events.some((e) => e.template_id === t.id && e.date === date))
          .forEach((t) => db.events.push({
            id: newId(), template_id: t.id, name: t.name, date,
            start_time: t.start_time, duration_min: t.duration_min,
          }));
      }
    },
  };

  const session = active ? { user: { id: 'demo' } } : null;

  return {
    from,
    rpc: async (name, args) => { procedures[name](args); return { data: null, error: null }; },
    auth: {
      onAuthStateChange(callback) {
        setTimeout(() => callback('INITIAL_SESSION', session));
        return { data: { subscription: { unsubscribe() {} } } };
      },
    },
  };
}
