import assert from "node:assert/strict";
import { test } from "node:test";
import { demoDiscoveryPeriod, initialCompanies } from "../src/data/fictional-companies";
import { createCompaniesCsv } from "../src/lib/company-csv";
import { uniqueCompanies } from "../src/lib/company-deduplication";
import { filterCompanies, paginateCompanies, sortCompanies } from "../src/lib/company-directory";
import { calculateLeadQualificationRate, calculateTotalFundingUsd } from "../src/lib/company-metrics";
import { createCompanyEditDraft, getCompanyProspect, getOutreachStatus } from "../src/lib/company-prospect";
import { qualifyCompany, scoreBaseByLeadStatus } from "../src/lib/company-qualification";
import { serializeCsv } from "../src/lib/csv";
import { getDiscoveryTrend, getFundingRoundDistribution, getIndustryDistribution, getVerificationBreakdown } from "../src/lib/dashboard-analytics";
import { decodeDemoStorage, emptyDemoState } from "../src/lib/demo-storage";
import { createDemoStore } from "../src/lib/demo-store";
import { createExecutionsCsv } from "../src/lib/execution-csv";
import { emptyExecutionFilters, filterExecutions, getExecutionStatistics, sortExecutions } from "../src/lib/execution-history";
import { applyManualEdits, manualEditsStorageKey } from "../src/lib/manual-edits-storage";
import { validateCompanyEdit } from "../src/lib/prospect-validation";
import { createExecution, defaultWorkflowPreferences } from "../src/lib/workflow-simulation";
import { executionModes, stageIds, workflowScenarios, type WorkflowExecution } from "../src/types/workflow";

const sample = initialCompanies[0];
const start = "2026-12-05T18:30:00.000Z";

function fixture() {
  const values = new Map<string, string>();
  const timers = new Map<number, { callback: () => void; delay: number }>();
  let timestamp = Date.parse(start);
  let nextTimer = 0;
  let nextRun = 0;
  let failure: "read" | "write" | undefined;

  function makeStore(getLocks?: () => LockManager | undefined) {
    return createDemoStore(() => ({
      getItem(key) {
        if (failure === "read") throw new Error("Storage denied");
        return values.get(key) ?? null;
      },
      setItem(key, value) {
        if (failure) throw new Error("Storage write failed");
        values.set(key, value);
      },
      removeItem(key) {
        if (failure) throw new Error("Storage removal failed");
        values.delete(key);
      },
    }), {
      now: () => new Date(timestamp).toISOString(),
      id: () => `run-qa-${++nextRun}`,
      schedule(callback, delay) {
        timers.set(++nextTimer, { callback, delay });
        return nextTimer as unknown as ReturnType<typeof setTimeout>;
      },
      cancel(timer) { timers.delete(timer as unknown as number); },
      getLocks: getLocks ?? (() => undefined),
    });
  }

  function step() {
    const next = timers.entries().next();
    if (next.done) return false;
    const [id, { callback, delay }] = next.value;
    timers.delete(id);
    timestamp += delay;
    callback();
    return true;
  }

  return {
    values, timers, makeStore, step,
    flush() { while (step()) { /* Advance one simulation timer at a time. */ } },
    fail(kind?: typeof failure) { failure = kind; },
  };
}

test("seed totals, unique IDs and names, dates, qualification, scores and defaults", () => {
  assert.equal(initialCompanies.length, 100);
  assert.equal(uniqueCompanies([], initialCompanies).length, 100);
  assert.equal(calculateTotalFundingUsd(initialCompanies), 2_218_950_000);
  assert.equal(calculateLeadQualificationRate(initialCompanies), 40);
  assert.deepEqual(getVerificationBreakdown(initialCompanies).map(({ count }) => count), [40, 45, 15]);
  assert.deepEqual(["Qualified", "Not Qualified", "Under Review"].map((status) =>
    initialCompanies.filter((company) => company.leadStatus === status).length), [40, 45, 15]);
  for (const company of initialCompanies) {
    assert.equal(company.leadStatus, qualifyCompany(company.wikipediaVerificationStatus));
    const base = scoreBaseByLeadStatus[company.leadStatus];
    assert.ok(Number.isInteger(company.leadScore) && company.leadScore >= base && company.leadScore <= base + 20);
    assert.ok(Number.isSafeInteger(company.fundingAmountUsd) && company.fundingAmountUsd > 0);
    for (const date of [company.discoveryDate, company.fundingAnnouncementDate]) {
      assert.equal(new Date(date).toISOString().slice(0, 10), date);
    }
    assert.ok(company.fundingAnnouncementDate <= company.discoveryDate);
    const prospect = getCompanyProspect(company);
    for (const contact of [prospect.primaryContact, prospect.secondaryContact]) {
      assert.deepEqual(Object.values(contact), ["", "", "", ""]);
    }
    assert.equal(prospect.leadPriority, "Not Assigned");
    assert.equal(prospect.researchStatus, "Not Started");
    assert.equal(getOutreachStatus(prospect), "Not Contacted");
  }
});

