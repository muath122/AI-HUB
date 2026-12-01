-- Optional local development seed. Apply only to a disposable local or staging database.
insert into public.announcements (id, title, body)
values ('d3100e89-103e-4441-a10d-830f35d65450', '[DEMO] إعلان تجريبي / Sample announcement',
  'This is development seed data. Remove it before creating a production workspace.')
on conflict (id) do nothing;
