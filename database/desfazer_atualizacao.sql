-- Volta o banco ao que era antes do cadastro aberto e do modo visitante.

drop function if exists public_schedule(date);
drop function if exists claim_user(uuid, text, jsonb);
revoke usage on schema public from anon;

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