test("all analytics reconcile with the seed and handle no companies", () => {
  assert.equal(calculateLeadQualificationRate([]), 0);
  assert.equal(calculateTotalFundingUsd([]), 0);
  assert.deepEqual(getDiscoveryTrend([], demoDiscoveryPeriod), []);
  assert.deepEqual(getIndustryDistribution([]), []);
  const trend = getDiscoveryTrend(initialCompanies, demoDiscoveryPeriod);
  assert.equal(trend.length, 30);
  assert.equal(trend.reduce((sum, day) => sum + day.companies, 0), 100);
  assert.equal(trend.reduce((sum, day) => sum + day.qualified, 0), 40);
  assert.ok(trend.some(({ companies }) => companies === 0));
  assert.equal(getIndustryDistribution(initialCompanies).reduce((sum, group) => sum + group.count, 0), 100);
  const funding = getFundingRoundDistribution(initialCompanies);
  assert.equal(funding.reduce((sum, group) => sum + group.count, 0), 100);
  assert.equal(funding.reduce((sum, group) => sum + group.fundingUsd, 0), 2_218_950_000);
});

test("an unusually distant discovery does not allocate millions of empty chart points", () => {
  const trend = getDiscoveryTrend([...initialCompanies, { ...sample, discoveryDate: "9999-12-31" }], demoDiscoveryPeriod);
  assert.ok(trend.length <= 366);
  assert.equal(trend.at(-1)?.date, "9999-12-31");
  assert.equal(trend.reduce((sum, day) => sum + day.companies, 0), 101);
});

test("deduplication handles IDs, normalized names and repeated candidates", () => {
  const fresh = { ...sample, id: "sim-qa", name: "QA Invention" };
  assert.deepEqual(uniqueCompanies([sample], [
    { ...fresh, id: sample.id },
    { ...fresh, name: ` ${sample.name.toUpperCase().replaceAll(" ", "  ")} ` },
    fresh,
    { ...fresh, id: "sim-qa-duplicate", name: "  ｑａ  invention " },
  ]), [fresh]);
});

test("company directory search, combined filters, sorting and pagination", () => {
  const draft = createCompanyEditDraft(sample);
  draft.prospect.primaryContact.fullName = "  Fictional Tester ";
  draft.prospect.secondaryContact.designation = "Portfolio Researcher";
  draft.prospect.emailSent = true;
  draft.prospect.leadPriority = "High";
  draft.prospect.researchStatus = "Completed";
  const enriched = { ...sample, prospect: { ...draft.prospect, lastManuallyUpdatedAt: start } };
  const companies = [enriched, ...initialCompanies.slice(1)];
  assert.deepEqual(filterCompanies(companies, "  FICTIONAL  RESEARCHER ", {
    leadPriority: "High", outreachStatus: "Email Sent", researchStatus: "Completed", industry: sample.industry,
  }), [enriched]);
  assert.deepEqual(filterCompanies(companies, "fictional researcher", { leadPriority: "Low" }), []);
  for (const pageSize of [10, 25, 50] as const) {
    const page = paginateCompanies(companies, 99, pageSize);
    assert.equal(page.rows.length, pageSize);
    assert.equal(page.currentPage, 100 / pageSize);
    assert.equal(page.lastRecord, 100);
    assert.equal(paginateCompanies([], 99, pageSize).firstRecord, 0);
  }
  for (const direction of ["ascending", "descending"] as const) {
    const sorted = sortCompanies(companies, { field: "fundingAmountUsd", direction });
    const difference = sorted[sorted.length - 1].fundingAmountUsd - sorted[0].fundingAmountUsd;
    assert.equal(difference > 0, direction === "ascending");
  }
  assert.equal(companies[0], enriched);
});

