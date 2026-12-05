import { initialCompanies } from "../data/fictional-companies";
import { fundingRoundOrder, type Company } from "../types/company";
import {
  executionModes, executionStatuses, metricKeys, stageIds, workflowScenarios,
  type ExecutionMetrics, type ExecutionStageLog, type SimulatedNotification, type WorkflowExecution, type WorkflowPreferences,
} from "../types/workflow";
import { uniqueCompanies } from "./company-deduplication";
import { scoreBaseByLeadStatus } from "./company-qualification";
import { manualEditsStorageKey, parseManualEdits, type ManualOverrides } from "./manual-edits-storage";
import { defaultWorkflowPreferences, getSimulationDiscoveryDate } from "./workflow-simulation";

export type DemoState = {
  discoveries: readonly Company[];
  executions: readonly WorkflowExecution[];
  notifications: readonly SimulatedNotification[];
  preferences: WorkflowPreferences;
  overrides: ManualOverrides;
};

export type DemoSnapshot = DemoState & { storageStatus: "loading" | "ready" | "unavailable" };

export const emptyDemoState: DemoState = {
  discoveries: [], executions: [], notifications: [], preferences: defaultWorkflowPreferences, overrides: new Map(),
};
export const serverDemoSnapshot: DemoSnapshot = { ...emptyDemoState, storageStatus: "loading" };

export type DemoStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function has(values: readonly string[], value: unknown): boolean {
  return typeof value === "string" && values.includes(value);
}

function validCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function validTimestamp(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value;
}

function validDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && validTimestamp(value + "T00:00:00.000Z");
}

export function isScheduleTime(value: unknown): value is string {
  return typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

const industries = new Set(initialCompanies.map(({ industry }) => industry));

function isDiscovery(value: unknown): value is Company {
  if (!isRecord(value)) return false;
  return typeof value.id === "string" && value.id.startsWith("sim-") &&
    typeof value.name === "string" && value.name.trim().length > 0 &&
    typeof value.country === "string" && value.country.length > 0 &&
    industries.has(value.industry as Company["industry"]) && has(fundingRoundOrder, value.fundingRound) &&
    value.description === "" && value.prospect === undefined &&
    validCount(value.fundingAmountUsd) && value.fundingAmountUsd > 0 &&
    validDate(value.fundingAnnouncementDate) && validDate(value.discoveryDate) &&
    value.fundingAnnouncementDate <= value.discoveryDate && validTimestamp(value.discoveredAt) &&
    value.discoveryDate === getSimulationDiscoveryDate(value.discoveredAt) &&
    value.wikipediaVerificationStatus === "No Page Found" && value.leadStatus === "Qualified" &&
    validCount(value.leadScore) && value.leadScore >= scoreBaseByLeadStatus.Qualified && value.leadScore <= 100;
}

function readStageLog(value: unknown): ExecutionStageLog | undefined {
  if (!isRecord(value)) return;
  const stage = stageIds.find((item) => item === value.stage);
  const status = (["pending", "running", "completed", "failed"] as const).find((item) => item === value.status);
  if (!stage || !status) return;
  const counts = Array.isArray(value.counts) ? value.counts.flatMap((count: unknown) =>
    isRecord(count) && typeof count.label === "string" && validCount(count.value) ? [{ label: count.label, value: count.value }] : [],
  ) : [];

  return {
    stage, status, counts,
    message: typeof value.message === "string" ? value.message : "",
    startedAt: validTimestamp(value.startedAt) ? value.startedAt : undefined,
    finishedAt: validTimestamp(value.finishedAt) ? value.finishedAt : undefined,
  };
}

function readExecution(value: unknown): WorkflowExecution | undefined {
  if (!isRecord(value) || typeof value.id !== "string" || !value.id.startsWith("run-") || !validTimestamp(value.createdAt)) return;
  const mode = executionModes.find((item) => item === value.mode);
  const scenario = workflowScenarios.find((item) => item === value.scenario);
  const status = executionStatuses.find((item) => item === value.status);
  if (!mode || !status) return;

  const metrics: Partial<ExecutionMetrics> = {};
  if (isRecord(value.metrics)) {
    for (const key of metricKeys) {
      const count = value.metrics[key];
      if (validCount(count)) metrics[key] = count;
    }
  }

  const rawStages = Array.isArray(value.stageLogs) ? value.stageLogs.map(readStageLog) : [];
  const stageLogs = stageIds.flatMap((stage) => {
    const log = rawStages.find((item) => item?.stage === stage);
    return log ? [log] : [];
  });
  const scheduledTime = isScheduleTime(value.scheduledTime) ? value.scheduledTime : undefined;
  if ((status === "pending" || status === "running") &&
      (!scenario || stageLogs.length !== stageIds.length || (mode === "scheduled" && !scheduledTime))) return;

  return {
    id: value.id, mode, scenario, status, scheduledTime, metrics, stageLogs, createdAt: value.createdAt,
    startedAt: validTimestamp(value.startedAt) ? value.startedAt : undefined,
    finishedAt: validTimestamp(value.finishedAt) ? value.finishedAt : undefined,
    durationMs: validCount(value.durationMs) ? value.durationMs : undefined,
    reason: typeof value.reason === "string" ? value.reason : undefined,
    discoveredCompanyIds: Array.isArray(value.discoveredCompanyIds)
      ? value.discoveredCompanyIds.filter((id: unknown): id is string => typeof id === "string")
      : [],
  };
}

function readNotification(value: unknown): SimulatedNotification | undefined {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.executionId !== "string" ||
      typeof value.title !== "string" || typeof value.message !== "string" || !validTimestamp(value.createdAt)) return;

  return {
    id: value.id, executionId: value.executionId, title: value.title, message: value.message, createdAt: value.createdAt,
    readAt: validTimestamp(value.readAt) ? value.readAt : undefined,
  };
}

