create function public.admin_member_directory()
returns table (
  id uuid,
  display_name text,
  email text,
  role public.workspace_role,
  active boolean,
  joined_at timestamptz,
  email_confirmed_at timestamptz,
  last_sign_in_at timestamptz
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if public.workspace_role() is distinct from 'admin' then
    raise exception 'Active Admin required' using errcode = '42501';
  end if;

  return query
    select p.id, p.display_name, u.email::text, p.role, p.active,
      p.created_at, u.email_confirmed_at, u.last_sign_in_at
    from public.profiles p
    join auth.users u on u.id = p.id
    order by p.active desc, p.role desc, coalesce(p.display_name, u.email), p.id;
end;
$$;

create function public.admin_promote_member(member_to_promote uuid)
returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if public.workspace_role() is distinct from 'admin' then
    raise exception 'Active Admin required' using errcode = '42501';
  end if;

  -- Keep existing assessments and follow-up history. Only a Builder can have a current Mentor.
  update public.profiles p set role = 'admin'
    where p.id = member_to_promote and p.role = 'builder' and p.active
      and exists (select 1 from auth.users u where u.id = p.id and u.email_confirmed_at is not null);
  if not found then
    return false;
  end if;
  delete from public.mentor_assignments where builder_id = member_to_promote;
  return true;
end;
$$;

revoke all on function public.admin_member_directory(), public.admin_promote_member(uuid)
  from public, anon, authenticated;
grant execute on function public.admin_member_directory(), public.admin_promote_member(uuid)
  to authenticated;
