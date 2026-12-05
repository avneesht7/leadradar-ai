import { demoDiscoveryPeriod } from "../data/fictional-companies";
import type { Company, WikipediaVerificationStatus } from "../types/company";
import {
  stageIds,
  type ExecutionMetrics,
  type ExecutionStageLog,
  type SimulatedNotification,
  type StageId,
  type WorkflowExecution,
  type WorkflowPreferences,
} from "../types/workflow";
import { uniqueCompanies } from "./company-deduplication";
import { getExecutionOutcome, notificationOutcomeTitles } from "./execution-history";
import { qualifyCompany, scoreBaseByLeadStatus } from "./company-qualification";

export const executionModesLabels = { manual: "Manual", webhook: "Webhook", scheduled: "Scheduled" };
export const scenarioLabels = {
  success: "Successful Discovery",
  "no-new-leads": "No New Qualified Leads",
  failure: "Simulated Failure",
};

export function getScenarioLabel(scenario: WorkflowExecution["scenario"]) {
  return scenario ? scenarioLabels[scenario] : "Scenario unavailable";
}

export const defaultWorkflowPreferences: WorkflowPreferences = {
  mode: "manual",
  scenario: "success",
  scheduledTime: "22:00",
};

export const stages: Record<StageId, { title: string; service: string; action: string; delay: number }> = {
  fetch: { title: "Fetch Funding News", service: "Google News RSS", action: "Reading fictional funding-news items.", delay: 1450 },
  prepare: { title: "Filter and Prepare News", service: "News preparation", action: "Selecting fictional funding announcements.", delay: 1200 },
  extract: { title: "Extract Funded Companies", service: "Groq LLM", action: "Parsing simulated structured company data.", delay: 1650 },
  verify: { title: "Verify Wikipedia Presence", service: "Wikipedia API", action: "Classifying candidates using fictional verification results.", delay: 1750 },
  qualify: { title: "Filter Prospective Leads", service: "Qualification rule", action: "Applying the demo qualification rule.", delay: 1300 },
  deduplicate: { title: "Generate IDs and Deduplicate", service: "Company records", action: "Comparing IDs and normalized names across the stored records and candidate batch.", delay: 1550 },
  save: { title: "Save New Leads", service: "Google Sheets", action: "Preparing the new qualified records for the local demo.", delay: 1400 },
  report: { title: "Generate Execution Report", service: "Telegram", action: "Preparing a simulated Telegram-style report.", delay: 1250 },
};

const emptyMetrics: ExecutionMetrics = {
  articlesDiscovered: 0,
  articlesSelected: 0,
  companiesExtracted: 0,
  companiesVerified: 0,
  prospectiveLeads: 0,
  nonQualifiedCandidates: 0,
  duplicatesRemoved: 0,
  newLeadsSaved: 0,
};

export function createExecution(id: string, preferences: WorkflowPreferences, at: string): WorkflowExecution {
  return {
    id, mode: preferences.mode, scenario: preferences.scenario,
    scheduledTime: preferences.mode === "scheduled" ? preferences.scheduledTime : undefined,
    createdAt: at, status: "pending", metrics: emptyMetrics, discoveredCompanyIds: [],
    stageLogs: stageIds.map((stage) => ({ stage, status: "pending", message: "Waiting to start.", counts: [] })),
  };
}

export function isActiveExecution(execution: WorkflowExecution | undefined): boolean {
  return execution?.status === "pending" || execution?.status === "running";
}

const dayInMs = 86_400_000;
const istOffset = 330 * 60_000;
const alphabet = "bdflmnprstvz";
const vowels = "aeiou";

export function getSimulationDiscoveryDate(at: string): string {
  const istDate = new Date(Date.parse(at) + istOffset).toISOString().slice(0, 10);
  return istDate < demoDiscoveryPeriod.endDate ? demoDiscoveryPeriod.endDate : istDate;
}

function fictionalNameToken(id: string): string {
  // The opaque run ID supplies variation without any source data or contact enrichment.
  const code = [...id].reduce((sum, letter) => Math.imul(sum ^ letter.charCodeAt(0), 16_777_619) >>> 0, 2_166_136_261);
  let number = code;
  return Array.from({ length: 6 }, () => {
    const consonant = alphabet[number % alphabet.length];
    number = Math.floor(number / alphabet.length);
    const vowel = vowels[number % vowels.length];
    number = Math.floor(number / vowels.length);
    return consonant + vowel;
  }).join("");
}

