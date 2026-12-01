create table public.skill_domains (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80)
);
create unique index skill_domains_name on public.skill_domains (lower(btrim(name)));

create table public.skill_progress (
  builder_id uuid not null references public.profiles on delete cascade,
  domain_id uuid not null references public.skill_domains on delete cascade,
  level smallint not null check (level between 1 and 4),
  primary key (builder_id, domain_id)
);

create table public.mentor_assignments (
  builder_id uuid primary key references public.profiles on delete cascade,
  mentor_id uuid not null references public.profiles on delete cascade
);

create table public.mentor_updates (
  id uuid primary key default gen_random_uuid(),
  builder_id uuid not null references public.profiles on delete cascade,
  mentor_id uuid references public.profiles on delete set null default auth.uid(),
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index mentor_updates_builder_date on public.mentor_updates (builder_id, created_at desc);

alter table public.skill_domains enable row level security;
alter table public.skill_progress enable row level security;
alter table public.mentor_assignments enable row level security;
alter table public.mentor_updates enable row level security;

revoke all on public.skill_domains, public.skill_progress, public.mentor_assignments, public.mentor_updates from anon, authenticated;
grant select on public.skill_domains, public.skill_progress, public.mentor_assignments, public.mentor_updates to authenticated;
grant insert (name) on public.skill_domains to authenticated;
grant insert, update on public.skill_progress, public.mentor_assignments to authenticated;
grant delete on public.mentor_assignments to authenticated;
grant insert (builder_id, body) on public.mentor_updates to authenticated;

create policy members_read_domains on public.skill_domains for select to authenticated
  using ((select public.workspace_role()) is not null);
create policy admin_add_domain on public.skill_domains for insert to authenticated
  with check ((select public.workspace_role()) = 'admin');
create policy read_progress on public.skill_progress for select to authenticated
  using ((select public.workspace_role()) = 'admin' or ((select public.workspace_role()) = 'builder' and builder_id = (select auth.uid())));
create policy read_assignments on public.mentor_assignments for select to authenticated
  using ((select public.workspace_role()) = 'admin' or ((select public.workspace_role()) = 'builder' and builder_id = (select auth.uid())));
create policy read_updates on public.mentor_updates for select to authenticated
  using ((select public.workspace_role()) = 'admin' or ((select public.workspace_role()) = 'builder' and builder_id = (select auth.uid())));

create policy admin_set_level on public.skill_progress for all to authenticated
  using ((select public.workspace_role()) = 'admin')
  with check ((select public.workspace_role()) = 'admin' and exists (
    select 1 from public.profiles where id = builder_id and role = 'builder' and active
  ));
create policy admin_assign_mentor on public.mentor_assignments for all to authenticated
  using ((select public.workspace_role()) = 'admin')
  with check ((select public.workspace_role()) = 'admin' and exists (
    select 1 from public.profiles where id = builder_id and role = 'builder' and active
  ) and exists (
    select 1 from public.profiles where id = mentor_id and role = 'admin' and active
  ));
create policy mentor_add_update on public.mentor_updates for insert to authenticated
  with check ((select public.workspace_role()) = 'admin' and mentor_id = (select auth.uid()) and exists (
    select 1 from public.mentor_assignments a where a.builder_id = mentor_updates.builder_id and a.mentor_id = (select auth.uid())
  ) and exists (
    select 1 from public.profiles where id = builder_id and role = 'builder' and active
  ));

create function public.assigned_mentor_label()
returns text language sql stable security definer set search_path = ''
as $$
  select coalesce(p.display_name, 'Admin · ' || right(p.id::text, 6))
  from public.mentor_assignments a join public.profiles p on p.id = a.mentor_id
  where a.builder_id = (select auth.uid()) and public.workspace_role() = 'builder'
    and p.role = 'admin' and p.active
$$;
revoke all on function public.assigned_mentor_label() from public, anon;
grant execute on function public.assigned_mentor_label() to authenticated;

insert into public.skill_domains (name) values
  ('Machine Learning'), ('Generative AI'), ('Computer Vision'), ('AI Agents');
