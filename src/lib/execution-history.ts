import type { SimulatedNotification, TerminalExecutionStatus, WorkflowExecution } from "../types/workflow";

export type ExecutionFilters = {
  query: string;
  mode: string;
  status: string;
  scenario: string;
  from: string;
  through: string;
};

export type ExecutionSortField = "start" | "duration" | "newLeads";
export type ExecutionSort = { field: ExecutionSortField; direction: "ascending" | "descending" };

export const emptyExecutionFilters: ExecutionFilters = {
  query: "", mode: "", status: "", scenario: "", from: "", through: "",
};
export const defaultExecutionSort: ExecutionSort = { field: "start", direction: "descending" };

const istOffsetMs = (5 * 60 + 30) * 60_000;

export function istCalendarDate(isoTimestamp: string): string {
  return new Date(Date.parse(isoTimestamp) + istOffsetMs).toISOString().slice(0, 10);
}

export function isTerminalExecution(execution: WorkflowExecution): execution is WorkflowExecution & { status: TerminalExecutionStatus } {
  return execution.status === "completed" || execution.status === "failed" || execution.status === "interrupted";
}

export function hasValidDuration(value: number | undefined): value is number {
  return value !== undefined && Number.isFinite(value) && value >= 0;
}

export function getExecutionStatistics(executions: readonly WorkflowExecution[]) {
  const terminal = executions.filter(isTerminalExecution);
  const completed = terminal.filter(({ status }) => status === "completed");
  const durations = completed.map(({ durationMs }) => durationMs).filter(hasValidDuration);
  const savedLeads = terminal.map(({ metrics }) => metrics.newLeadsSaved);
  return {
    total: terminal.length,
    successRate: terminal.length ? completed.length / terminal.length : null,
    newLeadsSaved: savedLeads.reduce<number>((total, count) => total + (count ?? 0), 0),
    missingLeadCounts: savedLeads.some((count) => count === undefined),
    averageDuration: durations.length ? durations.reduce((total, value) => total + value, 0) / durations.length : null,
  };
}

export function filterExecutions(executions: readonly WorkflowExecution[], filters: ExecutionFilters) {
  const query = filters.query.trim().toLowerCase();
  return executions.filter((execution) => {
    if (query && !execution.id.toLowerCase().includes(query)) return false;
    if (filters.mode && execution.mode !== filters.mode) return false;
    if (filters.status && execution.status !== filters.status) return false;
    if (filters.scenario && execution.scenario !== filters.scenario) return false;
    if (!filters.from && !filters.through) return true;

    const day = istCalendarDate(execution.startedAt ?? execution.createdAt);
    return (!filters.from || day >= filters.from) && (!filters.through || day <= filters.through);
  });
}

function sortValue(execution: WorkflowExecution, field: ExecutionSortField) {
  if (field === "duration") return execution.durationMs;
  if (field === "newLeads") return execution.metrics.newLeadsSaved;
  return Date.parse(execution.startedAt ?? execution.createdAt);
}

export function sortExecutions(executions: readonly WorkflowExecution[], sort: ExecutionSort = defaultExecutionSort) {
  const direction = sort.direction === "ascending" ? 1 : -1;
  return [...executions].sort((first, second) => {
    const a = sortValue(first, sort.field);
    const b = sortValue(second, sort.field);
    if (a === undefined && b !== undefined) return 1;
    if (a !== undefined && b === undefined) return -1;
    return ((a ?? 0) - (b ?? 0)) * direction ||
      second.createdAt.localeCompare(first.createdAt) || first.id.localeCompare(second.id);
  });
}

export function sortNotifications(notifications: readonly SimulatedNotification[]) {
  return [...notifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
}

export function getExecutionOutcome(execution: WorkflowExecution | undefined) {
  if (execution?.status === "failed") return "failed";
  if (execution?.status === "interrupted") return "interrupted";
  if (execution?.status === "completed") {
    if (execution.metrics.newLeadsSaved === 0) return "zeroLeads";
    if ((execution.metrics.newLeadsSaved ?? 0) > 0) return "newLeads";
    return "completed";
  }
  return "unknown";
}

export const notificationOutcomeTitles = {
  newLeads: "Discovery completed · New leads saved",
  zeroLeads: "Execution completed · No new leads",
  completed: "Execution completed",
  failed: "Execution failed",
  interrupted: "Execution interrupted",
  unknown: "Simulated notification",
};
