import { ExternalLink, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";

const milestones = [
  ["Frame the problem", "Define requirements for funding discovery, Wikipedia checks, and a consistent handoff to prospecting."],
  ["Establish a demo baseline", "Build the dashboard and fictional dataset, then add analytics and a searchable company database."],
  ["Review real workflow output", "The original n8n results highlighted gaps in sales follow-up and prospect management. Add manual contacts, priority, outreach, and research fields."],
  ["Simulate discovery and track outcomes", "Add dynamic company discovery across three simulation modes, then expose saved execution history and notifications."],
  ["Publish the V1 portfolio demo", "Published the source on GitHub and deployed the public demo to Vercel through GitHub integration."],
];

const decisions = [
  ["One shared store", "Analytics, company records, execution history, and notifications stay consistent as the demo changes."],
  ["Optional prospect fields", "Existing records remain compatible. Manual changes are tracked separately from discovered fields."],
  ["Skip duplicates", "ID and normalized-name matching protect existing records and manually researched details."],
  ["Version browser data", "The storage format can evolve while preserving compatible saved data."],
  ["Cover multiple outcomes", "Successful discovery, zero new leads, and failure show how the workflow behaves beyond a single successful path."],
  ["Keep V1 fictional", "A portfolio demo can demonstrate the full journey ahead of production data and integrations."],
];

const versions = [
  {
    title: "V1 · Public Portfolio Demo",
    status: "Live in production",
    items: ["Fictional company data and simulated runs", "Analytics and manual prospect management", "Execution history, notifications, and browser-local persistence"],
  },
  {
    title: "V2 · Authenticated Internal Tool",
    status: "Planned",
    items: ["Secure authentication and backend integration", "Real Google Sheets data and protected prospect information", "Centralized persistence and improved synchronization"],
  },
  {
    title: "V3 · Connected AI Automation Platform",
    status: "Planned",
    items: ["Authenticated n8n webhook execution and live status", "Reliable scheduled run monitoring and improved operational monitoring", "Automated contact enrichment and possible email discovery integrations"],
  },
];

const projectLinks = [
  { label: "View GitHub Repository", href: "https://github.com/avneesht7/leadradar-ai" },
  { label: "View Live Demo", href: "https://leadradar-ai-three.vercel.app/" },
];

export function ProjectDevelopment() {
  return (
    <>
      <section id="development" aria-labelledby="development-heading" className="scroll-mt-24">
        <h2 id="development-heading" className="text-xl font-semibold tracking-tight">How the product evolved</h2>
        <div className="mt-4 grid gap-4 xl:grid-cols-2">
          <Card className="p-5 sm:p-6">
            <h3 className="font-semibold">From discovery to prospect management</h3>
            <ol className="mt-3 space-y-3 border-l-2 border-indigo-100 pl-4 text-sm">
              {milestones.map(([name, note]) => (
                <li key={name}>
                  <h4 className="font-semibold">{name}</h4>
                  <p className="mt-1 leading-6 text-slate-600">{note}</p>
                </li>
              ))}
            </ol>
          </Card>
          <Card className="p-5 sm:p-6">
            <h3 className="font-semibold">Key design decisions</h3>
            <dl className="mt-3 space-y-3 text-sm">
              {decisions.map(([name, reason]) => (
                <div key={name}>
                  <dt className="font-semibold">{name}</dt>
                  <dd className="mt-1 leading-6 text-slate-600">{reason}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </section>
      <section id="roadmap" aria-labelledby="roadmap-heading" className="scroll-mt-24">
        <h2 id="roadmap-heading" className="text-xl font-semibold tracking-tight">Version roadmap</h2>
        <div className="mt-4 grid gap-4 xl:grid-cols-3">
          {versions.map(({ title, status, items }) => (
            <Card key={title} className="p-5">
              <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${status === "Planned" ? "bg-slate-100 text-slate-700" : "bg-indigo-50 text-indigo-800"}`}>{status}</span>
              <h3 className="mt-3 font-semibold">{title}</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-600">
                {items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </Card>
          ))}
        </div>
      </section>
      <section aria-labelledby="project-links-heading">
        <Card className="p-5 sm:p-6">
          <h2 id="project-links-heading" className="text-xl font-semibold tracking-tight">Project links and release verification</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            The initial Vercel production release was built from <code>main</code> at commit <code>4cb58d2</code>.
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            All 23 automated regression tests passed during M8. The project owner confirmed that all 26 manual production smoke tests passed.
            Verification of automatic redeployment is pending.
          </p>
          <ul className="mt-4 flex flex-wrap gap-3">
            {projectLinks.map(({ label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-describedby="project-links-note"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 py-2.5 text-sm font-semibold hover:bg-indigo-50 hover:text-indigo-800"
                >
                  {label}
                  <ExternalLink aria-hidden="true" className="size-4 shrink-0 text-primary" />
                </a>
              </li>
            ))}
          </ul>
          <p id="project-links-note" className="mt-2 text-xs text-slate-600">Links open in a new tab.</p>
        </Card>
      </section>
      <section id="limitations" aria-labelledby="limitations-heading" className="scroll-mt-24 rounded-xl border border-indigo-200 bg-indigo-50 p-5 sm:p-6">
        <h2 id="limitations-heading" className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <ShieldCheck aria-hidden="true" className="size-5 shrink-0 text-primary" /> Demo limitations
        </h2>
        <ul className="mt-3 grid gap-x-6 gap-y-2 text-sm leading-6 text-slate-700 sm:grid-cols-2">
          <li><strong className="font-semibold">Fictional records.</strong> All dashboard companies are synthetic. Use fictional contacts and notes only.</li>
          <li><strong className="font-semibold">Browser-only storage.</strong> Data belongs to the current browser profile and origin. Keep confidential prospect information out of the demo.</li>
          <li><strong className="font-semibold">Simulated runs.</strong> The original n8n workflow is separate. The webhook endpoint is illustrative, and Scheduled mode runs on demand without creating a schedule.</li>
          <li><strong className="font-semibold">Simulated services.</strong> The demo makes zero external AI or Wikipedia requests and sends no Telegram messages, emails, or LinkedIn messages.</li>
          <li><strong className="font-semibold">Demo metrics.</strong> Qualification rate describes the stored dataset. The figures are demonstration values.</li>
          <li><strong className="font-semibold">Wikipedia editorial criteria.</strong> A presence check is an outreach signal only. Article eligibility and notability are separate editorial decisions.</li>
        </ul>
      </section>
    </>
  );
}
