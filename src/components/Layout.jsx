import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Ban, CalendarCheck, CalendarDays, Church, ListMusic, LogOut, Menu, UserCheck, Users,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.jsx';
import { signOut } from '../services/authService.js';
import { isDemo, exitDemo } from '../services/supabaseClient.js';
import { listMinistries } from '../services/ministryService.js';
import { listMembers } from '../services/memberService.js';
import Avatar from './Avatar.jsx';
import Brand from './Brand.jsx';

const ACCESS = { admin: 'Administração', leader: 'Liderança', member: 'Membro' };

export default function Layout() {
  const { profile, isAdmin } = useAuth();
  const { pathname } = useLocation();
  const [more, setMore] = useState(false);
  const [info, setInfo] = useState({ ministries: [], members: 0 });

  useEffect(() => {
    setMore(false);
    Promise.all([listMinistries(), listMembers()])
      .then(([ministries, members]) => setInfo({ ministries, members: members.length }))
      .catch(() => {}); // o menu funciona mesmo sem os contadores
  }, [pathname]);

  const links = [
    { to: '/', icon: CalendarDays, label: 'Escalas' },
    { to: '/minhas', icon: UserCheck, label: 'Minhas' },
    { to: '/calendario', icon: CalendarCheck, label: 'Calendário' },
    { to: '/indisponibilidade', icon: Ban, label: 'Ausências' },
    ...(isAdmin ? [
      { to: '/membros', icon: Users, label: 'Membros', count: info.members, extra: true },
      { to: '/ministerios', icon: ListMusic, label: 'Ministérios', extra: true },
      { to: '/cultos', icon: Church, label: 'Cultos', extra: true },
    ] : []),
  ];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sidebar-brand"><Brand subtitle="comunidade da fé" /></div>
        <p className="menu-title">Menu principal</p>
        <nav className={more ? 'nav open' : 'nav'}>
          {links.map(({ to, icon: Icon, label, count, extra }) => (
            <NavLink key={to} to={to} end={to === '/'} className={extra ? 'extra' : undefined}>
              <Icon size={22} aria-hidden="true" />
              <span>{label}</span>
              {count > 0 && <b>{count}</b>}
            </NavLink>
          ))}
          {isAdmin && (
            <button className="more" onClick={() => setMore(!more)} aria-expanded={more}>
              <Menu size={22} aria-hidden="true" />
              <span>Mais</span>
            </button>
          )}
        </nav>
        <div className="sidebar-ministries">
          <p className="menu-title">Ministérios</p>
          {info.ministries.map((m) => (
            <p key={m.id}><i className="dot" style={{ background: m.color }} />{m.name}</p>
          ))}
        </div>
        <div className="sidebar-user">
          <Avatar name={profile.name} />
          <span className="grow">
            <strong>{profile.name}</strong>
            <small>{ACCESS[profile.access]}</small>
          </span>
          <button className="ghost" onClick={() => signOut()} aria-label="Sair"><LogOut size={18} /></button>
        </div>
      </aside>

      <div className="content">
        <header className="topbar">
          <span className="topbar-brand"><Brand /></span>
          {isDemo && <span className="pill">● Demonstração</span>}
          <Avatar name={profile.name} />
          <button className="ghost topbar-exit" onClick={() => signOut()} aria-label="Sair"><LogOut size={18} /></button>
        </header>
        <main className="container">
          {isDemo && (
            <div className="demo-banner">
              <span>
                <strong>Dados de exemplo</strong>
                <small>As alterações feitas aqui são temporárias e não serão salvas.</small>
              </span>
              <button className="link" onClick={exitDemo}>Sair da demonstração</button>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
