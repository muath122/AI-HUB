begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000001', 'builder@example.invalid'),
  ('00000000-0000-4000-8000-000000000002', 'admin@example.invalid'),
  ('00000000-0000-4000-8000-000000000003', 'uninvited@example.invalid');
insert into public.profiles (id, role) values
  ('00000000-0000-4000-8000-000000000001', 'builder'),
  ('00000000-0000-4000-8000-000000000002', 'admin');
insert into public.announcements (title, body) values ('Fixture', 'Private');

set local role anon;
do $$
begin
  begin
    perform id from public.announcements;
    raise exception 'Anonymous announcement read unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
end $$;

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000003', true);
do $$
begin
  if exists (select 1 from public.announcements) then
    raise exception 'Uninvited account can read announcements';
  end if;
end $$;

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
do $$
begin
  if not exists (select 1 from public.announcements where title = 'Fixture') or
     exists (select 1 from public.profiles where role = 'admin') then
    raise exception 'Builder read permissions unexpected';
  end if;
  begin
    update public.profiles set role = 'admin' where id = auth.uid();
    raise exception 'Builder role update unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.announcements (title, body) values ('Denied', 'Denied');
    raise exception 'Builder publication unexpectedly succeeded';
  exception when insufficient_privilege then null;
  end;
end $$;

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', true);
insert into public.announcements (title, body) values ('Admin fixture', 'Private');
reset role;
update public.profiles set active = false where id = '00000000-0000-4000-8000-000000000001';
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
do $$
begin
  if exists (select 1 from public.announcements) then
    raise exception 'Inactive Builder can read announcements';
  end if;
end $$;

rollback;
