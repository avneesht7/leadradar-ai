import { Send } from "lucide-react";
import { useId } from "react";
import { Card } from "@/components/ui/card";
import { executionModesLabels, getScenarioLabel, stages } from "@/lib/workflow-simulation";
import { metricKeys, type SimulatedNotification, type WorkflowExecution } from "@/types/workflow";
import { WorkflowStatus, WorkflowTime } from "./workflow-stages";

const metricLabels: Record<(typeof metricKeys)[number], string> = {
  articlesDiscovered: "Articles discovered",
  articlesSelected: "Articles selected",
  companiesExtracted: "Companies extracted",
  companiesVerified: "Companies verified",
  prospectiveLeads: "Prospective leads identified",
  nonQualifiedCandidates: "Excluded or under review",
  duplicatesRemoved: "Duplicate leads removed",
  newLeadsSaved: "New qualified leads saved",
};

export function formatDuration(duration: number): string {
  return `${(duration / 1_000).toFixed(1)} s`;
}

export function WorkflowSummary({ execution, notification, historical = false }: {
  execution: WorkflowExecution;
  notification?: SimulatedNotification;
  historical?: boolean;
}) {
  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Execution summary</h2>
        <WorkflowStatus status={execution.status} />
      </div>
      <p className="text-sm text-muted">
        {executionModesLabels[execution.mode]} · {getScenarioLabel(execution.scenario)} · {execution.durationMs === undefined ? "Duration unavailable" : formatDuration(execution.durationMs)}
      </p>
      <p className="font-mono text-xs wrap-anywhere text-muted">{execution.id}</p>
      {historical && (
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div><dt className="text-xs text-muted">Started</dt><dd>{execution.startedAt ? <WorkflowTime value={execution.startedAt} /> : "Unavailable"}</dd></div>
          <div><dt className="text-xs text-muted">Finished</dt><dd>{execution.finishedAt ? <WorkflowTime value={execution.finishedAt} /> : "Unavailable"}</dd></div>
          {execution.scheduledTime && <div><dt className="text-xs text-muted">Illustrative schedule</dt><dd>{execution.scheduledTime} IST</dd></div>}
        </dl>
      )}
      {execution.reason && <p className="rounded-lg border border-line bg-canvas p-3 text-sm leading-relaxed">{execution.reason}</p>}
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
        {metricKeys.map((key) => (
          <div key={key} className="min-w-0 bg-surface p-3">
            <dt className="text-xs leading-snug text-muted">{metricLabels[key]}</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums">
              {execution.metrics[key] ?? <span className="text-sm font-normal text-muted">Unavailable</span>}
            </dd>
          </div>
        ))}
      </dl>
      {notification ? (
        <div className="rounded-lg border border-sky-100 bg-sky-50/70 p-3.5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-sky-900"><Send aria-hidden="true" size={16} /> Telegram preview</h3>
          <p className="mt-2 text-sm font-semibold">{notification.title}</p>
          <p className="mt-1 text-sm leading-relaxed whitespace-pre-line">{notification.message}</p>
          {historical && <p className="mt-2 text-xs text-muted"><WorkflowTime value={notification.createdAt} /></p>}
          <p className="mt-2 text-xs text-sky-900">Simulated notification only. No real Telegram message was sent.</p>
        </div>
      ) : historical && <p className="text-sm text-muted">No simulated Telegram notification was stored for this execution.</p>}
    </Card>
  );
}

export function WorkflowMessages({ execution, historical = false }: { execution?: WorkflowExecution; historical?: boolean }) {
  const titleId = useId();
  const messages = execution?.stageLogs.filter(({ status, message }) => status !== "pending" && message) ?? [];
  return (
    <Card className="min-w-0 p-4 sm:p-5">
      <h2 id={titleId} className="text-base font-semibold">{historical ? "Historical execution messages" : "Live simulated messages"}</h2>
      <div role={historical ? "region" : "log"} aria-labelledby={titleId} aria-relevant={historical ? undefined : "additions text"} className="mt-3">
        {messages.length ? (
          <ol className={`space-y-3 ${historical ? "" : "max-h-88 overflow-y-auto"}`}>
            {messages.map((log) => {
              const timestamp = log.finishedAt ?? log.startedAt;
              return (
                <li key={log.stage} className="border-l-2 border-line pl-3">
                  <p className="text-xs font-medium text-muted">{timestamp && <><WorkflowTime value={timestamp} compact /> IST · </>}{stages[log.stage].title}</p>
                  <p className="mt-1 text-sm leading-relaxed">{log.message}</p>
                </li>
              );
            })}
          </ol>
        ) : <p className="text-sm text-muted">{historical ? "No execution messages were stored." : "Messages appear when the first stage starts."}</p>}
      </div>
    </Card>
  );
}
