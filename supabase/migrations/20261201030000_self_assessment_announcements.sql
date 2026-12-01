alter table public.announcements add column removed_at timestamptz;
alter policy members_read_announcements on public.announcements
  using ((select public.workspace_role()) is not null and removed_at is null);

create function public.admin_remove_announcement(announcement_to_remove uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  if public.workspace_role() is distinct from 'admin' then
    raise exception 'Active Admin required' using errcode = '42501';
  end if;
  update public.announcements set removed_at = now()
    where id = announcement_to_remove and removed_at is null;
  if not found then return false; end if;
  insert into public.audit_log (actor, action, subject)
    values (auth.uid(), 'announcement_removed', announcement_to_remove);
  return true;
end;
$$;
revoke all on function public.admin_remove_announcement(uuid) from public, anon, authenticated;
grant execute on function public.admin_remove_announcement(uuid) to authenticated;

create table public.builder_self_assessments (
  builder_id uuid not null references public.profiles on delete cascade,
  domain_id uuid not null references public.skill_domains on delete cascade,
  level smallint not null check (level between 1 and 4),
  primary key (builder_id, domain_id)
);
alter table public.builder_self_assessments enable row level security;
revoke all on public.builder_self_assessments from anon, authenticated;
grant select, insert, update on public.builder_self_assessments to authenticated;

create policy builder_own_self_assessment on public.builder_self_assessments for all to authenticated
  using ((select public.workspace_role()) = 'builder' and builder_id = (select auth.uid()))
  with check ((select public.workspace_role()) = 'builder' and builder_id = (select auth.uid()));
