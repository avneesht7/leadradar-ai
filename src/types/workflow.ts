import type { Company } from "./company";

export const executionModes = ["manual", "webhook", "scheduled"] as const;
export const workflowScenarios = ["success", "no-new-leads", "failure"] as const;
export const stageIds = ["fetch", "prepare", "extract", "verify", "qualify", "deduplicate", "save", "report"] as const;
export const executionStatuses = ["pending", "running", "completed", "failed", "interrupted"] as const;
export const terminalExecutionStatuses = ["completed", "failed", "interrupted"] as const;
export const metricKeys = [
  "articlesDiscovered", "articlesSelected", "companiesExtracted", "companiesVerified",
  "prospectiveLeads", "nonQualifiedCandidates", "duplicatesRemoved", "newLeadsSaved",
] as const;

export type ExecutionMode = (typeof executionModes)[number];
export type WorkflowScenario = (typeof workflowScenarios)[number];
export type StageId = (typeof stageIds)[number];
export type ExecutionStatus = (typeof executionStatuses)[number];
export type TerminalExecutionStatus = (typeof terminalExecutionStatuses)[number];
export type StageStatus = Exclude<ExecutionStatus, "interrupted">;
export type ExecutionMetrics = Record<(typeof metricKeys)[number], number>;

export interface WorkflowPreferences {
  mode: ExecutionMode;
  scenario: WorkflowScenario;
  scheduledTime: string;
}

export interface WorkflowExecution {
  id: string;
  mode: ExecutionMode;
  scenario?: WorkflowScenario;
  scheduledTime?: string;
  status: ExecutionStatus;
  createdAt: string;
  startedAt?: string;
  finishedAt?: string;
  durationMs?: number;
  reason?: string;
  // Older stored reports can lack individual processing counts.
  metrics: Partial<ExecutionMetrics>;
  discoveredCompanyIds: readonly Company["id"][];
  stageLogs: readonly ExecutionStageLog[];
}

export interface ExecutionStageLog {
  stage: StageId;
  status: StageStatus;
  message: string;
  startedAt?: string;
  finishedAt?: string;
  counts: readonly { label: string; value: number }[];
}

export interface SimulatedNotification {
  id: string;
  executionId: WorkflowExecution["id"];
  title: string;
  message: string;
  createdAt: string;
  readAt?: string;
}
