# Portfolio walkthrough and interview preparation

## Review the product in 60 seconds

1. Open `/` and choose **Explore the live demo**. This means an interactive
   running preview, not a claim that a public hosted URL already exists.
2. At `/demo`, search a company or role, combine status/location filters, and
   change sorting. Go to the second table page, then filter to see the page reset.
3. Open application details; use Escape to dismiss the modal. Switch to board
   view. Demo records are fictional and editing is intentionally disabled.
4. Compare 6-week and all-time history and inspect the deadline-priority queue.
5. Read [architecture](architecture.md), the authorization/reset/deletion tests,
   and `.github/workflows/ci.yml` for implementation evidence.

## Resume bullets you can adapt

Use only claims you have personally reviewed and can explain. Do not add invented
user counts, business outcomes, latency reductions, coverage percentages, or
cloud deployments. These drafts describe implemented engineering, not measured
production impact:

- Built a full-stack internship tracker with Next.js, TypeScript, PostgreSQL,
  and Prisma, including user-scoped applications, board/table workflows, and
  recruiting analytics.
- Implemented server-side authorization, single-use password recovery, and
  transactionally incremented session versions to invalidate pre-reset sessions.
- Added a no-login demo sharing production dashboard components, bounded
  25-row table rendering, and O(n + w) weekly aggregation with clock-controlled
  regression tests.
- Configured GitHub Actions to migrate disposable PostgreSQL and verify
  permissions, deletion cascades, reset-token concurrency, types, lint, and builds.

Select two or three bullets for the role; do not paste every feature into a
resume. For SWE/backend roles, emphasize authorization, relational modeling,
transactions, and tests. For applied-AI/data roles, emphasize dependable data
handling and explicit analytics assumptions. This app does not train or serve
an ML model; do not label it an AI application just because AI assisted coding.

## Questions you should be able to answer

| Question | Concrete code to study |
| --- | --- |
| How do you prevent another user editing my application ID? | `src/app/applications/actions.ts`, `src/lib/application-store.ts`, `test/database-authorization.test.ts` |
| Why don't old JWTs work after password reset? | `src/lib/auth-user.ts`, `src/lib/session-version.ts`, `src/lib/password-reset.ts` |
| What if two requests use the same reset link simultaneously? | Conditional token claim and transaction in `password-reset.ts`; concurrency regression test |
| What was wrong with the all-time chart? | It assumed the first item was oldest, but the query sorts newest first; the new algorithm finds earliest independently |
| What does pagination actually improve? | `application-table.tsx` bounds DOM rows; it does not paginate the database query |
| How can reviewers see it without sharing a password? | `demo-data.ts`, `/demo`, and the shared read-only dashboard components |
| Why not microservices, Redis, or an LLM? | They are not needed for this scope; shared rate limiting remains a real deployment requirement, not a fake in-memory substitute |

## Practice explaining ownership

Walk one change from problem to code to test: reproduce the unsorted-history bug,
explain its cause, show the fix, and explain what the test would catch if someone
reintroduced it. Then do the same for the reset-token transaction. Be transparent
that development was AI-assisted, and distinguish what you reviewed, tested,
modified, and understand. The strongest interview evidence is being able to make
a small change and predict its failure cases, not claiming every line was typed
manually.

## Before sharing a live URL

Apply migrations, run both test suites and the build, finish the deployment/legal
checklists, and verify real recovery email delivery. Public signup stays closed
until configured disclosures and shared abuse controls are in place. No deployed
URL, performance benchmark, or passing remote CI run is asserted for local edits.

## Why these priorities

Official postings reviewed December 23, 2026 emphasize coding fundamentals,
project experience, databases/version control, testing and the software lifecycle,
and collaboration/problem-solving. This is a small sample, not a universal hiring
rubric or promise of interview results:

- [Amazon, Software Development Engineer Intern, Summer 2027](https://www.amazon.jobs/de/jobs/10552937/software-development-engineer-intern-summer-2027-usa)
- [Datadog, Software Engineering Intern](https://careers.datadoghq.com/detail/8114161/)
