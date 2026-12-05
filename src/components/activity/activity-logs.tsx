"use client";

import { Activity, BadgeCheck, Clock3, Download, FlaskConical, SearchX, UsersRound } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { MetricCard } from "@/components/dashboard/metric-card";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { RecordsPagination } from "@/components/ui/records-pagination";
import { formatDuration } from "@/components/workflow/workflow-summary";
import { useDemoData } from "@/context/demo-data-provider";
import { downloadExecutionsCsv } from "@/lib/execution-csv";
import {
  defaultExecutionSort, emptyExecutionFilters, filterExecutions, getExecutionStatistics, isTerminalExecution, sortExecutions,
  type ExecutionSort,
} from "@/lib/execution-history";
import { paginateRecords, type PageSize } from "@/lib/pagination";
import type { WorkflowExecution } from "@/types/workflow";
import { ExecutionDetails } from "./execution-details";
import { ExecutionFilters } from "./execution-filters";
import { ExecutionTable } from "./execution-table";

const numberFormat = new Intl.NumberFormat("en-US");
const percentFormat = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });

function ExecutionStats({ history }: { history: readonly WorkflowExecution[] }) {
  const stats = getExecutionStatistics(history);
  return (
    <section aria-label="Execution statistics" className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
          <FlaskConical size={14} aria-hidden="true" /> Demo Mode
        </span>
        <p className="text-sm text-muted">Terminal runs only. Zero-lead completions count as successful.</p>
      </div>
      <div className="grid gap-4 min-[400px]:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total Executions" icon={Activity} tone="primary" value={numberFormat.format(stats.total)} />
        <MetricCard title="Execution Success Rate" icon={BadgeCheck} tone="success" value={stats.successRate === null ? "—" : percentFormat.format(stats.successRate)} fullValue={stats.successRate === null ? "No terminal executions" : undefined} />
        <MetricCard title="Total New Leads Saved" icon={UsersRound} tone="blue" value={numberFormat.format(stats.newLeadsSaved)} />
        <MetricCard title="Average Execution Duration" icon={Clock3} tone="warning" value={stats.averageDuration === null ? "—" : formatDuration(stats.averageDuration)} fullValue={stats.averageDuration === null ? "No recorded completed durations" : undefined} />
      </div>
      {stats.missingLeadCounts && <p className="text-sm text-muted">The lead total includes runs with a recorded count.</p>}
    </section>
  );
}

function ExecutionExport({ all, filtered }: { all: readonly WorkflowExecution[]; filtered: readonly WorkflowExecution[] }) {
  const [scope, setScope] = useState<"all" | "filtered">("all");
  const records = scope === "all" ? all : filtered;
  return (
    <div className="flex flex-wrap items-end gap-2">
      <label className="min-w-0 text-xs font-medium text-muted">
        Export scope
        <select value={scope} onChange={(event) => setScope(event.target.value === "filtered" ? "filtered" : "all")} className="mt-1 block h-10 w-full rounded-lg border border-line bg-surface px-2.5 text-sm text-ink">
          <option value="all">All executions ({all.length})</option>
          <option value="filtered" disabled={!filtered.length}>Filtered executions ({filtered.length})</option>
        </select>
      </label>
      <button type="button" disabled={!records.length} onClick={() => downloadExecutionsCsv(records, scope)} className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:cursor-default disabled:opacity-50">
        <Download size={16} aria-hidden="true" /> Export CSV
      </button>
    </div>
  );
}

export function ActivityLogs() {
  const { executions, notifications, storageStatus } = useDemoData();
  const params = useSearchParams();
  const router = useRouter();
  const linkedId = params.get("execution");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState(emptyExecutionFilters);
  const [sort, setSort] = useState<ExecutionSort>(defaultExecutionSort);
  const [pageSize, setPageSize] = useState<PageSize>(10);
  const [requestedPage, setRequestedPage] = useState(1);
  const detailTrigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const history = executions.filter(isTerminalExecution);
  const all = sortExecutions(history);
  const matches = sortExecutions(filterExecutions(history, filters), sort);
  const page = paginateRecords(matches, requestedPage, pageSize);
  const inspectedId = linkedId || selectedId;
  const execution = history.find(({ id }) => id === inspectedId);
  const missing = inspectedId && !execution && storageStatus !== "loading";

  function closeDetails() {
    setSelectedId(null);
    if (linkedId) {
      const next = new URLSearchParams(params.toString());
      next.delete("execution");
      router.replace(next.size ? `/activity?${next}` : "/activity", { scroll: false });
    }
    if (detailTrigger.current?.isConnected) detailTrigger.current.focus();
    else heading.current?.focus();
    detailTrigger.current = null;
  }

  return (
    <>
      <ExecutionStats history={history} />
      <ExecutionFilters value={filters} onChange={(field, value) => {
        setFilters((current) => ({ ...current, [field]: value }));
        setRequestedPage(1);
      }} onReset={() => {
        setFilters(emptyExecutionFilters);
        setRequestedPage(1);
      }} />

      <Card className="min-w-0 space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 ref={heading} tabIndex={-1} className="text-base font-semibold">Execution history</h2>
            <p role="status" className="mt-1 text-sm text-muted">{page.total} matching {page.total === 1 ? "execution" : "executions"}</p>
          </div>
          <ExecutionExport all={all} filtered={matches} />
        </div>
        {missing && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <p role="status">This execution is unavailable in the stored history.</p>
            <button type="button" onClick={closeDetails} className="cursor-pointer rounded-sm font-semibold underline">Dismiss</button>
          </div>
        )}
        {page.rows.length ? (
          <>
            <p className="text-xs text-muted 2xl:hidden">Scroll the table horizontally to see all columns.</p>
            <ExecutionTable rows={page.rows} sort={sort} onSort={(field) => {
              setSort((previous) => ({
                field,
                direction: previous.field === field && previous.direction === "descending" ? "ascending" : "descending",
              }));
              setRequestedPage(1);
            }} onView={(id, event) => {
              detailTrigger.current = event.currentTarget;
              setSelectedId(id);
            }} />
          </>
        ) : (
          <div className="rounded-lg border border-dashed border-line bg-canvas">
            <EmptyState
              icon={history.length ? SearchX : Activity}
              title={storageStatus === "loading" ? "Loading execution history…" : history.length ? "No executions match" : "No executions recorded yet"}
              description={storageStatus === "loading" ? "Reading this browser’s saved demo runs." : history.length ? "Try a different search or reset the filters." : "Finished workflow runs will appear here."}
            />
            {storageStatus !== "loading" && !history.length && (
              <p className="pb-5 text-center text-sm"><Link href="/workflow" className="font-semibold text-primary hover:underline">Open Workflow Execution</Link></p>
            )}
          </div>
        )}
        <RecordsPagination label="Execution pagination" page={page} pageSize={pageSize} onPage={setRequestedPage} onPageSize={(size) => {
          setPageSize(size);
          setRequestedPage(1);
        }} />
      </Card>
      {execution && (
        <ExecutionDetails
          key={execution.id}
          execution={execution}
          notification={notifications.find(({ executionId }) => executionId === execution.id)}
          onClose={closeDetails}
        />
      )}
    </>
  );
}
