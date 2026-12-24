# Architecture and engineering decisions

## System boundary

This is a single Next.js application, not a microservice system. PostgreSQL is the
source of truth. There is no AI inference service, scraping pipeline, document
storage, public user profile, or recruiter outreach automation.

```mermaid
flowchart LR
  Browser[Browser] --> Public[Landing page and read-only demo]
  Public --> Fixtures[Fictional fixture factory]
  Browser --> Auth[NextAuth credentials and JWT cookies]
  Browser --> Actions[Protected pages and server actions]
  Actions --> Guard[Current-user and session-version checks]
  Guard --> Prisma[Prisma and pg adapter]
  Auth --> Prisma
  Prisma --> DB[(PostgreSQL)]
  Actions --> Recovery[Password recovery]
  Recovery --> Mail[Resend transactional email]
```

The demo reuses `DashboardShell`, filters, charts, table, board, and detail modal.
It gets data from `createDemoApplications`, never from a demo account or database
seed. Read-only controls are a UX boundary; actual server mutations independently
require an authenticated current user and user-scoped records. Hiding a button is
not the authorization mechanism. The server action modules are still part of the
application; this is not a separately isolated static-only deployment.

## Relational model

```mermaid
erDiagram
  User ||--o{ Application : owns
  Application ||--o| Contact : has
  User ||--o{ Tag : owns
  Application ||--o{ ApplicationTag : labels
  Tag ||--o{ ApplicationTag : labels
  User ||--o{ PasswordResetToken : requests
```

Each application belongs to one user. A contact belongs to one application.
Tags use `(userId, name)` uniqueness; join rows use a composite application/tag
key. Database foreign-key cascades remove dependent records during account
deletion. This is not a shared/public recruiting database.

## Authorization and session revocation

1. Credentials are validated on the server and compared with a bcrypt hash.
2. NextAuth places the user ID and integer `sessionVersion` in the session token.
3. `getCurrentUser` reads the user and compares the token claim with the current
   database counter. Missing, malformed, or outdated versions fail closed.
4. Protected pages/actions use that guard. Application writes also constrain
   record ownership; a caller-supplied application ID is not permission to edit it.
5. Password-reset completion claims a single-use token conditionally, changes the
   password, and increments the session version in one database transaction.

This trades a database read at protected entry points for immediate effective
revocation without a session table. Other browsers may retain cookies, but those
cookies no longer authorize protected data access. This is account-wide
revocation, not a per-device session-management feature. Auth pages use the same
current-user guard to avoid redirect loops with revoked cookies.

The additive `20261223_session_revocation` migration gives existing users version
zero. Older cookies have no claim and require sign-in again. Apply migrations
before running the new app; do not reseed. A rollback to old code would stop
enforcing revocation, so it needs explicit security review.

## Analytics semantics

- **Tracked total:** all entered records.
- **Known submissions:** applied, OA, interview, final round, offer, or rejected.
  Interested and archived records are excluded because they cannot establish a
  known current submission state.
- **Response rate:** OA/interview/final/offer/rejected divided by known submissions.
- **Interview-stage share:** interview/final/offer divided by known submissions.
- **Offer share:** offer divided by known submissions.
- **Upcoming deadlines:** active records with a deadline on or after today's UTC
  calendar date. Closed and past-deadline records are excluded from this count.
- **Action queue:** active dated records, earliest deadline first, followed by
  undated assessment/interview/final-stage follow-ups. Overdue/today/future labels
  use whole UTC calendar days, not elapsed fractions of 24 hours.
- **History chart:** all records grouped by their entered application date, not
  status-transition events. Monday-start UTC weeks; future/invalid dates ignored;
  all-time history bounded to 520 weeks and explicitly labeled in the UI.

These are current-status summaries, **not** historical funnel conversion rates,
response-time measurements, causal evidence of resume quality, or hiring
predictions. Accurately answering those questions would require a status-event
model and reliable event timestamps. No such history is invented from current
statuses.

Weekly counts use one pass over the records plus one pass over the output weeks:
O(n + w), rather than rescanning n records for every week, O(n * w). The clock is
injected so tests cover sorting independence, year boundaries, future dates, and
empty data without depending on the day the test runs.

## Rendering and scale

Search uses deferred client state; charts load lazily. The pipeline summary shows
at most three preview cards per stage with a link to the full filtered workspace.
The semantic application table renders at most 25 rows per page. Its page resets
when filter/sort criteria change and clamps after a record disappears. The board
still renders all matching cards.

There is no global client session provider: no component consumes `useSession`.
Protected server entry points resolve sessions directly; standalone NextAuth
sign-in/sign-out helpers do not require a React context provider. Removing the
unused wrapper avoids background session requests on public pages and one
unnecessary client boundary. A future `useSession` consumer would need an
appropriately scoped provider, not an unreviewed global wrapper.

Client pagination reduces rendered DOM work; it does **not** reduce the database
query, serialized dataset, or retained client records. `getDashboardData` still
loads one user's full dataset with contacts/tags. The next scalability step is a
server-paginated workspace endpoint plus database aggregates for overview metrics,
not claiming this implementation handles unlimited records.

## Verification and operations

`pnpm test` runs database-free unit tests. `pnpm test:integration` requires a
loopback PostgreSQL database with migrations applied; fixtures use unique test
users and remove only their own records. CI provisions disposable PostgreSQL and
runs both suites, lint, typecheck, policy consistency, dependency auditing, and a
production build. A production HTTP smoke test also starts the app with an
intentionally unreachable database and checks public routes, private-page
redirects, and anonymous mutation rejection. CI is configured, not evidence that unpushed local changes have
already passed a remote run.

No production hosting is provisioned. Distributed abuse controls, verified email
delivery, backups/restoration with deletion reconciliation, actual retention,
and legal/provider disclosures remain operator work. See the deployment and
legal operations guides. The demo removes review friction; it does not remove
production responsibilities.