test("prospect validation, trimming, optional fields and derived outreach states", () => {
  const draft = createCompanyEditDraft(sample);
  draft.prospect.primaryContact.fullName = " ".repeat(2) + "x".repeat(121);
  draft.prospect.primaryContact.email = "invalid";
  draft.prospect.primaryContact.linkedinUrl = "javascript:alert(1)";
  draft.prospect.secondaryContact.linkedinUrl = "https://linkedin.com.example.test/in/demo";
  draft.prospect.wikipediaDraftUrl = "https://en.wikipedia.org/wiki/Published";
  draft.prospect.lastContactedDate = "2026-02-29";
  assert.equal(Object.keys(validateCompanyEdit(draft).errors).length, 6);
  draft.prospect.primaryContact = { fullName: "  Fictional QA ", designation: "", email: "demo@example.invalid", linkedinUrl: "" };
  draft.prospect.secondaryContact.linkedinUrl = "https://www.linkedin.com/in/sample";
  draft.prospect.wikipediaDraftUrl = "https://en.wikipedia.org/wiki/Draft:Portfolio";
  draft.prospect.lastContactedDate = "2028-02-29";
  const valid = validateCompanyEdit(draft);
  assert.deepEqual(valid.errors, {});
  assert.equal(valid.value.prospect.primaryContact.fullName, "Fictional QA");
  assert.equal(valid.value.prospect.primaryContact.linkedinUrl, "");
  assert.deepEqual([
    { emailSent: false, linkedinSent: false }, { emailSent: true, linkedinSent: false },
    { emailSent: false, linkedinSent: true }, { emailSent: true, linkedinSent: true },
  ].map(getOutreachStatus), ["Not Contacted", "Email Sent", "LinkedIn Sent", "Both Sent"]);
});

for (const mode of executionModes) {
  for (const scenario of workflowScenarios) {
    test(`simulation ${mode} / ${scenario}`, () => {
      const f = fixture();
      const store = f.makeStore();
      const preferences = { mode, scenario, scheduledTime: "22:15" };
      store.startRun(preferences);
      store.startRun(preferences);
      assert.equal(store.getSnapshot().executions[0].status, "pending");
      f.step();
      assert.equal(store.getSnapshot().executions[0].stageLogs[0].status, "running");
      f.flush();
      const state = store.getSnapshot();
      assert.equal(state.executions.length, 1);
      assert.equal(state.notifications.length, 1);
      assert.equal(f.timers.size, 0);
      const execution = state.executions[0];
      const failed = scenario === "failure";
      assert.equal(execution.mode, mode);
      assert.equal(execution.scheduledTime, mode === "scheduled" ? "22:15" : undefined);
      assert.equal(execution.status, failed ? "failed" : "completed");
      assert.deepEqual(execution.stageLogs.map(({ status }) => status),
        stageIds.map((_, i) => failed ? i === 0 ? "failed" : "pending" : "completed"));
      assert.equal(execution.durationMs, Date.parse(execution.finishedAt!) - Date.parse(execution.startedAt!));
      for (const stage of execution.stageLogs.filter(({ status }) => status !== "pending")) {
        assert.ok(stage.startedAt && stage.finishedAt && stage.finishedAt >= stage.startedAt);
      }
      const expected = scenario === "success" ? [10, 8, 8, 8, 6, 2, 3, 3]
        : scenario === "no-new-leads" ? [5, 3, 3, 3, 1, 2, 1, 0] : Array(8).fill(0);
      assert.deepEqual(Object.values(execution.metrics), expected);
      assert.equal(state.discoveries.length, expected[7]);
      assert.ok(state.discoveries.every((company) => company.leadStatus === "Qualified" &&
        getOutreachStatus(getCompanyProspect(company)) === "Not Contacted" &&
        !getCompanyProspect(company).primaryContact.email && !getCompanyProspect(company).secondaryContact.email));
      assert.equal(new Set(execution.discoveredCompanyIds).size, expected[7]);
      assert.equal(decodeDemoStorage(f.values.get(manualEditsStorageKey)!).discoveries.length, expected[7]);
    });
  }
}