function readPreferences(value: unknown): WorkflowPreferences {
  if (!isRecord(value)) return defaultWorkflowPreferences;
  return {
    mode: executionModes.find((mode) => mode === value.mode) ?? defaultWorkflowPreferences.mode,
    scenario: workflowScenarios.find((scenario) => scenario === value.scenario) ?? defaultWorkflowPreferences.scenario,
    scheduledTime: isScheduleTime(value.scheduledTime) ? value.scheduledTime : defaultWorkflowPreferences.scheduledTime,
  };
}

export function decodeDemoStorage(raw: string | null): DemoState {
  if (!raw) return emptyDemoState;
  let saved: unknown;
  try { saved = JSON.parse(raw); } catch { return emptyDemoState; }
  if (!isRecord(saved)) return emptyDemoState;
  const overrides = parseManualEdits(raw);
  if (saved.version !== 2) return { ...emptyDemoState, overrides };

  const executions: WorkflowExecution[] = [];
  const executionIds = new Set<string>();
  for (const entry of Array.isArray(saved.executions) ? saved.executions : []) {
    const execution = readExecution(entry);
    if (!execution || executionIds.has(execution.id)) continue;
    executionIds.add(execution.id);
    executions.push(execution);
  }
  const discoveries = Array.isArray(saved.discoveries) ? uniqueCompanies(initialCompanies, saved.discoveries.filter(isDiscovery)) : [];
  const notifications: SimulatedNotification[] = [];
  const notifiedExecutions = new Set<string>();
  const notificationIds = new Set<string>();
  for (const entry of Array.isArray(saved.notifications) ? saved.notifications : []) {
    const notification = readNotification(entry);
    if (!notification || notifiedExecutions.has(notification.executionId) || notificationIds.has(notification.id)) continue;
    notifiedExecutions.add(notification.executionId);
    notificationIds.add(notification.id);
    notifications.push(notification);
  }
  return { discoveries, executions, notifications, overrides, preferences: readPreferences(saved.preferences) };
}

export function readDemoStorage(storage: DemoStorage): DemoState {
  return decodeDemoStorage(storage.getItem(manualEditsStorageKey));
}

export function writeDemoStorage(storage: DemoStorage, state: DemoState) {
  // One write pairs a completed execution, its new companies, and its notification.
  storage.setItem(manualEditsStorageKey, JSON.stringify({ ...state, version: 2, overrides: Object.fromEntries(state.overrides) }));
}
