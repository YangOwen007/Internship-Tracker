# Internship Tracker

A full-stack recruiting workspace: track applications, move between stages, prepare for interviews, and see what needs attention next.

**Next.js 16 / React 19 / TypeScript / PostgreSQL / Prisma / Tailwind CSS**

## Review it in a minute

Start the app and open **[/demo](http://localhost:3000/demo)**. No login or running
database is needed to explore 32 fictional records using the real dashboard
components. Try search, combined filters, sorting, pagination, board view, chart
timeframes, and application details. The demo is read-only and never queries user
records. There is no published hosted URL yet.

For a fresh checkout, the database-free preview needs only Node.js 24 and pnpm:

```sh
git clone https://github.com/YangOwen007/Internship-Tracker.git
cd Internship-Tracker
cp .env.example .env
pnpm install --frozen-lockfile
pnpm dev
```

In PowerShell, use `Copy-Item .env.example .env`. Do not overwrite an existing
private `.env`. Development credentials/configuration are not suitable for public
hosting. The authenticated workspace additionally needs the PostgreSQL setup below.

| Engineering detail | Evidence |
| --- | --- |
| User-scoped data and normalized relations | [Schema](prisma/schema.prisma), [authorization tests](test/database-authorization.test.ts) |
| Single-use recovery and account-wide session revocation | [Reset transaction](src/lib/password-reset.ts), [session guard](src/lib/auth-user.ts) |
| Clock-controlled analytics with explicit definitions | [Analytics regression tests](test/dashboard-analytics.test.ts), [architecture](docs/architecture.md) |
| Shared-component demo and bounded 25-row table rendering | [Demo route](src/app/demo/page.tsx), [table](src/app/_components/application-table.tsx) |
| Repeatable verification | [GitHub Actions](.github/workflows/ci.yml), `pnpm verify`, `pnpm test:all` |

See the [architecture and tradeoffs](docs/architecture.md) and the
[portfolio walkthrough/interview guide](docs/recruiter-guide.md), including resume
bullet drafts that avoid invented usage or performance claims.

## Current status

The app runs locally with Node.js 24 and PostgreSQL 16. There is no published demo URL. Deployment requires a hosting account, PostgreSQL, authentication secrets, and a verified email sender. See the [deployment guide](docs/deployment-guide.md).

Earlier synthetic-data captures: [dashboard](docs/screenshots/dashboard.png) and
[login](docs/screenshots/login.png). They predate the new landing/demo flow; the
running demo is the current UI. Original material is [MIT-licensed](LICENSE);
dependencies retain their own licenses.

## Functionality

- Credentials signup/login, password confirmation, and email password recovery.
- Eight application statuses, board/table views, search, filters, sorting, and quick status changes.
- One optional contact per application, a single notes string, tags, deadlines, salary text, job links, and a resume-version label. No resume files are uploaded.
- Dashboard charts, analytics timeframes, a priority queue, and a replayable introductory tour.
- User-scoped records and database readiness at `/api/health`.
- Privacy/terms pages, a public project contact, and password-confirmed account deletion in Account settings.
- A public product landing page and a read-only demo, isolated from user records.
- Paginated semantic table markup and compact pipeline previews for larger searches.

## Architecture and tradeoffs

Next.js 16 App Router serves pages and server actions. React 19, TypeScript, and Tailwind CSS 4 handle presentation; Recharts renders analytics. Authenticated server actions access PostgreSQL through Prisma 7 and its pg adapter. NextAuth v4 credentials login uses bcrypt password hashes and JWT sessions. Reset tokens are hashed in the database and claimed atomically before changing a password. Resend sends recovery emails from the server.

Users own applications and tags. Each application has at most one contact and a many-to-many tag relation. Notes remain a string to keep editing straightforward. Analytics load all of a user's applications, which is simple for an individual search but unsuitable for unlimited datasets.

JWTs carry an account session version checked against PostgreSQL at protected
entry points. Password changes increment it transactionally, so older sessions
cannot access protected records. This adds a database read but avoids a session
table. Apply the additive session-version migration before starting updated code;
legacy cookies require sign-in again. The process-local limiter does not
coordinate across serverless instances. Production public signup defaults off;
shared abuse controls and finalized legal/provider disclosures remain prerequisites.

## Run from a clean checkout

Prerequisites: Node.js 24, pnpm 10.34.6, Docker Desktop (or PostgreSQL 16), and Git. The pnpm version is pinned in `package.json`.

```sh
git clone https://github.com/YangOwen007/Internship-Tracker.git
cd Internship-Tracker
cp .env.example .env
pnpm install --frozen-lockfile
pnpm db:postgres:up
pnpm db:generate
pnpm db:migrate:deploy
pnpm dev
```

In PowerShell, use `Copy-Item .env.example .env` instead of `cp`. Generate an auth secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and put it in the untracked `.env`. Open [localhost:3000](http://localhost:3000), create an account, and add applications. Default database credentials are for the loopback-only local container.

`pnpm db:seed` and `pnpm db:setup` delete existing data. Use them only with disposable local databases; set `SEED_DEMO_PASSWORD` privately for a known demo password. No seed password is logged. Production and non-loopback targets require an explicit destructive override. All seed recruiting scenarios, statuses, compensation, and contacts are fictional; they are not actual offers or employer statements. Existing records are not relabeled unless intentionally reseeded; do not reseed real data.

## Environment

See [`.env.example`](.env.example). Keep real values out of Git.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection; managed database for deployment |
| `NEXTAUTH_SECRET` | Strong random signing secret; never use the example |
| `NEXTAUTH_URL` | Canonical origin; HTTPS for public deployments |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | Production recovery email and verified sender |
| `PUBLIC_SIGNUP_ENABLED` | Defaults on locally, off in production |
| `SEED_DEMO_PASSWORD` | Optional known password for disposable seeds |
| `LEGAL_CONTACT_EMAIL` | Public project contact; defaults to yangowen.projects@gmail.com |
| `PRIVACY_HOSTING_NOTICE` | Actual hosting/database providers, regions, and material data-use settings |
| `PRIVACY_RETENTION_NOTICE` | Verified provider log/email-event/backup retention and deletion limitations |
| `PRIVACY_TRANSFER_NOTICE` | Applicable lawful bases and international-transfer assessment/safeguards |

Without Resend locally, recovery displays a browser preview link. Do not expose a development server publicly: that link grants password-reset access.

## Verification

```sh
pnpm lint
pnpm typecheck
pnpm policies:check
pnpm test
pnpm test:integration
pnpm security:scan
pnpm security:audit
pnpm build
```

`pnpm test` runs the database-free unit suite: analytics/date boundaries,
pagination, demo fixtures, session-version claims, legal configuration, and
validation/security helpers. `pnpm test:integration` requires local PostgreSQL
with migrations applied and covers tenant-scoped updates, deletion cascades, and
reset-token concurrency/revocation. Tests create unique fixture users and clean
up their own records. `pnpm test:all` runs both suites; `pnpm verify` runs local
lint/types/policy/unit/build and production HTTP smoke checks without requiring a
live database. `pnpm test:smoke` starts a temporary localhost production server
with an intentionally unreachable database URL; run it after `pnpm build`.

`pnpm security:scan -- --history` checks selected credential formats without
printing matches; it is not exhaustive. Run dependency audits against current
registry advisories, not just a historical green CI badge.

CI installs the frozen lockfile, generates Prisma, migrates a disposable PostgreSQL service, and runs these checks. It does not seed or deploy. Dependabot proposes dependency updates.

Security updates in the December 2026 pass stay within the current framework
major versions. Production dependency auditing remains a blocking CI check;
development-tool advisories are reported separately. See the dated
[readiness report](docs/recruiter-readiness.md) for actual results and limitations.

## Production execution

```sh
pnpm install --frozen-lockfile
pnpm db:generate
pnpm db:migrate:deploy
pnpm build
pnpm start
```

Configure production variables first. Run migrations once as a release step. Readiness returns 200 when PostgreSQL is reachable and 503 otherwise; it does not test email delivery. See the [deployment guide](docs/deployment-guide.md) for platform setup, backups, rollback, and smoke checks.

## Known limitations

- Distributed login/signup/recovery abuse protection remains an operator responsibility.
- Password changes revoke account-wide access, but there is no per-device session UI, email verification, or automatic inactive-account deletion. Other browsers may retain an unusable JWT cookie until expiry.
- Provider log/backup retention must be configured. The approved 30-day maximum is a target, not an enforced promise yet. Expired-reset cleanup is provided but must be scheduled by the operator.
- Table rendering is client-paginated; the database still loads the complete per-user dataset and board rendering is not paginated. Historical funnel analytics would require status-event records.
- Browser end-to-end and automated accessibility coverage are incomplete.
- No release tag, hosted demo, or uptime monitoring is configured; screenshots do not cover every screen.
- Public launch still requires final provider/privacy disclosures, actual agreements/settings, distribution-specific license review, and applicable-law assessment.

## License and legal readiness

Copyright (c) 2026 Owen Yang. Original project material is distributed under the
[MIT License](LICENSE), not a blanket relicense of dependencies. See
[third-party notices](THIRD_PARTY_NOTICES.md), [Privacy](PRIVACY.md),
[Terms](TERMS.md), and the [legal operations checklist](docs/legal-operations.md).
Website policy content and Markdown documents share a source; run
`pnpm policies:generate` after editing policy content.

Independent portfolio project; not affiliated with or endorsed by UC San Diego,
GitHub, or companies named in examples. Seed recruiting scenarios and compensation
are fictional and do not represent actual applications, offers, or employer statements.
The project contact is yangowen.projects@gmail.com; do not post private data in issues.

The project explores relational modeling, authorization, transactions, auth recovery, dashboard state, and repeatable release checks. See [SECURITY.md](SECURITY.md) for reporting and operational notes.
