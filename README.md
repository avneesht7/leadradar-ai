# LeadRadar AI

**Discover. Verify. Qualify.**

**V1 — Public Portfolio Demo** · [Live Demo](https://leadradar-ai-three.vercel.app/) · [GitHub repository](https://github.com/avneesht7/leadradar-ai)

LeadRadar AI is a B2B lead intelligence and prospect management dashboard that brings funding-driven discovery, qualification, research, outreach tracking, and workflow monitoring into one place.

## Problem and intended users

Funding announcements, qualification checks, prospect notes, and execution reports can end up in separate tools. LeadRadar AI gives business development and B2B sales teams a place to prioritize and follow up with prospects, helps researchers maintain company and contact details, and gives automation operators a record of what each run did.

The original n8n lead discovery workflow was built separately for prospect research for Wikipedia-related services. Its manual execution was validated, including Telegram delivery. Its scheduled execution reliability is still being evaluated. The V1 dashboard uses **fictional company data, simulated workflow execution, simulated Telegram notifications, and browser localStorage**. It does not connect to real Google Sheets, Groq, Wikipedia APIs, n8n webhooks, or Telegram services.

## Product features

| Page | What you can do |
| --- | --- |
| [Overview](https://leadradar-ai-three.vercel.app/) | Review company and funding KPIs, discovery trends, verification results, industry and round breakdowns, and recent discoveries. |
| [Company Database](https://leadradar-ai-three.vercel.app/companies) | Search, filter, sort, and export company records. Maintain fictional contacts, research, priorities, and outreach notes. |
| [Workflow Execution](https://leadradar-ai-three.vercel.app/workflow) | Run Manual, Webhook, or Scheduled simulations with successful discovery, zero-lead, and failure scenarios. |
| [Activity Logs](https://leadradar-ai-three.vercel.app/activity) | Review saved run snapshots, export execution history, and open runs from the header's simulated notifications. |
| [About Project](https://leadradar-ai-three.vercel.app/about) | Explore the product case study and separate architecture diagrams for the original n8n workflow and the V1 dashboard. |

## Technology and architecture

- **Interface:** Next.js App Router, React, TypeScript, and Tailwind CSS. Recharts powers the Overview charts, and Lucide React supplies the icons.
- **Execution and state:** A browser-local simulation engine applies shared qualification and deduplication rules. The root React Context exposes company data, executions, and notifications across routes.
- **Persistence:** Versioned browser localStorage holds discovered records, manual enrichment, execution history, simulated notifications, and preferences on the current origin. Hosting serves the application. Demo data stays in the browser.

## Fictional demo data

The Overview uses 100 synthetic companies with discovery dates from November 5 to December 4, 2026. The fixed UTC date window gives development, production, and browser renders the same starting data.

| Simulated Wikipedia status | Demo outreach status | Companies |
| --- | --- | ---: |
| No Page Found | Qualified | 40 |
| Existing Page | Not Qualified | 45 |
| Needs Review | Under Review | 15 |

This simplified rule is only for qualifying fictional outreach leads. Wikipedia notability and eligibility are separate editorial judgments.

The seed assigns lead scores within three bands. Qualified leads score 80–100, leads under review score 55–75, and leads marked Not Qualified score 30–50. A seeded 0–20 point offset within each band makes scores repeatable. Simulated verification determines lead status, and scores add variation within that status.

Discovery activity includes four days with no records and daily peaks of up to eight. Industry, funding round, discovery date, and verification status are mixed deterministically so the Overview and Company Database start from the same 100 records.

## Prospect management

In the Company Database, choose **Edit Details** to maintain a primary decision-maker and a secondary marketing or communications contact, commercial priority, outreach flags and dates, sales notes, and research. Contact names and designations are searchable. Priority, outreach, and research filters combine with the existing filters. **Export CSV** includes saved manual fields for either the whole database or all matching rows across pages.

The original `Company` fields hold discovery, funding, geography, simulated Wikipedia verification, and qualification. An optional `ProspectDetails` object holds the manual fields, including two reusable `Contact` records. Older and newly discovered companies receive empty or neutral defaults when read. The existing company description is editable. Wikipedia drafts are recorded separately from published-page verification. Draft URLs and manual priority have no effect on verification, qualification, or score.

Outreach status is calculated from two independent flags. Neither flag gives **Not Contacted**, email alone gives **Email Sent**, LinkedIn alone gives **LinkedIn Sent**, and both give **Both Sent**. Dates and notes are maintained by the person editing the prospect.

## Workflow simulation

Run the eight-stage demo from **Workflow Execution**. Manual represents the n8n editor, Webhook represents a future authenticated `POST /api/workflow/execute`, and Scheduled represents an illustrative IST trigger that defaults to 10:00 PM. Scheduled runs start immediately on request. The header starts **Manual / Successful Discovery** or opens the active run. All three modes use the same local engine, with no recurring scheduler or implemented endpoint.

- **Successful Discovery** processes fictional article fixtures. It applies the shared qualification rule and checks IDs and normalized names against the original records, previously discovered leads, and the current batch. Only new qualified leads are committed.
- **No New Qualified Leads** completes the stages and explains why the candidates add zero records.
- **Simulated Failure** stops at the RSS fetch with an illustrative HTTP 429. The failed stage and execution remain visible for retry.

A successful run takes about 12 seconds. The root React provider owns the execution, so timers continue across in-app navigation. New leads are dated in IST, using the last seed date as the earliest demo date, and get a timestamp to order same-day discoveries. They start with an empty description and the same neutral prospect defaults as seed records. Rediscovered records are skipped in full, which protects manually edited descriptions, contacts, and research. The Overview qualification rate describes the **stored records**. It is not an end-to-end conversion rate, since the seed contains mixed statuses and subsequent runs store only qualified leads.

## Activity Logs and notifications

Activity Logs shows terminal runs from the shared browser history. Search by execution ID, combine mode, status, scenario, and inclusive IST date filters, or sort by start time, duration, and leads saved. Date filters use the recorded start time, falling back to creation time for runs that never started. A fresh demo has empty history until its first run ends.

| Activity metric | Definition |
| --- | --- |
| Total Executions | Completed, failed, and interrupted runs. An active run is excluded. |
| Execution Success Rate | Completed runs divided by all terminal runs. Zero-lead completions count as successful. |
| Total New Leads Saved | Sum of recorded committed leads across terminal runs. |
| Average Execution Duration | Mean of valid recorded durations for completed runs only. |

**View Details** opens the actual saved snapshot, with timestamps, processing counts, stage messages, and the associated simulated Telegram preview when present. Missing fields show as unavailable. **Export CSV** includes all terminal executions or every filtered match across pages. Exports use ISO UTC timestamps, durations in milliseconds, and a fictional-data indicator. On-screen timestamps use IST.

The header bell shows unread simulated notifications. Opening it leaves read state unchanged. Use **Mark as read**, **Mark all as read**, or **Unread only**. Selecting a notification marks it read and opens its execution in Activity Logs. If the execution is missing, the page explains that the record is unavailable. The bell does not emit external alerts.

## Browser persistence and reset controls

React Context combines the deterministic seed, newly discovered companies, and manual overrides keyed by company ID. The app reads the original `leadradar-ai:manual-edits` localStorage key after hydration. Version 1 manual overrides continue to load. The next write uses version 2, which also contains discovered companies, execution history, simulated notifications, and run preferences. A description override is stored only when it differs from the discovered description. A successful batch and its final report are written together. Browser refresh never resumes a timer. An unfinished run is marked interrupted when the previous browser context releases ownership, and a committed batch is never replayed.

Notification read state uses the existing optional `readAt` timestamp on Version 2 notification records. No schema migration is required. Missing or invalid read timestamps are treated as unread without discarding the notification. Historical notifications are only displayed when a record exists.

**Reset Manual Edits** clears enrichment and leaves discoveries, runs, notifications, and their read state in place. **Reset Entire Demo** clears only LeadRadar AI's stored state, including history and notification read state, and restores the original dataset and settings. It is disabled during a run. Both actions require confirmation.

LocalStorage is scoped to the current browser profile and origin. It is not suitable for confidential production data. Enter fictional contacts only. Saved changes survive reloads while site data is retained. Missing or invalid storage falls back to valid local defaults, and writes can continue in memory if storage is blocked or full. Web Locks, when available, prevent simultaneous runs across tabs. Without Web Locks, use one tab. Simultaneous starts and opening a new tab during a run can race with interruption recovery. Local persistence is not a server database or a collaborative editing system.

## Local development

Use Node.js 24, npm, and Git. Clone the repository, install from the lockfile, and start the development server.

```bash
git clone https://github.com/avneesht7/leadradar-ai.git
cd leadradar-ai
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the Overview or [http://localhost:3000/companies](http://localhost:3000/companies) to search, filter, and export fictional company records.

## Testing and release readiness

Validate the checkout with these commands. Run the production build in a separate checkout if a development server is using the same build directory.

```bash
npm run lint
npx --no-install tsc --noEmit
npm test
npm run build
npm run start
```

`npm test` runs the Node regression suite with the existing TypeScript compiler and isolated in-memory fixtures. M8 recorded **23/23 automated regression tests passed**. The project owner confirmed **26/26 manual production smoke tests passed**, with all five pages operational and no reported production test failures. See the [V1 QA release report](docs/QA-RELEASE-REPORT.md) for the breakdown and test conditions.

## Production deployment

| Item | Confirmed information |
| --- | --- |
| Release | V1 — Public Portfolio Demo |
| Application | [Live Demo](https://leadradar-ai-three.vercel.app/) |
| Source | [GitHub repository](https://github.com/avneesht7/leadradar-ai) |
| Hosting and deployment method | Vercel with GitHub integration |
| Production branch | `main` |
| Initial production release | [`4cb58d2`](https://github.com/avneesht7/leadradar-ai/commit/4cb58d2) |

The [deployment guide](docs/DEPLOYMENT-GUIDE.md) covers setup, release verification, and the expected workflow for future Git-based deployments. Automatic redeployment has not been tested.

## Known limitations

- Use fictional prospect data only. The demo has no authentication or shared database. Browser settings, origin changes, or clearing site data can affect saved state. Use a separate profile or origin when testing resets.
- Webhook and Scheduled modes are simulations. The endpoint is illustrative, scheduled simulations start on request, and all Telegram notifications stay in the dashboard.
- Use a current browser with dialog and Popover API support. Cross-tab coordination depends on Web Locks. Browser QA covered one engine. See the [QA report](docs/QA-RELEASE-REPORT.md#remaining-limitations-and-deployment-prerequisites) for the scope of accessibility and performance checks.

## Future roadmap

- **V2, planned:** An authenticated internal tool with centralized storage and Google Sheets synchronization.
- **V3, planned:** Authenticated n8n execution, live status, scheduled workflow monitoring, and assisted contact enrichment.

Future integrations should keep stable company IDs, preserve manually researched information when discovered fields change, and define permissions and concurrent-update behavior.
