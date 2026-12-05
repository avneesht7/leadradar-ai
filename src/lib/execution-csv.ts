import { metricKeys, type WorkflowExecution } from "../types/workflow";
import { downloadCsv, serializeCsv } from "./csv";
import { istCalendarDate } from "./execution-history";
import { executionModesLabels, getScenarioLabel } from "./workflow-simulation";

const headers = [
  "Execution ID", "Mode", "Scenario", "Status", "Start timestamp (ISO UTC)", "Completion timestamp (ISO UTC)",
  "Duration (ms)", "Articles discovered", "Articles selected", "Companies extracted", "Companies verified",
  "Prospective leads", "Excluded or review-required candidates", "Duplicate leads removed", "New leads saved",
  "Failure or interruption reason", "Data source",
];

export function createExecutionsCsv(executions: readonly WorkflowExecution[]) {
  return serializeCsv(headers, executions.map((execution) => [
    execution.id, executionModesLabels[execution.mode], execution.scenario ? getScenarioLabel(execution.scenario) : "",
    execution.status, execution.startedAt ?? "", execution.finishedAt ?? "", execution.durationMs ?? "",
    ...metricKeys.map((key) => execution.metrics[key] ?? ""),
    execution.status === "failed" || execution.status === "interrupted" ? execution.reason ?? "" : "",
    "Fictional demo data",
  ]));
}

export function downloadExecutionsCsv(executions: readonly WorkflowExecution[], scope: "all" | "filtered") {
  const date = istCalendarDate(new Date().toISOString());
  downloadCsv(createExecutionsCsv(executions), `leadradar-ai-demo-executions-${scope}-${date}.csv`);
}
