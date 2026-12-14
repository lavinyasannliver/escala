-- 3) Dados de exemplo (nomes e telefones fictícios).
-- ANTES DE RODAR: troque admin@exemplo.com pelo SEU e-mail.

insert into ministries (name, color, kind) values
  ('Louvor', '#7c66c4', 'louvor'),
  ('Som e mídia', '#268a84', 'geral'),
  ('Pregação', '#c07a45', 'pregacao');

insert into roles (ministry_id, name, quantity, position)
select m.id, r.name, r.quantity, r.position
from (values
  ('Louvor','Ministro',1,1), ('Louvor','Back vocal',2,2), ('Louvor','Violão',1,3),
  ('Louvor','Guitarra',1,4), ('Louvor','Baixo',1,5), ('Louvor','Teclado',1,6), ('Louvor','Bateria',1,7),
  ('Som e mídia','Operador de som',1,1), ('Som e mídia','Projeção',1,2), ('Som e mídia','Transmissão',1,3),
  ('Pregação','Pregador',1,1), ('Pregação','Dirigente do culto',1,2)
) r(ministry, name, quantity, position)
join ministries m on m.name = r.ministry;

-- Acúmulos permitidos
insert into role_compatibility (role_a, role_b)
select least(a.id, b.id), greatest(a.id, b.id)
from (values ('Ministro','Violão'), ('Ministro','Teclado'), ('Back vocal','Violão'),
             ('Pregador','Dirigente do culto')) v(x, y)
join roles a on a.name = v.x
join roles b on b.name = v.y;

with people(name, email, phone, access, funcs) as (values
  ('Administrador','mestrecucasoares58@gmail.com','(32) 90000-0000','admin', array[]::text[]),
  ('Ana Souza','ana@exemplo.com','(32) 90000-0001','leader', array['Ministro','Back vocal']),
  ('Bruno Lima','bruno@exemplo.com','(32) 90000-0002','member', array['Violão','Ministro']),
  ('Carla Dias','carla@exemplo.com','(32) 90000-0003','member', array['Back vocal','Teclado']),
  ('Daniel Rocha','daniel@exemplo.com','(32) 90000-0004','member', array['Guitarra','Violão','Baixo']),
  ('Elisa Martins','elisa@exemplo.com','(32) 90000-0005','member', array['Back vocal','Projeção']),
  ('Felipe Alves','felipe@exemplo.com','(32) 90000-0006','member', array['Bateria']),
  ('Gabriela Nunes','gabriela@exemplo.com','(32) 90000-0007','member', array['Teclado','Back vocal']),
  ('Hugo Pereira','hugo@exemplo.com','(32) 90000-0008','member', array['Baixo','Bateria']),
  ('Igor Santos','igor@exemplo.com','(32) 90000-0009','leader', array['Operador de som','Transmissão']),
  ('Júlia Castro','julia@exemplo.com','(32) 90000-0010','member', array['Projeção','Transmissão']),
  ('Lucas Teixeira','lucas@exemplo.com','(32) 90000-0011','member', array['Operador de som','Projeção']),
  ('Pr. Marcos Vieira','marcos@exemplo.com','(32) 90000-0012','leader', array['Pregador','Dirigente do culto']),
  ('Natália Gomes','natalia@exemplo.com','(32) 90000-0013','member', array['Dirigente do culto','Back vocal']),
  ('Otávio Ramos','otavio@exemplo.com','(32) 90000-0014','member', array['Pregador','Dirigente do culto'])
),
ids as (select gen_random_uuid() as id, p.* from people p),
ins_p as (insert into profiles (id, name, access) select id, name, access from ids),
ins_c as (insert into profile_contacts (profile_id, email, phone) select id, email, phone from ids)
insert into member_roles (profile_id, role_id)
select i.id, r.id from ids i join roles r on r.name = any(i.funcs);

insert into ministry_leaders (profile_id, ministry_id)
select c.profile_id, m.id
from (values ('ana@exemplo.com','Louvor'), ('igor@exemplo.com','Som e mídia'),
             ('marcos@exemplo.com','Pregação')) v(email, ministry)
join profile_contacts c on c.email = v.email
join ministries m on m.name = v.ministry;

insert into service_templates (name, weekday, start_time, duration_min) values
  ('Culto de domingo à noite', 0, '19:00', 120),
  ('Culto de quarta', 3, '19:30', 90);

select create_month_events(current_date);
select create_month_events((current_date + interval '1 month')::date);

insert into events (name, date, start_time, duration_min)
values ('Vigília especial', current_date + 12, '22:00', 120);

with next_event as (select id from events where date >= current_date order by date, start_time limit 1),
upd as (update events set sermon_theme = 'Firmes na esperança', bible_text = 'Romanos 5:1-5'
        where id in (select id from next_event))
insert into songs (event_id, title, song_key, link, position)
select e.id, s.title, s.song_key, s.link, s.position
from next_event e, (values
  ('Grandioso És Tu', 'G', 'https://www.youtube.com/results?search_query=grandioso+es+tu', 1),
  ('Porque Ele Vive', 'A', 'https://www.youtube.com/results?search_query=porque+ele+vive', 2)
) s(title, song_key, link, position);
