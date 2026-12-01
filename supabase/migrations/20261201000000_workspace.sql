create type public.workspace_role as enum ('builder', 'admin');

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text check (char_length(display_name) between 1 and 80),
  role public.workspace_role not null default 'builder',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create function public.workspace_role()
returns public.workspace_role language sql stable security definer set search_path = ''
as $$ select role from public.profiles where id = (select auth.uid()) and active $$;
revoke all on function public.workspace_role() from public;
grant execute on function public.workspace_role() to authenticated;

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  author uuid references public.profiles on delete set null default auth.uid(),
  title text not null check (char_length(title) between 1 and 100),
  body text not null check (char_length(body) between 1 and 2000),
  published_at timestamptz not null default now()
);
create index announcements_date on public.announcements (published_at desc);

create table public.announcement_reads (
  member_id uuid not null references public.profiles on delete cascade default auth.uid(),
  announcement_id uuid not null references public.announcements on delete cascade,
  read_at timestamptz not null default now(),
  primary key (member_id, announcement_id)
);

create table public.push_subscriptions (
  member_id uuid not null references public.profiles on delete cascade default auth.uid(),
  endpoint text not null check (char_length(endpoint) between 10 and 2048),
  p256dh text not null check (char_length(p256dh) = 87),
  auth_secret text not null check (char_length(auth_secret) = 22),
  created_at timestamptz not null default now(),
  primary key (member_id, endpoint)
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid references public.profiles on delete set null,
  action text not null,
  subject uuid,
  created_at timestamptz not null default now()
);
create index audit_actor_recent on public.audit_log (actor, created_at desc);

alter table public.profiles enable row level security;
alter table public.announcements enable row level security;
alter table public.announcement_reads enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.audit_log enable row level security;

revoke all on public.profiles, public.announcements, public.announcement_reads,
  public.push_subscriptions, public.audit_log from anon, authenticated;
grant select on public.profiles, public.announcements to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant insert (title, body) on public.announcements to authenticated;
grant select, insert on public.announcement_reads to authenticated;
grant select, insert, update, delete on public.push_subscriptions to authenticated;

-- Hosted projects can omit implicit Data API grants for new tables.
grant select on public.profiles to service_role;
grant select, delete on public.push_subscriptions to service_role;

create policy own_or_admin_profile on public.profiles for select to authenticated using (
  (select public.workspace_role()) = 'admin'
  or ((select public.workspace_role()) = 'builder' and id = (select auth.uid()))
);
create policy update_own_name on public.profiles for update to authenticated
  using (id = (select auth.uid()) and (select public.workspace_role()) is not null)
  with check (id = (select auth.uid()) and (select public.workspace_role()) is not null);
create policy members_read_announcements on public.announcements for select to authenticated
  using ((select public.workspace_role()) is not null);
create policy admins_publish_announcements on public.announcements for insert to authenticated
  with check ((select public.workspace_role()) = 'admin' and author = (select auth.uid()));
create policy own_reads on public.announcement_reads for all to authenticated
  using (member_id = (select auth.uid()) and (select public.workspace_role()) is not null)
  with check (member_id = (select auth.uid()) and (select public.workspace_role()) is not null);
create policy own_subscription on public.push_subscriptions for all to authenticated
  using (member_id = (select auth.uid()) and (select public.workspace_role()) is not null)
  with check (member_id = (select auth.uid()) and (select public.workspace_role()) is not null);

create function public.audit_workspace_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if tg_table_name = 'announcements' then
    insert into public.audit_log (actor, action, subject) values (new.author, 'announcement_published', new.id);
  elsif old.role is distinct from new.role or old.active is distinct from new.active then
    insert into public.audit_log (actor, action, subject) values (auth.uid(), 'membership_changed', new.id);
  end if;
  return new;
end;
$$;
revoke all on function public.audit_workspace_change() from public;
create trigger audit_announcement after insert on public.announcements
  for each row execute function public.audit_workspace_change();
create trigger audit_membership after update on public.profiles
  for each row execute function public.audit_workspace_change();

create function public.start_builder_invite(inviter uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(inviter::text, 0));
  if not exists (select 1 from public.profiles where id = inviter and active and role = 'admin') then
    return false;
  end if;
  if (select count(*) from public.audit_log
    where actor = inviter and action = 'invite_requested' and created_at > now() - interval '1 hour') >= 40 then
    return false;
  end if;
  insert into public.audit_log (actor, action) values (inviter, 'invite_requested');
  return true;
end;
$$;

create function public.complete_builder_invite(inviter uuid, invitee uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.profiles where id = inviter and active and role = 'admin') then
    raise exception 'Active administrator required';
  end if;
  insert into public.profiles (id) values (invitee) on conflict (id) do nothing;
  insert into public.audit_log (actor, action, subject) values (inviter, 'builder_invited', invitee);
end;
$$;
revoke all on function public.start_builder_invite(uuid), public.complete_builder_invite(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.start_builder_invite(uuid), public.complete_builder_invite(uuid, uuid)
  to service_role;
