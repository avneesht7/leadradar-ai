import { ArrowRight, Bell, Database, FlaskConical, HardDrive, Radar } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { navigation } from "@/lib/navigation";

const productRoutes = navigation.filter((route) => route.href !== "/about");

const readers = [
  ["Business development and B2B sales", "Prioritize companies and keep contact history and follow-ups together."],
  ["Lead generation specialists", "Find funding signals, screen candidates, and avoid duplicate prospects."],
  ["Research and prospecting teams", "Research decision-makers and record evidence, drafts, and open questions."],
  ["Automation operators", "Review run outcomes, saved leads, and the stage responsible for a failure."],
];

const journey = [
  {
    title: "Discover and qualify",
    steps: ["Discover recently funded companies", "Extract structured company information", "Check for published Wikipedia pages", "Apply initial prospect qualification rules"],
  },
  {
    title: "Build the prospect list",
    steps: ["Remove duplicate records", "Save new qualified prospects", "Manually enrich contacts and research"],
  },
  {
    title: "Follow up and monitor",
    steps: ["Track outreach and follow-ups", "Review execution history and notifications"],
  },
];

const routeFeatures = {
  "/": "Dynamic KPIs, discovery trends, industry and funding round distributions, Wikipedia verification breakdown, and recent discoveries.",
  "/companies": "Search, filters, sorting, pagination, and CSV export. Manage primary and secondary contacts, priority, outreach, research notes, and Wikipedia draft URLs.",
  "/workflow": "Manual, Webhook, and Scheduled modes. Run Successful Discovery, No New Qualified Leads, or Simulated Failure through eight stages with progress, deduplication, company updates, and simulated Telegram reports.",
  "/activity": "Execution statistics, searchable and filterable history, saved stage snapshots, and execution CSV export.",
};

export function ProjectHero() {
  return (
    <header className="rounded-xl border border-line bg-surface p-5 shadow-xs sm:p-8">
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-center">
        <div>
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-primary text-white">
              <Radar aria-hidden="true" className="size-6" />
            </span>
            <span className="text-sm font-semibold text-slate-700">Product case study</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800">
              <FlaskConical aria-hidden="true" className="size-3.5" />
              Demo Mode
            </span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">LeadRadar AI</h1>
          <p className="mt-2 text-lg font-semibold text-primary">Discover. Verify. Qualify.</p>
          <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
            An AI-powered B2B lead intelligence and prospect management platform designed to simplify company discovery,
            qualification, research, and outreach workflows. This portfolio demo uses fictional records and simulated executions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/workflow" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
              Open Workflow Execution <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
            <Link href="/companies" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-semibold hover:bg-canvas">
              <Database aria-hidden="true" className="size-4 shrink-0 text-primary" /> Browse Company Database
            </Link>
          </div>
        </div>
        <nav aria-label="On this page" className="rounded-xl border border-line bg-canvas p-4 sm:p-5">
          <p className="text-sm font-semibold">On this page</p>
          <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2 xl:grid-cols-1">
            {[
              ["product", "Problem and product journey"],
              ["capabilities", "Implemented capabilities"],
              ["architecture", "Architecture and stack"],
              ["development", "Product evolution"],
              ["roadmap", "Roadmap"],
              ["limitations", "Demo limitations"],
            ].map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="block rounded-md px-2 py-1.5 text-slate-700 hover:bg-indigo-50 hover:text-indigo-800">{label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export function ProductStory() {
  return (
    <section id="product" aria-labelledby="problem-heading" className="grid scroll-mt-24 gap-4 xl:grid-cols-2">
      <Card className="p-5 sm:p-6">
        <h2 id="problem-heading" className="text-xl font-semibold tracking-tight">The business problem</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Manual prospecting means monitoring funding announcements, extracting company details, checking Wikipedia presence, and
          deciding which leads warrant outreach. Repeated coverage can create duplicates. Finding decision-makers and organizing
          contacts, outreach, and follow-ups adds research work. Automation operators also need a record of what each run saved or why it failed.
        </p>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          LeadRadar AI grew out of a real prospect research workflow for Wikipedia-related services. It combines the discovery
          pipeline with the manual research and follow-up that sales teams do after a lead is saved.
        </p>
      </Card>
      <Card className="p-5 sm:p-6">
        <h2 className="text-xl font-semibold tracking-tight">Who it serves</h2>
        <dl className="mt-3 divide-y divide-line text-sm">
          {readers.map(([role, need]) => (
            <div key={role} className="py-2.5 first:pt-0 last:pb-0">
              <dt className="font-semibold">{role}</dt>
              <dd className="mt-0.5 leading-6 text-slate-600">{need}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <Card className="p-5 sm:p-6 xl:col-span-2">
        <h2 className="text-xl font-semibold tracking-tight">From discovery to follow-up</h2>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {journey.map(({ title, steps }, index) => (
            <div key={title} className="rounded-lg border border-line bg-canvas p-4">
              <h3 className="text-sm font-semibold">{title}</h3>
              <ol start={1 + journey.slice(0, index).reduce((count, group) => count + group.steps.length, 0)} className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-slate-600 marker:font-semibold marker:text-primary">
                {steps.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </div>
          ))}
        </div>
        <p className="mt-4 border-l-2 border-primary pl-3 text-sm leading-6 text-slate-600">
          A missing published Wikipedia page is an initial outreach signal only. Article notability and eligibility depend on Wikipedia&apos;s independent editorial criteria.
        </p>
      </Card>
    </section>
  );
}

export function ProductCapabilities() {
  return (
    <section id="capabilities" aria-labelledby="capabilities-heading" className="scroll-mt-24">
      <h2 id="capabilities-heading" className="text-xl font-semibold tracking-tight">What V1 can do</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {productRoutes.map(({ href, label, icon: Icon }) => (
          <Card key={href} className="p-5">
            <h3 className="flex items-center gap-2 font-semibold">
              <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
              <Link href={href} className="rounded-sm underline-offset-4 hover:underline">{label}</Link>
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{routeFeatures[href]}</p>
          </Card>
        ))}
        <Card className="p-5">
          <h3 className="flex items-center gap-2 font-semibold"><Bell aria-hidden="true" className="size-4 shrink-0 text-primary" /> Notification Center</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">Simulated run notifications, unread counts, saved read state, and direct links to historical executions.</p>
        </Card>
        <Card className="p-5">
          <h3 className="flex items-center gap-2 font-semibold"><HardDrive aria-hidden="true" className="size-4 shrink-0 text-primary" /> Browser persistence</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">Versioned localStorage preserves manual enrichment and records interrupted runs. Separate actions reset manual edits or the entire demo.</p>
        </Card>
      </div>
    </section>
  );
}

export function ExploreProduct() {
  return (
    <section aria-labelledby="explore-heading">
      <Card className="p-5 sm:p-6">
        <h2 id="explore-heading" className="text-xl font-semibold tracking-tight">Try the product</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">Explore the 100-company starting dataset or run a scenario and review its saved execution.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
          {productRoutes.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 py-2.5 text-sm font-semibold hover:bg-indigo-50 hover:text-indigo-800">
                <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
                <span className="flex-1">{label}</span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary" />
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
