# Deployment guide

## Supported path

Use Node.js 24, pnpm 10.34.6, PostgreSQL 16, and a Next.js-capable host (Vercel is one option). Build with `pnpm build`; self-host with `pnpm start`. Static export is unsupported because auth/database routes require a server.

No hosting is provisioned. External requirements: host account, managed PostgreSQL with backups, HTTPS origin, and Resend access with a verified sender domain. Provider pricing and quotas vary; no free-hosting guarantee is made.

## Environment

Configure real values in the host's secret store. Never expose them as `NEXT_PUBLIC_*` variables.

- `DATABASE_URL`: managed PostgreSQL URL with provider-required TLS. Use a pooling endpoint for serverless traffic and a migration-compatible connection for release migrations. Do not disable certificate validation.
- `NEXTAUTH_SECRET`: at least 32 random bytes, independent from local/test secrets. Keep it stable between releases.
- `NEXTAUTH_URL`: canonical HTTPS origin. Staging/preview deployments need separate origins and databases.
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`: both required for production recovery emails, with a verified sender.
- `PUBLIC_SIGNUP_ENABLED`: off by default in production. Enable only after configuring shared limits for login, signup, and recovery.
- `LEGAL_CONTACT_EMAIL`: intentionally public contact, defaulting to yangowen.projects@gmail.com. Keep the mailbox monitored; do not use a private credential value.
- `PRIVACY_HOSTING_NOTICE`, `PRIVACY_RETENTION_NOTICE`, `PRIVACY_TRANSFER_NOTICE`: finalized public disclosures for actual providers, processing regions, data-use settings, retention, lawful bases, and transfer safeguards. Public signup stays closed until their shape checks pass. See [legal operations](legal-operations.md); passing checks is not legal clearance.

The process-local limiter is defense in depth. Generic forwarded-IP headers are ignored; the Vercel header is used only with `VERCEL=1`.

## Release

From the release commit with production environment configured:

```sh
pnpm install --frozen-lockfile
pnpm db:generate
pnpm check:env -- --production
pnpm db:migrate:deploy
pnpm lint
pnpm typecheck
pnpm security:scan
pnpm security:audit
pnpm build
pnpm start
```

`pnpm test` runs without a database. Run `pnpm test:integration` (or `pnpm test:all`)
against a separate local/test database, never production. Back up before migrations.
Never use `db:setup`, `db:push`, or seeds as a production release step.

The `20261223_session_revocation` migration adds a session counter without removing
account/application data. Apply it before updated code. Existing cookies without
a version claim require sign-in again. Rolling back to older code would stop
enforcing revocation and needs explicit review.

For Vercel, import the repository, select Node.js 24, use the pinned pnpm version and frozen install, and build with `pnpm build`. Apply migrations separately before switching traffic. No Vercel project is created by this repo.

## Smoke checks

1. GET `/api/health`: expect 200 and `database: "reachable"`; expect 503 with PostgreSQL unavailable. This does not verify email.
2. Signed-out `/` shows the public landing page and `/demo` shows fictional read-only records. Account settings and create/edit pages must redirect to login. Revoked session cookies must not authorize protected records.
3. Use synthetic staging accounts to test login, create/edit, filters, board status changes, tutorial, and sign-out.
4. Verify recovery email delivery, HTTPS origin, expired links, and single-use links. No development preview link should appear in production.
5. Test two-user isolation and mobile/keyboard navigation. Inspect CSP and HTTPS cookie behavior.
6. Ensure infrastructure access logs do not record reset-token query strings, cookies, or form bodies.
7. Open `/privacy`, `/terms`, and `/third-party-licenses.txt` without signing in. Confirm the actual deployment disclosures and project contact. Verify provider terms, data-processing agreements, and model-training settings; these are not configured by the app.
8. Test Account settings deletion with disposable users: wrong passwords/confirmation must fail, a correct deletion must cascade owned records only, and signed-out/private-workspace access must fail afterward. Do not use real users for smoke tests.

## Operations and recovery

Enable error monitoring and uptime checks. Log event names/request IDs rather than emails, tokens, notes, or passwords. Enable automated backups and rehearse restoration into staging; decide retention/deletion expectations before accepting real personal data.

The approved log/backup retention target is at most 30 days, pending provider
configuration and verification; do not advertise it as already enforced. No
inactive-account expiry is scheduled. Schedule `pnpm privacy:cleanup` daily to
remove expired reset-token records. Reconcile deleted accounts before restoring
old backups into service; see [legal operations](legal-operations.md).

Generate notices on the release platform with `pnpm licenses:generate -- --registry`
after a frozen install; inspect metadata-only entries and binary/source obligations.
The checked-in notice texts come from the development platform. The app serves
them as a separate static file, not an eagerly loaded dashboard bundle.

Prisma caps each instance at five connections and bounds connection waits. Account for total instance count when sizing database capacity.

For a bad release, restore the last verified app commit. Do not blindly reverse migrations: older code must support the new schema, or restore a tested backup with an explicit downtime plan.

- Readiness 503: check database availability, TLS, credentials, network, capacity, and migration status. Do not reseed.
- Missing tables/client errors: run `db:generate` during build and `db:migrate:deploy` against the correct database.
- Email failure: check provider quota, API key, verified sender, and origin. Users receive the same confirmation regardless of account existence/delivery failure.

Password changes increment the session version in the reset transaction; verify
that old sessions cannot reach protected pages or mutations. Per-device session
management is not implemented. CSP permits inline scripts/styles for hydration;
nonce-based CSP is deferred. Distributed rate limiting, authenticated browser QA,
and backup restoration remain launch prerequisites.

The new public `/demo` uses only fictional fixtures and requires no account or
database query. Signed-out `/` shows a product landing page. Neither route is a
substitute for configuring the application before hosting it publicly. Do not
advertise a deployed demo URL until a real deployment has been verified.
