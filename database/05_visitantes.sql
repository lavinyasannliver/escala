-- 5) Visitantes veem as escalas sem conta. Só o líder (administrador) faz login.

-- Somente o que pode ser público: sem e-mail, ausências ou motivos de recusa
create or replace function public_schedule(p_from date) returns jsonb
language sql stable security definer set search_path = public as $$
  with ev as (
    select id, name, date, start_time, duration_min, sermon_theme, bible_text
      from events
     where date >= greatest(p_from, current_date - 1) and date <= current_date + 70
  ),
  asg as (
    select a.event_id, a.role_id, a.profile_id
      from assignments a join ev on ev.id = a.event_id
     where a.status <> 'declined'
  )
  select jsonb_build_object(
    'events', coalesce((select jsonb_agg(to_jsonb(ev) order by date, start_time) from ev), '[]'),
    'assignments', coalesce((select jsonb_agg(to_jsonb(asg)) from asg), '[]'),
    'members', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name))
                           from profiles where id in (select profile_id from asg)), '[]'),
    'songs', coalesce((select jsonb_agg(to_jsonb(s) order by s.position)
                         from songs s join ev on ev.id = s.event_id), '[]'),
    'ministries', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', m.id, 'name', m.name, 'color', m.color,
               'roles', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name) order by r.position)
                                    from roles r where r.ministry_id = m.id), '[]'))
             order by case m.kind when 'louvor' then 0 when 'geral' then 1 else 2 end, m.name)
        from ministries m), '[]')
  )
$$;

grant usage on schema public to anon;
grant execute on function public_schedule(date) to anon, authenticated;

-- Membros não precisam de e-mail nem telefone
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
  if coalesce(trim(p_email), '') = '' then
    delete from profile_contacts where profile_id = v_id;
  else
    insert into profile_contacts (profile_id, email)
      values (v_id, lower(trim(p_email)))
      on conflict (profile_id) do update set email = excluded.email;
  end if;
  delete from member_roles where profile_id = v_id;
  insert into member_roles select v_id, unnest(p_roles);
  delete from ministry_leaders where profile_id = v_id;
  if p_access = 'leader' then
    insert into ministry_leaders select v_id, unnest(p_ministries);
  end if;
  return v_id;
end $$;

-- Ninguém mais se cadastra pelo site: volta a ligação simples entre conta e cadastro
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

drop function if exists claim_user(uuid, text, jsonb);

-- Telefones já guardados são apagados
update profile_contacts set phone = null;
