import { Check, Circle, CircleAlert, Database, FileJson, Filter, ListChecks, LoaderCircle, Newspaper, Send, ShieldCheck, UsersRound } from "lucide-react";
import { Card } from "@/components/ui/card";
import { stages } from "@/lib/workflow-simulation";
import { stageIds, type ExecutionStatus, type StageId, type WorkflowExecution } from "@/types/workflow";

const icons = {
  fetch: Newspaper, prepare: Filter, extract: FileJson, verify: ShieldCheck,
  qualify: UsersRound, deduplicate: ListChecks, save: Database, report: Send,
} satisfies Record<StageId, typeof Newspaper>;

const statusStyles: Record<ExecutionStatus, { label: string; color: string; icon: typeof Circle }> = {
  pending: { label: "Pending", color: "bg-slate-100 text-slate-700", icon: Circle },
  running: { label: "Running", color: "bg-indigo-50 text-indigo-800", icon: LoaderCircle },
  completed: { label: "Completed", color: "bg-emerald-50 text-emerald-800", icon: Check },
  failed: { label: "Failed", color: "bg-red-50 text-red-800", icon: CircleAlert },
  interrupted: { label: "Interrupted", color: "bg-amber-50 text-amber-900", icon: CircleAlert },
};

export function WorkflowStatus({ status }: { status: ExecutionStatus }) {
  const { icon: Icon, label, color } = statusStyles[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}>
      <Icon size={13} aria-hidden="true" className={status === "running" ? "motion-safe:animate-spin" : ""} />
      {label}
    </span>
  );
}

const clock = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
const dateAndClock = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export function WorkflowTime({ value, compact = false }: { value: string; compact?: boolean }) {
  return <time dateTime={value}>{(compact ? clock : dateAndClock).format(new Date(value))}{!compact && " IST"}</time>;
}

export function WorkflowStages({ execution, historical = false }: { execution?: WorkflowExecution; historical?: boolean }) {
  const stageList = historical ? execution?.stageLogs.map(({ stage }) => stage) ?? [] : stageIds;
  return (
    <Card className="min-w-0 p-4 sm:p-5">
      <h2 className="text-base font-semibold">Workflow stages</h2>
      {historical && stageList.length < stageIds.length && (
        <p className="mt-2 text-sm text-muted">
          {stageList.length ? "Some stages were unavailable in this saved snapshot." : "No stage details were stored for this execution."}
        </p>
      )}
      {!!stageList.length && <ol className="mt-4 divide-y divide-line rounded-xl border border-line">
        {stageList.map((key) => {
          const stage = stages[key];
          const log = execution?.stageLogs.find(({ stage }) => stage === key);
          const Icon = icons[key];
          return (
            <li key={key} className={`p-3 sm:p-4 ${log?.status === "running" ? "bg-indigo-50/50" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-canvas text-primary">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold">{stage.title}</h3>
                    <p className="text-xs text-muted">{stage.service} · Simulated</p>
                  </div>
                </div>
                <WorkflowStatus status={log?.status ?? "pending"} />
              </div>
              {log && log.status !== "pending" && (
                <div className="mt-2 space-y-2 sm:ml-12">
                  {log.message && <p className="text-sm leading-relaxed text-muted">{log.message}</p>}
                  {!!log.counts.length && (
                    <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                      {log.counts.map(({ label, value }) => (
                        <div key={label} className="flex gap-1.5"><dt className="text-muted">{label}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>
                      ))}
                    </dl>
                  )}
                  <p className="flex flex-wrap gap-x-3 text-xs text-muted">
                    {log.startedAt && <span>Started <WorkflowTime value={log.startedAt} compact /> IST</span>}
                    {log.finishedAt && <span>Ended <WorkflowTime value={log.finishedAt} compact /> IST</span>}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ol>}
    </Card>
  );
}
