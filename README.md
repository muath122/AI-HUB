# AI HUB Builders

AI HUB is an invitation-only PWA for accepted Builders and the founding team. The workspace uses Next.js, React, TypeScript, Supabase Auth, PostgreSQL row-level security, and VAPID web push. Arabic is the default language, with an English option and Asia/Riyadh dates.

## Public site and Builders app

- The standalone public website is deployed from `website/` at https://ai-hub-website-ashen.vercel.app. English is the default and Arabic is available at `/ar/`. Run `node website/build.mjs` to regenerate its static pages.
- The invitation-only mobile app is at https://ai-hub-lovat-nine.vercel.app/builders. Its root URL redirects to the workspace so existing installed icons still work. Invitation links use `/accept` on the app host. Keep `APP_ORIGIN` on that origin.

The public deployment serves static website assets and links to the private app. It does not require Supabase or Web Push credentials.

## Local preview

Use Node.js 24 and run:

```sh
npm ci
AI_HUB_LOCAL_DEMO=1 npm run dev
```

Open http://localhost:3000/builders. The login screen includes a local preview button with one labeled sample announcement. The preview cannot use authenticated actions and is disabled in production builds. Keep the development server on your machine.

```sh
npm run check
npm run lint
npm test
npm run build
```

## Configure a real workspace

1. Create a Supabase project and apply the SQL migration in `supabase/migrations`. Keep the demo seed out of production.
2. Turn off **Allow new users to sign up**, keep email authentication enabled, and configure custom SMTP for the cohort. Set the Supabase Site URL to your canonical application origin. Add the exact `/accept` URL to the Auth redirect allowlist.
3. In the **Invite user** template, set the link to `{{ .RedirectTo }}?token_hash={{ .TokenHash }}`. The URL goes to an explicit confirmation form before verifying the token. In the **Magic Link** template, display `{{ .Token }}` as the code, without a sign-in link.
4. Bootstrap the first administrator in the Supabase dashboard. Invite the founder from Auth > Users and, before they accept, insert a profile with their Auth UUID and role `admin`: `insert into public.profiles (id, role) values ('<auth-user-uuid>', 'admin');`. Future builders can be invited from the application.
5. Copy `.env.example` to `.env.local`. Set the project URL and publishable key, service-role key, and app origin. Keep the service-role key server-only. Deploy on a Next.js Node runtime over HTTPS and inject the variables with the host’s environment settings.
6. To turn on push, generate a VAPID key pair with `npx --no-install web-push generate-vapid-keys` in a trusted terminal. Configure both keys and a `mailto:` contact as `VAPID_SUBJECT`. Test desktop, Android, and iOS Home Screen push using staging accounts.

If an invitation email is delivered but profile provisioning fails, confirm the recipient is accepted, check the invitation and audit record, and repair the profile using its Auth UUID in the database before the recipient tries again. If the invite token has already been consumed, the recipient can request a sign-in code after provisioning. Disable membership by setting `profiles.active = false`.

## Release checks

- Run `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/workspace.sql` on disposable Supabase staging with a privileged test connection. The script rolls back all fixture changes.
- Verify first-admin bootstrap, Builder invite, code delivery, expired invites, logged-out access, inactive accounts, Builder denial of admin actions, and real-device push and install before enrolling Builders.
- Configure staging and production separately. Check the chosen host, database, and SMTP quotas against the cohort and notification volume. Supabase and SMTP delivery limits apply independently of application limits. VAPID-based push has no required push vendor subscription.
- Review private-data retention, member removal, workspace terms, and privacy language before launch. Keep credentials, exports, and member contact information out of Git.

See [the implementation roadmap](docs/roadmap.md) for release dependencies and current limits.