test("repeated runs, manually edited discoveries, notifications and isolated resets", () => {
  const f = fixture();
  f.values.set("unrelated", "untouched");
  const store = f.makeStore();
  const draft = createCompanyEditDraft(sample);
  draft.description = "QA fictional research";
  draft.prospect.researchNotes = "Manual only";
  assert.equal(store.updateCompany(sample.id, draft), "saved");
  store.startRun(defaultWorkflowPreferences);
  assert.equal(store.resetDemo(), "busy");
  f.flush();
  const discovered = store.getSnapshot().discoveries[0];
  const discoveredDraft = { ...draft, description: "QA discovery enrichment" };
  assert.equal(store.updateCompany(discovered.id, discoveredDraft), "saved");
  store.startRun(defaultWorkflowPreferences);
  f.flush();
  const state = store.getSnapshot();
  assert.equal(state.discoveries.length, 6);
  assert.equal(new Set(state.discoveries.map(({ id }) => id)).size, 6);
  assert.equal(state.executions[0].metrics.duplicatesRemoved, 3);
  const enriched = applyManualEdits([sample, ...state.discoveries], state.overrides);
  assert.equal(enriched[0].description, draft.description);
  assert.equal(enriched[0].leadStatus, sample.leadStatus);
  assert.equal(enriched[0].leadScore, sample.leadScore);
  assert.equal(enriched[1].description, discoveredDraft.description);
  store.markNotificationsRead(state.notifications[0].id);
  assert.equal(store.getSnapshot().notifications.filter(({ readAt }) => !readAt).length, 1);
  store.markNotificationsRead();
  const reloaded = f.makeStore();
  reloaded.subscribe(() => {});
  assert.equal(reloaded.getSnapshot().overrides.size, 2);
  assert.equal(reloaded.getSnapshot().executions.length, 2);
  assert.equal(reloaded.getSnapshot().discoveries.length, 6);
  assert.ok(reloaded.getSnapshot().notifications.every(({ readAt }) => readAt));
  reloaded.resetManualEdits();
  const cleared = reloaded.getSnapshot();
  assert.equal(cleared.overrides.size, 0);
  assert.deepEqual(applyManualEdits([sample, ...cleared.discoveries], cleared.overrides), [sample, ...state.discoveries]);
  assert.equal(cleared.executions.length, 2);
  assert.equal(cleared.notifications.length, 2);
  assert.ok(cleared.notifications.every(({ readAt }) => readAt));
  assert.equal(reloaded.resetDemo(), "saved");
  assert.deepEqual(decodeDemoStorage(f.values.get(manualEditsStorageKey) ?? null), emptyDemoState);
  assert.equal(f.values.get("unrelated"), "untouched");
});

test("refresh interrupts a running simulation exactly once and cancels its timer", () => {
  const f = fixture();
  const original = f.makeStore();
  original.startRun(defaultWorkflowPreferences);
  f.step();
  f.step();
  original.dispose();
  assert.equal(f.timers.size, 0);
  const restored = f.makeStore();
  restored.subscribe(() => {});
  restored.refresh();
  f.flush();
  const result = restored.getSnapshot();
  assert.equal(result.executions[0].status, "interrupted");
  assert.equal(result.executions[0].stageLogs[0].status, "completed");
  assert.equal(result.executions[0].stageLogs[1].status, "failed");
  assert.equal(result.notifications.length, 1);
  assert.equal(result.discoveries.length, 0);
});

test("v1 overrides migrate on write; malformed and unsupported state fall back", () => {
  const f = fixture();
  f.values.set(manualEditsStorageKey, JSON.stringify({ version: 1, overrides: {
    [sample.id]: { description: "Legacy QA note", prospect: getCompanyProspect(sample) },
  } }));
  const store = f.makeStore();
  store.subscribe(() => {});
  assert.equal(store.getSnapshot().overrides.get(sample.id)?.description, "Legacy QA note");
  store.setPreferences({ ...defaultWorkflowPreferences, mode: "webhook" });
  assert.equal(JSON.parse(f.values.get(manualEditsStorageKey)!).version, 2);
  assert.equal(store.getSnapshot().overrides.size, 1);
  for (const raw of [null, "{", "[]", '{"version":42,"discoveries":[{}]}']) {
    assert.deepEqual(decodeDemoStorage(raw), emptyDemoState);
  }
  f.fail("read");
  const denied = f.makeStore();
  assert.equal(denied.getSnapshot().storageStatus, "loading");
  denied.subscribe(() => {});
  assert.equal(denied.getSnapshot().storageStatus, "unavailable");
  assert.equal(denied.updateCompany(sample.id, createCompanyEditDraft(sample)), "session");
});

