-- 2) Funções, gatilhos e regras de acesso (RLS).

create or replace function my_profile_id() returns uuid
language sql stable security definer set search_path = public as
$$ select id from profiles where user_id = auth.uid() and active $$;

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where user_id = auth.uid() and active and access = 'admin') $$;

create or replace function leads_ministry(m uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select is_admin() or exists (
     select 1 from ministry_leaders l join profiles p on p.id = l.profile_id
     where p.user_id = auth.uid() and p.active and p.access = 'leader' and l.ministry_id = m) $$;

create or replace function leads_role(r uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from roles where id = r and leads_ministry(ministry_id)) $$;

create or replace function leads_kind(k text) returns boolean
language sql stable security definer set search_path = public as
$$ select is_admin() or exists (select 1 from ministries where kind = k and leads_ministry(id)) $$;

create or replace function is_any_leader() returns boolean
language sql stable security definer set search_path = public as
$$ select is_admin() or exists (select 1 from ministries where leads_ministry(id)) $$;

-- Liga o cadastro do membro à conta, somente depois do e-mail confirmado
create or replace function link_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.email_confirmed_at is not null then
    update profiles set user_id = new.id
     where user_id is null
       and id = (select profile_id from profile_contacts where email = lower(new.email));
  end if;
  return new;
end $$;

create trigger on_auth_user
after insert or update of email_confirmed_at on auth.users
for each row execute function link_user();

create or replace function link_contact() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update profiles set user_id = (
    select id from auth.users where lower(email) = new.email and email_confirmed_at is not null limit 1
  ) where id = new.profile_id;
  return new;
end $$;

create trigger on_contact
after insert or update of email on profile_contacts
for each row execute function link_contact();

-- Salva membro, contato, funções e lideranças de uma vez
create or replace function save_member(
  p_id uuid, p_name text, p_email text, p_phone text, p_access text,
  p_active boolean, p_roles uuid[], p_ministries uuid[]
) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid := p_id;
begin
  if not is_admin() then raise exception 'Apenas o administrador pode salvar membros'; end if;
  if p_id = my_profile_id() and (p_access <> 'admin' or not p_active) then
    raise exception 'Você não pode remover o seu próprio acesso de administrador';
  end if;
  if v_id is null then
    insert into profiles (name, access, active) values (p_name, p_access, p_active) returning id into v_id;
  else
    update profiles set name = p_name, access = p_access, active = p_active where id = v_id;
  end if;
  insert into profile_contacts (profile_id, email, phone)
    values (v_id, lower(trim(p_email)), p_phone)
    on conflict (profile_id) do update set email = excluded.email, phone = excluded.phone;
  delete from member_roles where profile_id = v_id;
  insert into member_roles select v_id, unnest(p_roles);
  delete from ministry_leaders where profile_id = v_id;
  if p_access = 'leader' then
    insert into ministry_leaders select v_id, unnest(p_ministries);
  end if;
  return v_id;
end $$;

-- Membro confirma ou recusa a própria escala
create or replace function respond_assignment(p_id uuid, p_status text, p_reason text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_status not in ('confirmed','declined') then raise exception 'Resposta inválida'; end if;
  update assignments set status = p_status,
    decline_reason = case when p_status = 'declined' then p_reason end
   where id = p_id and profile_id = my_profile_id();
  if not found then raise exception 'Escala não encontrada'; end if;
end $$;

create or replace function save_sermon(p_event uuid, p_theme text, p_text text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not leads_kind('pregacao') then raise exception 'Sem permissão'; end if;
  update events set sermon_theme = p_theme, bible_text = p_text where id = p_event;
end $$;

-- Cria no calendário os cultos fixos do mês (sem duplicar)
create or replace function create_month_events(p_month date)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_any_leader() then raise exception 'Sem permissão'; end if;
  insert into events (template_id, name, date, start_time, duration_min)
  select t.id, t.name, d::date, t.start_time, t.duration_min
    from generate_series(date_trunc('month', p_month::timestamp),
                         date_trunc('month', p_month::timestamp) + interval '1 month - 1 day',
                         interval '1 day') d
    join service_templates t on t.weekday = extract(dow from d)
  on conflict (template_id, date) do nothing;
end $$;

alter table ministries enable row level security;
alter table roles enable row level security;
alter table role_compatibility enable row level security;
alter table profiles enable row level security;
alter table profile_contacts enable row level security;
alter table member_roles enable row level security;
alter table ministry_leaders enable row level security;
alter table service_templates enable row level security;
alter table events enable row level security;
alter table assignments enable row level security;
alter table unavailability enable row level security;
alter table songs enable row level security;

-- Leitura: qualquer membro cadastrado
do $$
declare t text;
begin
  foreach t in array array['ministries','roles','role_compatibility','profiles','member_roles',
                           'ministry_leaders','service_templates','events','assignments','songs'] loop
    execute format('create policy "ler" on %I for select to authenticated using (my_profile_id() is not null)', t);
  end loop;
  foreach t in array array['ministries','roles','role_compatibility','profiles','profile_contacts',
                           'member_roles','ministry_leaders','service_templates','events'] loop
    execute format('create policy "admin" on %I for all to authenticated using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

create policy "ver contato" on profile_contacts for select to authenticated
  using (profile_id = my_profile_id() or is_any_leader());

create policy "lider escala" on assignments for all to authenticated
  using (leads_role(role_id)) with check (leads_role(role_id));

create policy "lider musicas" on songs for all to authenticated
  using (leads_kind('louvor')) with check (leads_kind('louvor'));

create policy "ver indisponibilidade" on unavailability for select to authenticated
  using (profile_id = my_profile_id() or is_any_leader());
create policy "minha indisponibilidade" on unavailability for all to authenticated
  using (profile_id = my_profile_id() or is_admin())
  with check (profile_id = my_profile_id() or is_admin());

-- Permissões da API (as regras acima continuam valendo)
revoke all on all tables in schema public from anon;
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
