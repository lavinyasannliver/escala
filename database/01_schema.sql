-- 1) Tabelas. Rode no SQL Editor do Supabase, antes dos outros arquivos.
create table ministries (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  color text not null default '#6d5dfc',
  kind text not null default 'geral' check (kind in ('geral','louvor','pregacao'))
);

create table roles (
  id uuid primary key default gen_random_uuid(),
  ministry_id uuid not null references ministries(id) on delete cascade,
  name text not null,
  quantity int not null default 1 check (quantity between 1 and 10),
  position int not null default 0,
  unique (ministry_id, name)
);

-- Pares de funções que a MESMA pessoa pode exercer no mesmo culto
create table role_compatibility (
  role_a uuid not null references roles(id) on delete cascade,
  role_b uuid not null references roles(id) on delete cascade,
  primary key (role_a, role_b),
  check (role_a < role_b)
);

create table profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  access text not null default 'member' check (access in ('admin','leader','member')),
  active boolean not null default true
);

-- Contatos ficam separados: só admin, líderes e a própria pessoa enxergam
create table profile_contacts (
  profile_id uuid primary key references profiles(id) on delete cascade,
  email text not null unique check (email = lower(email)),
  phone text
);

create table member_roles (
  profile_id uuid not null references profiles(id) on delete cascade,
  role_id uuid not null references roles(id) on delete cascade,
  primary key (profile_id, role_id)
);

create table ministry_leaders (
  profile_id uuid not null references profiles(id) on delete cascade,
  ministry_id uuid not null references ministries(id) on delete cascade,
  primary key (profile_id, ministry_id)
);

-- Cultos fixos da semana (0 = domingo ... 6 = sábado)
create table service_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  weekday int not null check (weekday between 0 and 6),
  start_time time not null,
  duration_min int not null default 120 check (duration_min > 0)
);

-- Cada culto no calendário (gerado de um culto fixo ou evento especial)
create table events (
  id uuid primary key default gen_random_uuid(),
  template_id uuid references service_templates(id) on delete set null,
  name text not null,
  date date not null,
  start_time time not null,
  duration_min int not null default 120 check (duration_min > 0),
  sermon_theme text,
  bible_text text,
  unique (template_id, date)
);

create table assignments (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  role_id uuid not null references roles(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','confirmed','declined')),
  decline_reason text,
  unique (event_id, role_id, profile_id)
);

create table unavailability (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  date date not null,
  reason text,
  unique (profile_id, date)
);

create table songs (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  title text not null,
  song_key text,
  link text check (link is null or link ~* '^https?://'),
  position int not null default 0
);

create index on events (date);
create index on assignments (event_id);