test("a no-op after quota failure preserves session edits until a write succeeds", () => {
  const f = fixture();
  const store = f.makeStore();
  const draft = createCompanyEditDraft(sample);
  draft.description = "Fictional quota test";
  f.fail("write");
  assert.equal(store.updateCompany(sample.id, draft), "session");
  store.setPreferences(defaultWorkflowPreferences);
  assert.equal(store.getSnapshot().storageStatus, "unavailable");
  f.fail();
  store.setPreferences({ ...defaultWorkflowPreferences, scheduledTime: "23:00" });
  assert.equal(store.getSnapshot().storageStatus, "ready");
  assert.equal(decodeDemoStorage(f.values.get(manualEditsStorageKey)!).overrides.get(sample.id)?.description, draft.description);
});

test("CSV preserves quotes, commas, newlines and USD numbers while neutralizing formulas", () => {
  assert.equal(serializeCsv(["H1", "H2", "H3"], [['hello, "demo"\nline', "\u200b =1+1", -25]]),
    '"H1","H2","H3"\r\n"hello, ""demo""\nline","\'\u200b =1+1",-25\r\n');
  const csv = createCompaniesCsv([{ ...sample, description: "@fictional" }]);
  assert.ok(csv.includes(',"\'@fictional",'));
  assert.ok(csv.includes(`,${sample.fundingAmountUsd},"${sample.fundingAnnouncementDate}","${sample.discoveryDate}",`));
  assert.ok(csv.includes('"Fictional demo data"'));
});

test("history statistics, combined inclusive IST filters, missing fields and CSV", () => {
  function item(id: string, status: WorkflowExecution["status"], createdAt: string, durationMs?: number, newLeadsSaved?: number): WorkflowExecution {
    return { ...createExecution(id, defaultWorkflowPreferences, createdAt), status, durationMs, metrics: { newLeadsSaved } };
  }
  const before = item("run-before", "completed", "2026-12-05T18:29:59.999Z", 1000, 3);
  const first = item("run-first", "completed", start, 2000, 0);
  const last = item("run-last", "failed", "2026-12-06T18:29:59.999Z", 800, 0);
  const after = item("run-after", "interrupted", "2026-12-06T18:30:00.000Z");
  const pending = item("run-pending", "pending", start);
  const history = [before, first, last, after, pending];
  assert.deepEqual(getExecutionStatistics(history), { total: 4, successRate: 0.5, newLeadsSaved: 3, missingLeadCounts: true, averageDuration: 1500 });
  assert.equal(getExecutionStatistics([]).successRate, null);
  const sameDay = { ...emptyExecutionFilters, query: " RUN- ", mode: "manual", scenario: "success", from: "2026-12-06", through: "2026-12-06" };
  assert.deepEqual(filterExecutions(history.slice(0, -1), sameDay), [first, last]);
  assert.deepEqual(filterExecutions(history, { ...sameDay, status: "failed" }), [last]);
  assert.deepEqual(sortExecutions([after, first, last], { field: "duration", direction: "ascending" }), [last, first, after]);
  assert.deepEqual(sortExecutions([after, first, last], { field: "duration", direction: "descending" }), [first, last, after]);
  const csv = createExecutionsCsv([{ ...last, startedAt: last.createdAt, reason: "=fictional" }]);
  assert.ok(csv.includes('"Duration (ms)"'));
  assert.ok(csv.includes(`"${last.createdAt}"`));
  assert.ok(csv.includes('"\'=fictional"'));
});

test("a malformed extreme discovery timestamp cannot discard valid saved history", () => {
  const stored = {
    version: 2,
    discoveries: [{
      ...sample, id: "sim-invalid-date", description: "", discoveryDate: demoDiscoveryPeriod.endDate,
      discoveredAt: "+275760-09-13T00:00:00.000Z", leadStatus: "Qualified",
      leadScore: 90, wikipediaVerificationStatus: "No Page Found",
    }],
    executions: [createExecution("run-valid", defaultWorkflowPreferences, start)],
  };
  const state = decodeDemoStorage(JSON.stringify(stored));
  assert.equal(state.discoveries.length, 0);
  assert.equal(state.executions.length, 1);
});

test("a second open tab without Web Locks does not interrupt a live storage update", () => {
  const f = fixture();
  const owner = f.makeStore();
  const observer = f.makeStore();
  observer.subscribe(() => {});
  owner.startRun(defaultWorkflowPreferences);
  f.step();
  observer.refresh();
  assert.equal(observer.getSnapshot().executions[0].status, "running");
  f.flush();
  observer.refresh();
  assert.equal(observer.getSnapshot().executions[0].status, "completed");
  assert.equal(observer.getSnapshot().notifications.length, 1);
});
