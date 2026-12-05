import { ArrowDown, ArrowRight, ArrowUpDown, Monitor } from "lucide-react";
import { Card } from "@/components/ui/card";

const externalFlow = [
  {
    title: "Trigger and discover",
    steps: ["Manual execution or Schedule Trigger", "Google News RSS discovers funding announcements"],
  },
  {
    title: "Extract and qualify",
    steps: ["Groq LLM extracts company information", "Structured output parsing prepares records", "Wikipedia API checks for published pages", "JavaScript processes and qualifies candidates", "Deduplication removes existing companies"],
  },
  {
    title: "Save and report",
    steps: ["Google Sheets stores new prospects", "Telegram delivers the execution report"],
  },
];

const browserSystems = [
  ["Simulation engine", "Runs in the browser. Qualification and deduplication utilities decide which fictional discoveries to add."],
  ["Manual prospect enrichment", "Edits descriptions, contacts, outreach, and research as manual overrides keyed by company ID."],
  ["Versioned localStorage", "Loads and saves discoveries, manual overrides, execution history, simulated notifications, and preferences."],
];

const appStack = [
  ["Next.js", "App Router, shared layout, and page routing"],
  ["React", "Interface and interactive components"],
  ["TypeScript", "Typed company, prospect, and workflow records"],
  ["Tailwind CSS", "Design tokens and responsive layouts"],
  ["Recharts", "Overview charts and tooltips"],
  ["Lucide React", "Interface icons"],
  ["React Context", "Shared store access across routes"],
  ["Browser localStorage", "Versioned persistence in the current browser"],
];

const workflowStack = [
  ["n8n", "Workflow orchestration"],
  ["Google News RSS", "Funding announcement discovery"],
  ["Groq", "Structured company information extraction"],
  ["Wikipedia API", "Published-page checks"],
  ["Google Sheets", "Qualified prospect records"],
  ["Telegram", "Execution reports"],
];

function StackList({ title, items }: { title: string; items: string[][] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <dl className="mt-2 divide-y divide-line">
        {items.map(([name, role]) => (
          <div key={name} className="py-2 text-sm leading-5 sm:grid sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-2">
            <dt className="font-medium">{name}</dt>
            <dd className="mt-0.5 text-slate-600 sm:mt-0">{role}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ProjectArchitecture() {
  return (
    <section id="architecture" aria-labelledby="architecture-heading" className="scroll-mt-24 space-y-4">
      <h2 id="architecture-heading" className="text-xl font-semibold tracking-tight">System architecture</h2>
      <Card className="p-5 sm:p-6">
        <figure aria-labelledby="external-architecture">
          <figcaption>
            <h3 id="external-architecture" className="font-semibold">Original n8n Automation — Separate External Workflow</h3>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              This conceptual flow summarizes the original automation. Manual execution was tested successfully, including Telegram delivery.
              Schedule Trigger reliability still requires validation. The original workflow operates separately from the dashboard.
            </p>
          </figcaption>
          <ol className="mt-4 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)] xl:gap-7">
            {externalFlow.map(({ title, steps }, index) => (
              <li key={title} className="relative rounded-lg border border-line bg-canvas p-4">
                <h4 className="text-sm font-semibold">{title}</h4>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-slate-600 marker:text-primary">
                  {steps.map((step) => <li key={step}>{step}</li>)}
                </ol>
                {index < externalFlow.length - 1 && (
                  <>
                    <ArrowDown aria-hidden="true" className="absolute top-full left-1/2 mt-0.5 size-4 -translate-x-1/2 text-primary xl:hidden" />
                    <ArrowRight aria-hidden="true" className="absolute top-1/2 left-full ml-1.5 hidden size-4 -translate-y-1/2 text-primary xl:block" />
                  </>
                )}
              </li>
            ))}
          </ol>
        </figure>
      </Card>
      <Card className="p-5 sm:p-6">
        <figure aria-labelledby="v1-architecture">
          <figcaption>
            <h3 id="v1-architecture" className="font-semibold">Current V1 Dashboard</h3>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              V1 uses fictional companies and runs the simulation locally without external API requests.
              The four product routes draw from the same company and execution state. Workflow runs and manual edits update it through the shared provider.
            </p>
          </figcaption>
          <div className="mt-4 rounded-xl border border-line bg-canvas p-3 sm:p-4">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold"><Monitor aria-hidden="true" className="size-4 text-primary" /> User browser</p>
            <ol className="space-y-3">
              <li className="rounded-lg border border-line bg-surface p-3 sm:p-4">
                <h4 className="text-sm font-semibold">Next.js App Router · React and TypeScript interface</h4>
                <ul className="mt-2 flex flex-wrap gap-2 text-xs font-medium text-slate-700">
                  {["Overview", "Company Database", "Workflow Execution", "Activity Logs"].map((route) => (
                    <li key={route} className="rounded-md bg-canvas px-2.5 py-1.5">{route}</li>
                  ))}
                </ul>
              </li>
              <li className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 p-3 sm:p-4">
                <ArrowUpDown aria-hidden="true" className="size-4 shrink-0 text-primary" />
                <div>
                  <h4 className="text-sm font-semibold">React Context shared state</h4>
                  <p className="mt-1 text-sm leading-5 text-slate-700">The root provider exposes a single demo store. Pages read from it and user actions update it.</p>
                </div>
              </li>
              <li>
                <ul aria-label="Systems used by the demo store" className="grid gap-3 lg:grid-cols-3">
                  {browserSystems.map(([name, description]) => (
                    <li key={name} className="rounded-lg border border-line bg-surface p-3 sm:p-4">
                      <h4 className="text-sm font-semibold">{name}</h4>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
                    </li>
                  ))}
                </ul>
              </li>
            </ol>
          </div>
        </figure>
      </Card>
      <Card className="p-5 sm:p-6">
        <h2 className="text-xl font-semibold tracking-tight">Technology stack</h2>
        <div className="mt-4 grid gap-6 xl:grid-cols-2">
          <StackList title="Current dashboard" items={appStack} />
          <StackList title="Original external automation" items={workflowStack} />
        </div>
      </Card>
    </section>
  );
}
