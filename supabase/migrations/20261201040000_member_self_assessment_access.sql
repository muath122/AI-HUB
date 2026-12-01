alter policy builder_own_self_assessment on public.builder_self_assessments
  using ((select public.workspace_role()) is not null and builder_id = (select auth.uid()))
  with check ((select public.workspace_role()) is not null and builder_id = (select auth.uid()));

create policy admins_read_self_assessments on public.builder_self_assessments
  for select to authenticated
  using ((select public.workspace_role()) = 'admin');
