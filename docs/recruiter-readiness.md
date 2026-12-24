# Recruiter-readiness pass

Reviewed December 23, 2026. This is an engineering assessment of the local
checkout, not a claim that these changes have been deployed or remotely verified.

## Direction

Keep the full-stack architecture and the cream/coral product design. A framework
rewrite, microservices, or an unrelated LLM feature would add complexity without
fixing the biggest review barriers. Prioritize a product someone can evaluate
quickly, understandable technical decisions, and reproducible verification.

Current official internship descriptions used to inform the emphasis are linked
in [the recruiter guide](recruiter-guide.md). They are examples, not a universal
recruiting rubric or guarantee of interview outcomes.

## Highest-impact findings and changes

| Finding | Implemented response | Evidence |
| --- | --- | --- |
| Product hidden behind signup | Public landing and no-login demo sharing the real UI; fictional fixtures never query account records | `/`, `/demo`, `demo-data.ts` |
| New advisories since the October audit | Next 16.5.3, React 19.3.1, Prisma 7.10.1, Zod 4.6.7, Recharts 3.11.3, narrowly scoped transitive security updates | Package manifest, lockfile, current audit |
| All-time chart assumed the first record was oldest, while SQL returns newest first | Input-order-independent weekly counting, fixed clocks in tests, invalid/future date rejection, 520-week cap | `dashboard-analytics.test.ts` |
| Rates counted saved interests as submissions; deadline total included closed/past records | Explicit current-status submission cohort and active future/today deadlines | Metric definitions in `architecture.md` |
| Large tables/pipeline previews rendered every record | Native semantic table with 25-row pages; three preview cards per stage | `application-table.tsx`, pagination tests |
| Global auth-session provider fetched state on public routes despite no hook consumers | Removed unused provider; server guards and standalone auth helpers remain | Root layout and `rg useSession` review |
| Password recovery left old account sessions effective | Atomic session-version increment during reset; live counter check at protected entry points; fail-closed legacy claims | Additive migration, auth guard, reset regression |
| Optimistic board update ran outside its transition and errors were not surfaced | Transition-owned optimistic update and accessible failure message | `application-board.tsx` |
| Every test invocation depended on PostgreSQL | Separate unit/integration scripts; CI still runs both, with a disposable database | `package.json`, CI workflow |
| Portfolio presentation was mostly setup and limitations | Fast demo review instructions, architecture/data-model diagrams, tradeoffs, and defensible resume/interview notes | README and recruiter guide |

## Verification actually performed

- Frozen lockfile install succeeded; dependency resolutions are reproducible.
- Prisma client generation and schema validation passed. Schema validation is not a migration execution test.
- Typecheck passed.
- ESLint passed without warnings after final cleanup.
- 23 database-free unit tests passed, including a 10,000-record chart counting regression and a 1,000-record pagination case. These are correctness tests, not load tests or latency benchmarks.
- Policy-document consistency check passed after updating the shared source.
- Production build passed on Next.js 16.5.3.
- Eight automated production HTTP smoke checks passed with an intentionally unreachable PostgreSQL URL: public landing/demo/policies, closed signup, protected-page redirects, and anonymous tutorial-write rejection. The temporary server is stopped by the test harness.
- Production audit: zero reported advisories at the time checked.
- Full audit: two moderate advisories in development-only `minimatch@10.2.5`, through `eslint-config-next -> typescript-eslint -> typescript-estree`. No reported high/critical findings remained. A global forced upgrade to minimatch 11 was not used to hide a potentially incompatible major change. ESLint 9 also reports deprecation; evaluate a supported tooling major with upstream compatibility in a separate maintenance change.
- Secret-pattern/history scan: zero findings. This is a limited detector, not proof of absence of all secrets.
- Browser checks: landing-to-demo navigation; 25 table rows on page one and seven on page two; filtering resets pagination; application detail modal opens and closes with Escape; board view exposes no draggable cards/edit links in demo; timeframe selection works.
- Responsive check at a 390px viewport: no document-level horizontal overflow; the table scrolls within its labeled region. Landing typography and actions remained usable.
- No browser console errors were recorded during the checked demo flow. This is not a complete accessibility, Lighthouse, or cross-browser audit.

PostgreSQL was not listening on local port 5432. Docker Desktop was **not**
restarted because its prior startup crashes were user-visible. The integration
suite, session-version migration execution, and authenticated reset/deletion
browser flows were therefore **not rerun locally in this pass**. Do not describe
them as passed. CI is updated to run them once the branch is published; a remote
run has not been initiated for these local changes.

## Before publishing this revision

1. Review the changes and apply migrations to an isolated PostgreSQL test database.
2. Run `pnpm test:all`, including reset concurrency/version increments, cross-user isolation, and deletion cascades. Test revoked cookies across actual browser sessions.
3. Review the additive migration and release ordering. Legacy cookies require reauthentication; account/application records are not reseeded or deleted by it.
4. Publish through a review branch and require green CI before merging. No commit/push was performed as part of this pass.
5. Complete hosting, verified email delivery, distributed rate limits, retention/backups, legal/provider disclosures, and restoration checks before accepting real users. No hosted URL is invented here.
6. Regenerate notices on the release platform and review metadata-only and binary/source obligations; the checked-in collection was generated on Windows.

## Further work, in order

1. **Real deployment:** a verified HTTPS demo link is the next highest portfolio gain. Keep public signup closed until operational requirements are satisfied.
2. **Authenticated E2E tests:** automate two-user isolation, expired/reused reset links, revoked sessions, and account deletion against disposable PostgreSQL.
3. **Database-side pagination/aggregation:** the table bounds DOM rows, not query/serialization size; the board still renders all matches. Do not claim unlimited scalability.
4. **Historical analytics:** add status-transition events if historical conversion or response-time metrics become a product requirement. Do not infer them from snapshots.
5. **Accessibility/performance evidence:** add automated browser checks and representative measurements before claiming WCAG conformance or percentage performance improvements.
6. **Supported lint tooling:** resolve the remaining dev-only advisories through a tested upstream/tooling upgrade, not by suppressing audit output.

No real-user seed/reset, production migration, email send, hosting purchase,
deployment, or public repository update was performed. Local database credentials
and provider secrets were not copied into the source or notices.
