# LeadRadar AI V1 release QA

**Recommendation: Ready with known limitations.** The fictional portfolio demo passed the production build, isolated browser smoke tests, and 23 automated regression cases. No critical or high-severity defects or credential exposures were found in the reviewed material. The recommendation applies to V1 as a browser-local demonstration.

## Production verification

The project owner confirmed the initial V1 production release and **26/26 manual production smoke tests passed**. All five application pages were operational, with no reported production test failures. This owner-confirmed result is separate from the M8 test suite below.

| Release detail | Confirmed information |
| --- | --- |
| Production application | [LeadRadar AI live demo](https://leadradar-ai-three.vercel.app/) |
| Source repository | [LeadRadar AI on GitHub](https://github.com/avneesht7/leadradar-ai) |
| Deployment platform and method | Vercel through GitHub integration |
| Production branch | `main` |
| Initial production release commit | [`4cb58d2`](https://github.com/avneesht7/leadradar-ai/commit/4cb58d2) |

| Production smoke test area | Passed |
| --- | ---: |
| Overview dashboard | 4/4 |
| Company Database | 6/6 |
| Workflow Execution | 5/5 |
| Activity Logs and notifications | 4/4 |
| About Project | 3/3 |
| Data persistence and responsiveness | 4/4 |
| **Total** | **26/26** |

The smoke tests cover the initial deployment. Automatic redeployment has not been tested. See the [deployment guide](DEPLOYMENT-GUIDE.md) for future release steps.

## M8 scope and environment

The audit covered all five App Router routes, analytics, company search and prospect editing, workflow simulation, Activity Logs, notifications, both reset actions, local persistence, metadata, public-facing documentation, and repository configuration. The review included the working tree, candidate public files, package and lockfile metadata, and the available Git history and commit identity categories.

| Environment | Details |
| --- | --- |
| Runtime | macOS arm64, Node.js 24.18.0, npm 11.16.0, Next.js 16.5.0 |
| Automated tests | Node test runner, existing TypeScript compiler, in-memory storage, and a deterministic clock and timer queue |
| Interactive browser | In-app browser against isolated loopback production builds on ports 3188 and 3189 |
| Responsive widths | 320, 375, 768, 1024, and 1440 CSS pixels |
| Data isolation | Temporary fixtures and browser storage on the test origins. Both reset actions were exercised there. The existing development server and its browser-origin data were left intact. |

## Test results

| Check | Outcome |
| --- | --- |
| `npm ci` in an empty checkout | Passed. The lockfile was unchanged. npm reported development peer-range warnings involving ESLint 10. |
| `npm run lint` | Passed. |
| `npx --no-install tsc --noEmit` | Passed. |
| `npm test` | 23 executed, 23 passed, 0 failed, 0 skipped. The first regression run reproduced the quota-state, long-chart-range, and timestamp-decoding failures. |
| `npm run build` | Passed in isolation. All five application routes were prerendered. |
| `npm run start` and direct navigation | Passed. All five routes returned HTTP 200 with the expected tab titles. The branded SVG icon returned HTTP 200 with an SVG content type. |
| Production browser layout | 25 route-width combinations passed the page-overflow assertions. The Overview rendered four visible, nonzero-width charts. |
| `npm audit` and `npm audit --omit=dev` | Both passed with zero reported vulnerabilities in the audited dependency graph. |
| Formal accessibility, Lighthouse, and browser-engine matrix | Not run. No standalone accessibility or Lighthouse runner was available for this audit. Browser interaction testing used one engine. |

Manual browser interactions and grouped assertions are reported separately from the countable automated suite.

### Functional evidence

| Area | Observed result |
| --- | --- |
| Seed and analytics | The baseline contains 100 unique IDs and normalized names, 40 qualified, 45 not qualified, 15 under review, and exactly $2,218,950,000 in fictional funding. Qualification rate is 40%. All dates and funding values passed invariants, announcement dates did not follow discovery dates, and every score matched the demo rule's band. Prospects have neutral defaults. The four Overview charts reconcile with the shared dataset, the recent-company table displays five records, and its link opens the Company Database. One browser run updated the Overview to 103 companies, 43 qualified, and 41.7%. |
| Company Database | Case-insensitive multiword search with extra spaces, contact search, combined prospect filters, empty results, page sizes 10/25/50, and returning to page one after filtering were exercised. Funding sort in both directions and stable derived prospect filters were covered in regression tests. The downloaded all-company CSV contained 100 records, and the filtered industry CSV contained all 20 matches across two pages. The files used numeric USD amounts, ISO dates, and the fictional-data indicator. |
| Manual prospect editing | Tested both contact forms, rejected an invalid email, saved a description, priority, outreach flags, dates, notes, and a draft URL. Tested all four derived outreach statuses, discard and Escape, restored focus, and reloaded saved edits. Regression tests cover optional fields, invalid URLs, date validation, editing newly discovered companies, and preserving enrichment, qualification, and lead score during subsequent runs. |
| Workflow | All nine mode/scenario combinations passed at the store level. Successful runs committed 3 new qualified leads, removed 3 duplicates, and recorded 10 articles, 8 candidates, and 6 prospective leads. Zero-lead runs saved no leads, and simulated failures stopped at the fetch stage. Tests cover stage timestamps and counts, deduplication, unique repeated-run IDs, timer cleanup, and prevention of duplicate commits. In the browser, a Manual success continued through route navigation, two tabs produced one completed run with Web Locks, a refresh produced an Interrupted record, Webhook failure surfaced an illustrative HTTP 429, and Scheduled zero-lead execution completed on demand. |
| Activity Logs and notifications | Verified the fresh empty state, populated history, inclusive IST date boundaries, combined mode/status/date filters, duration sorting both ways, and page sizes 10/25/50. Historical details showed saved stages and unavailable values for a legacy snapshot. A failed or missing historical record did not start a new run. Tested unread counts, individual and bulk read actions, unread-only filtering, read-state reload, notification links, and the missing-execution state. Downloaded filtered execution CSV contained all 13 matches across pages. All-execution CSV correctly contained two browser runs with UTC timestamps and the failure reason. |
| Storage and resets | Automated cases covered missing, malformed, unsupported, V1, and V2 records, denied access, quota failures, interrupted-run recovery, and preservation of valid data beside malformed records. Browser confirmation dialogs were exercised. Reset Manual Edits preserved 18 discoveries, 13 historical executions, notifications, and read state in the fixture. Reset Entire Demo restored all baseline KPIs, zero unread, empty history, and preserved an unrelated localStorage key. |
| About Project | Verified internal route links and keyboard activation of a section link. The original external automation stays distinct from V1 simulation. At the time of M8, the About page described scheduled reliability, future integration, and GitHub/Vercel publication as pending or planned. The page contains no unsupported performance or business outcome claims. |

## Findings and fixes

| Severity | Finding | Resolution |
| --- | --- | --- |
| Medium | After a storage write failed, a no-op could mark storage ready and let a later write replace in-memory edits with an older disk snapshot. | Keep storage unavailable until a real write or reset succeeds. Added a failed-write, no-op, recovery regression. |
| Medium | One outlying discovery date could expand the trend to millions of zero-value daily points. | Keep the daily chart for spans up to 366 days. For longer spans, show every date with discoveries and label the omitted empty days. Counts and KPI definitions are preserved. |
| Medium | A malformed extended-year timestamp could throw during IST conversion and prevent saved history and manual data from loading. | Accept only the four-digit ISO timestamp format written by the app. A malformed discovery is skipped while valid data still loads. |
| Medium | A tab without Web Locks could mark another tab's live execution interrupted when it observed a storage event. | Skip interrupted-run recovery on storage events without Web Locks. Initial recovery still has the browser limitation below. |
| Low | A historical terminal record with a start time and no duration could display a moving elapsed timer. | Only active runs display a ticking duration. Missing terminal durations remain unavailable. |
| Low | The ignore list omitted common local credentials, private-key formats, logs, and browser test artifacts. | Added specific ignore patterns while retaining package lockfiles and required config. |
| Low | The clean install warned that three transitive ESLint plugins declare peer ranges ending at ESLint 9. | Kept the current tooling because the clean install and configured lint both passed. Recheck compatibility during the next tooling update. |
| Low | An unused placeholder component and starter SVGs remain in the source tree. | Left in place for scope control. No application references were found. |

No changes were made to the Version 2 schema, seed data, KPI definitions, or product design.

## Security and privacy

- A redacted pattern scan and source review found no API keys, tokens, passwords, private webhook or spreadsheet identifiers, private service configuration, confidential client data, or personal filesystem paths in public-facing documents. The email matches in application source are example addresses. The one commit available during M8 had local placeholder email metadata. No environment or credential files were present in the reviewed project inventory. The findings provide no basis for credential rotation.
- The runtime source has no external service clients, dashboard API route, or outbound workflow request path. The simulation uses fictional fixtures. Telegram previews and outreach flags stay local. The audit did not capture a dedicated browser network trace.
- User-entered content is rendered as React text, with no dangerous HTML insertion. Prospect URL validation requires HTTPS and approved host/path shapes. The app stores URLs as values in editable fields. CSV uses consistent quoting, escapes embedded quotes and record separators, and prefixes potentially executable text, including markers preceded by whitespace or selected invisible characters. Regression tests cover both CSV generators and formula protection. Spreadsheet client import settings can still vary.
- Browser storage is isolated to the current origin and profile, and may be blocked, exhausted, or cleared. The app is intended for fictional data and offers neither a production data store nor access controls.
- The five direct application dependencies are Next.js, React, React DOM, Recharts, and Lucide React. TypeScript, ESLint, Next's ESLint config, Tailwind, its Turbopack loader, and type declarations are development dependencies. The npm audits included transitive resolutions. Zero reported advisories is the result for this lockfile at audit time.

## Accessibility and performance

Visible keyboard focus, sidebar navigation, dialog tabs, Escape, the unsaved-change confirmation, accessible form names, focus restoration, and notification controls were exercised. The charts expose textual counts alongside visuals, and statuses have text labels. Source review found a reduced-motion guard on the stage spinner and disabled chart animations. The responsive smoke test checked page and chart sizing, with contained table scrolling on narrow layouts. Contrast and accessibility observations are limited to the reviewed colors and tested paths. No formal WCAG compliance claim is made.

The build produced static routes with interactive client subtrees. The table renders only the current page, up to 50 rows. The provider owns one active simulation timer and cleans up timers and its storage listener. The elapsed display clears its interval on unmount. No console warnings or errors appeared in the final browser smoke log. No sustained-load benchmark was run.

| Route | Initial external scripts | Raw JS | Gzipped estimate |
| --- | ---: | ---: | ---: |
| Overview | 12 | 1,094.8 KiB | 328.3 KiB |
| Company Database | 11 | 656.8 KiB | 205.2 KiB |
| Workflow Execution | 10 | 632.5 KiB | 197.6 KiB |
| Activity Logs | 10 | 641.7 KiB | 200.6 KiB |
| About Project | 9 | 618.1 KiB | 193.2 KiB |

Sizes sum unique JavaScript files referenced by each production HTML document on the local build. The gzip figures are file-by-file estimates. Browser cache, prefetching, HTML, CSS, device speed, and hosting compression are outside this measurement. The chart-heavy Overview has the largest initial payload. These figures are asset observations rather than Lighthouse scores or timing estimates.

## Remaining limitations and deployment prerequisites

- Web Locks coordinate concurrent execution on supported browsers. Without them, simultaneous starts and opening a new tab during an active run can race with localStorage-based recovery. Concurrent manual writes are not a collaborative editing mechanism. Use one tab if the browser lacks Web Locks.
- Use a current browser with HTML dialog and Popover API support. Native keyboard and visual behaviour outside the tested browser still needs cross-browser coverage.
- External n8n scheduled execution reliability remains a separate validation task. V1 requires no secret values, server-side persistent data, or external service configuration.
- At M8, the repository had one scaffold commit and no configured remote. The production verification above records the later GitHub publication and Vercel deployment. Review public files and commit identity before staging future changes.
- For future releases, use Node.js 24, the Next.js preset and repository root, the committed npm lockfile, and the checked-in build script. Smoke-test the deployed commit. Each HTTPS origin has independent demo storage.

## Reproduce locally

Run these from the project root. Run the production build in a separate checkout if a development server is already using the same build directory.

```bash
npm ci
npm run lint
npx --no-install tsc --noEmit
npm test
npm audit
npm run build
npm run start
```

Visit [the local app](http://localhost:3000). Use a different browser profile or loopback origin for reset and persistence tests. Only use fictional fixture data.