type CandidateProfile = Pick<Company, "industry" | "country" | "fundingRound" | "fundingAmountUsd">;
const profiles: readonly CandidateProfile[] = [
  { industry: "Artificial Intelligence", country: "India", fundingRound: "Seed", fundingAmountUsd: 3_450_000 },
  { industry: "CleanTech", country: "Canada", fundingRound: "Series A", fundingAmountUsd: 12_800_000 },
  { industry: "Enterprise Software", country: "Germany", fundingRound: "Series B", fundingAmountUsd: 24_600_000 },
  { industry: "Fintech", country: "Singapore", fundingRound: "Series A", fundingAmountUsd: 8_900_000 },
  { industry: "Healthtech", country: "United Kingdom", fundingRound: "Seed", fundingAmountUsd: 2_750_000 },
];
const nameEndings = ["Veyralon", "Orveniq", "Talumero", "Vesqorin", "Renavelo"];

// Each selected fictional article carries a candidate; the other items model the relevance filter.
type FictionalArticle = { candidate?: Company };

export function createSimulationInput(execution: WorkflowExecution, existing: readonly Company[]): readonly FictionalArticle[] {
  if (execution.scenario === "failure") return [];

  const at = execution.startedAt ?? execution.createdAt;
  const discoveryDate = getSimulationDiscoveryDate(at);
  const token = fictionalNameToken(execution.id);
  const names = new Set(existing.map(({ name }) => name.toLowerCase()));
  const offset = [...execution.id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);

  function candidate(index: number, verification: WikipediaVerificationStatus): Company {
    const profile = profiles[index];
    const coinedName = token.charAt(0).toUpperCase() + token.slice(1, 8) + " " + nameEndings[index];
    let name = coinedName;
    for (let variant = 2; names.has(name.toLowerCase()); variant++) name = coinedName + " " + variant;
    names.add(name.toLowerCase());
    const leadStatus = qualifyCompany(verification);
    return {
      ...profile,
      id: `sim-${execution.id.slice(4)}-${index + 1}`,
      name,
      description: "",
      fundingAmountUsd: profile.fundingAmountUsd + ((offset + index) % 8) * 25_000,
      fundingAnnouncementDate: new Date(Date.parse(discoveryDate) - (1 + index % 3) * dayInMs).toISOString().slice(0, 10),
      discoveryDate,
      discoveredAt: at,
      wikipediaVerificationStatus: verification,
      leadStatus,
      leadScore: scoreBaseByLeadStatus[leadStatus] + ((offset + index * 3) % 21),
    };
  }

  const existingId = existing[0];
  const existingName = existing.findLast(({ id }) => id.startsWith("sim-")) ?? existing[1] ?? existingId;
  const duplicateById = {
    ...existingId, name: "Rediscovered " + existingId.name, description: "", prospect: undefined, wikipediaVerificationStatus: "No Page Found" as const,
    leadStatus: "Qualified" as const, leadScore: 90,
  };
  const rejected = [candidate(3, "Existing Page"), candidate(4, "Needs Review")];

  if (execution.scenario === "no-new-leads") {
    return [...[duplicateById, ...rejected].map((candidate) => ({ candidate })), {}, {}];
  }

  const fresh = [candidate(0, "No Page Found"), candidate(1, "No Page Found"), candidate(2, "No Page Found")];
  const duplicateByName = {
    ...duplicateById, id: `sim-${execution.id.slice(4)}-repeat`, name: `  ${existingName.name.toUpperCase().replaceAll(" ", "  ")}  `,
  };
  const duplicateInBatch = { ...fresh[0], id: `${fresh[0].id}-copy`, name: fresh[0].name.toLowerCase() };
  const articles: FictionalArticle[] = [...fresh, duplicateById, duplicateByName, duplicateInBatch, ...rejected]
    .map((candidate) => ({ candidate }));
  return [...articles, {}, {}];
}

type StepResult = {
  message: string;
  counts: ExecutionStageLog["counts"];
  metrics?: Partial<ExecutionMetrics>;
  additions?: readonly Company[];
};

const count = (label: string, value: number) => ({ label, value });

