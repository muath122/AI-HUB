# AI HUB private workspace roadmap

AI HUB serves approximately 30 accepted Builders and the founding team. The primary roles are Builder and Admin. Access begins with an administrator’s invitation. A portfolio can become public only when the owning Builder explicitly publishes it.

| Release | Scope | Status and dependencies |
| --- | --- | --- |
| 1. Private campus | Branded sign-in and invitation confirmation, Builder home, Admin invitations and announcement publishing, in-app read states, account and device settings, installable PWA, push foundation | Implemented in source. Staging Supabase, SMTP, and VAPID verification remain. |
| 2. Practical learning | AI Learning Roadmap and module progress, private workshops and labs with registration and attendance, weekly challenges and review, Project Hub with teams and milestones, Builders Network, searchable resource library, four configurable exclusive benefits | Planned. Requires enabled membership, separate content and participation policies, and private file storage. |
| 3. Engagement | Verified XP ledger, achievements, flexible learning streaks, opt-out leaderboard, configurable XP rules, engagement analytics, targeted and scheduled announcements with delivery history and retries | Planned. Requires verified activity events and review workflows from Release 2. |
| 4. Career readiness | AI Skill Passport, baseline assessments, private evidence and review, Builder Portfolio with opt-in publishing, configurable career opportunities | Planned. Requires verified records from releases 2–3 and a separate portfolio publication projection with unpublish controls. |

## Architecture and release limits

Next.js server actions handle authenticated mutations. Supabase verifies identities. Database policies resolve the current account’s active membership and role from a protected profile and check access on each data operation. The server-only service role is used for invitations and dispatching push. The admin publishes to the private announcement feed, then optionally dispatches a generic device alert. The service worker caches the offline fallback exclusively. Private data is returned with no-store headers.

Release 1 includes the latest 30 announcements, an active member count, and invite and publish forms. Role changes, deactivation, and recovery are managed in Supabase. Fine-grained admin permissions, paginated announcement history, push delivery history, scheduled delivery, retries, an independent light theme, and richer member analytics are future work. The preview is a development-only Builder session with labeled sample data. It does not exercise Supabase, email, or actual Web Push delivery.
