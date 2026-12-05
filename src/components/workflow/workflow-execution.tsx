"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { useDemoData } from "@/context/demo-data-provider";
import { executionModesLabels, isActiveExecution, getScenarioLabel } from "@/lib/workflow-simulation";
import { stageIds, type WorkflowExecution } from "@/types/workflow";
import { WorkflowControls } from "./workflow-controls";
import { WorkflowStages, WorkflowStatus, WorkflowTime } from "./workflow-stages";
import { formatDuration, WorkflowMessages, WorkflowSummary } from "./workflow-summary";

function Elapsed({ startedAt }: { startedAt: string }) {
  const [elapsed, setElapsed] = useState(() => Math.max(0, Date.now() - Date.parse(startedAt)));
  useEffect(() => {
    const interval = window.setInterval(() => setElapsed(Math.max(0, Date.now() - Date.parse(startedAt))), 250);
    return () => window.clearInterval(interval);
  }, [startedAt]);
  return <>{formatDuration(elapsed)}</>;
}

function ExecutionProgress({ execution, last }: { execution?: WorkflowExecution; last?: WorkflowExecution }) {
  const completed = execution?.stageLogs.filter(({ status }) => status === "completed").length ?? 0;
  const percent = Math.round((completed / stageIds.length) * 100);
  const runningStage = execution?.stageLogs.find(({ status }) => status === "running");
  const elapsed = execution?.durationMs;
  const activeStart = isActiveExecution(execution) ? execution?.startedAt : undefined;
  return (
    <Card className="min-w-0 space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Current execution</h2>
        {execution ? <WorkflowStatus status={execution.status} /> : <span className="text-sm text-muted">Ready to run</span>}
      </div>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div className="col-span-2 min-w-0">
          <dt className="text-xs text-muted">Execution ID</dt>
          <dd className="mt-0.5 font-mono text-xs wrap-anywhere">{execution?.id ?? "—"}</dd>
        </div>
        {execution && <div className="col-span-2 min-w-0">
          <dt className="text-xs text-muted">Mode and scenario</dt>
          <dd className="mt-0.5">{executionModesLabels[execution.mode]} · {getScenarioLabel(execution.scenario)}{execution.scheduledTime && ` · ${execution.scheduledTime} IST`}</dd>
        </div>}
        <div>
          <dt className="text-xs text-muted">Start time</dt>
          <dd className="mt-0.5">{execution?.startedAt ? <WorkflowTime value={execution.startedAt} /> : "—"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Elapsed duration</dt>
          <dd className="mt-0.5 tabular-nums">{elapsed !== undefined ? formatDuration(elapsed) : activeStart ? <Elapsed key={activeStart} startedAt={activeStart} /> : "—"}</dd>
        </div>
      </dl>

      <div>
        <label htmlFor="workflow-progress" className="flex items-center justify-between gap-3 text-sm font-medium">
          Overall progress <span className="tabular-nums">{percent}%</span>
        </label>
        <progress id="workflow-progress" aria-label="Overall progress" value={completed} max={stageIds.length} className="mt-2 block h-2.5 w-full overflow-hidden rounded-full bg-slate-100 text-primary [&::-webkit-progress-bar]:bg-slate-100 [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary" />
        <p role="status" className="mt-2 text-xs text-muted">
          {completed} of {stageIds.length} stages complete{runningStage ? " · Running" : ""}
        </p>
      </div>
      <div className="border-t border-line pt-3">
        <h3 className="text-sm font-semibold">Last execution</h3>
        {last ? (
          <div className="mt-1 space-y-1 text-xs leading-relaxed text-muted">
            <p>{executionModesLabels[last.mode]} · {getScenarioLabel(last.scenario)} · {last.status}</p>
            <p className="font-mono wrap-anywhere">{last.id}</p>
            {last.finishedAt && <p><WorkflowTime value={last.finishedAt} /> · {last.metrics.newLeadsSaved === undefined ? "Lead count unavailable" : `${last.metrics.newLeadsSaved} new leads saved`}</p>}
          </div>
        ) : <p className="mt-1 text-xs text-muted">No finished demo runs yet.</p>}
      </div>
    </Card>
  );
}

export function WorkflowExecutionPanel() {
  const { executions, notifications } = useDemoData();
  const current = executions[0];
  const last = executions.find((execution) => !isActiveExecution(execution));
  const summary = current && !isActiveExecution(current) ? current : undefined;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <WorkflowControls />
        <ExecutionProgress execution={current} last={last} />
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <WorkflowStages execution={current} />
        <div className="min-w-0 space-y-4">
          {summary && <WorkflowSummary execution={summary} notification={notifications.find(({ executionId }) => executionId === summary.id)} />}
          <WorkflowMessages execution={current} />
        </div>
      </div>
    </div>
  );
}