export function simulateStage(
  stage: StageId,
  articles: readonly FictionalArticle[],
  existing: readonly Company[],
  metrics: WorkflowExecution["metrics"],
): StepResult {
  const selected = articles.filter(({ candidate }) => candidate !== undefined);
  const extracted = selected.flatMap(({ candidate }) => candidate ? [candidate] : []);
  const qualified = extracted.filter(({ wikipediaVerificationStatus }) => qualifyCompany(wikipediaVerificationStatus) === "Qualified");

  switch (stage) {
    case "fetch":
      return { message: `Discovered ${articles.length} fictional news items in the RSS fixture.`, counts: [count("Articles discovered", articles.length)], metrics: { articlesDiscovered: articles.length } };
    case "prepare":
      return { message: `Selected ${selected.length} funding announcements and excluded ${articles.length - selected.length} unrelated items.`, counts: [count("Articles reviewed", articles.length), count("Articles selected", selected.length)], metrics: { articlesSelected: selected.length } };
    case "extract":
      return { message: `Parsed ${extracted.length} structured company candidates from the selected articles.`, counts: [count("Articles parsed", selected.length), count("Companies extracted", extracted.length)], metrics: { companiesExtracted: extracted.length } };
    case "verify": {
      const statuses: readonly WikipediaVerificationStatus[] = ["No Page Found", "Existing Page", "Needs Review"];
      return {
        message: `Assigned fictional Wikipedia verification results to all ${extracted.length} candidates.`,
        counts: statuses.map((status) => count(status, extracted.filter((company) => company.wikipediaVerificationStatus === status).length)),
        metrics: { companiesVerified: extracted.length },
      };
    }
    case "qualify": {
      const excluded = extracted.length - qualified.length;
      return { message: `${qualified.length} met the demo rule. ${excluded} were excluded or require review.`, counts: [count("Prospective leads", qualified.length), count("Excluded or under review", excluded)], metrics: { prospectiveLeads: qualified.length, nonQualifiedCandidates: excluded } };
    }
    case "deduplicate": {
      const unique = uniqueCompanies(existing, qualified).length;
      const duplicates = qualified.length - unique;
      return { message: `Skipped ${duplicates} duplicates by ID or normalized name. ${unique} new leads remain.`, counts: [count("Duplicate leads removed", duplicates), count("New qualified leads", unique)], metrics: { duplicatesRemoved: duplicates } };
    }
    case "save": {
      const ready = (metrics.prospectiveLeads ?? 0) - (metrics.duplicatesRemoved ?? 0);
      return {
        message: ready ? `Prepared ${ready} new records for the simulated save. The batch is committed with the report.` : "No new leads to save. Qualified candidates were already in the database.",
        counts: [count("Records prepared", ready)],
      };
    }
    case "report": {
      const additions = uniqueCompanies(existing, qualified);
      return {
        message: `Generated one simulated notification. ${additions.length} new qualified leads saved locally.`,
        counts: [count("New leads saved", additions.length), count("Simulated reports", 1)],
        metrics: { duplicatesRemoved: qualified.length - additions.length, newLeadsSaved: additions.length },
        additions,
      };
    }
  }
}

export function finishExecution(execution: WorkflowExecution, status: "completed" | "failed" | "interrupted", at: string, reason?: string): WorkflowExecution {
  return {
    ...execution, status, finishedAt: at, reason,
    durationMs: Math.max(0, Date.parse(at) - Date.parse(execution.startedAt ?? execution.createdAt)),
  };
}

export function interruptExecution(execution: WorkflowExecution): WorkflowExecution {
  // Use the last recorded activity rather than counting downtime as run time.
  const at = execution.stageLogs.reduce((latest, stage) => {
    const activity = stage.finishedAt ?? stage.startedAt;
    return activity && activity > latest ? activity : latest;
  }, execution.startedAt ?? execution.createdAt);
  const reason = "The browser was reloaded or closed before the simulation finished. Start a new run to retry.";
  const interrupted = finishExecution(execution, "interrupted", at, reason);
  return {
    ...interrupted,
    stageLogs: interrupted.stageLogs.map((stage) => stage.status === "running"
      ? { ...stage, status: "failed", message: reason, finishedAt: at }
      : stage),
  };
}

export function createWorkflowNotification(execution: WorkflowExecution): SimulatedNotification {
  return {
    id: `${execution.id}-report`,
    executionId: execution.id,
    title: notificationOutcomeTitles[getExecutionOutcome(execution)],
    message: `${executionModesLabels[execution.mode]} · ${getScenarioLabel(execution.scenario)}\n${execution.metrics.newLeadsSaved ?? 0} new qualified leads saved. ${execution.metrics.duplicatesRemoved ?? 0} duplicates skipped.${execution.reason ? "\n" + execution.reason : ""}`,
    createdAt: execution.finishedAt ?? execution.createdAt,
  };
}
