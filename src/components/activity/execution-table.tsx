import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import type { MouseEvent } from "react";
import { WorkflowStatus, WorkflowTime } from "@/components/workflow/workflow-stages";
import { formatDuration } from "@/components/workflow/workflow-summary";
import type { ExecutionSort, ExecutionSortField } from "@/lib/execution-history";
import { executionModesLabels, getScenarioLabel } from "@/lib/workflow-simulation";
import type { WorkflowExecution } from "@/types/workflow";

const headingStyle = "px-3 py-3 text-sm font-semibold";
const numberStyle = "px-3 py-3 text-right tabular-nums";
const metricColumns = [
  { key: "companiesExtracted", label: "Companies extracted" },
  { key: "prospectiveLeads", label: "Prospective leads" },
  { key: "duplicatesRemoved", label: "Duplicates removed" },
  { key: "newLeadsSaved", label: "New leads saved", sort: "newLeads" },
] as const;

function Unavailable() {
  return <><span aria-hidden="true">—</span><span className="sr-only">Unavailable</span></>;
}

type ExecutionTableProps = {
  rows: readonly WorkflowExecution[];
  sort: ExecutionSort;
  onSort: (field: ExecutionSortField) => void;
  onView: (id: string, event: MouseEvent<HTMLButtonElement>) => void;
};

export function ExecutionTable({ rows, sort, onSort, onView }: ExecutionTableProps) {
  function sortHeader(field: ExecutionSortField, label: string, alignRight = false) {
    const direction = sort.field === field ? sort.direction : undefined;
    const Icon = direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ChevronsUpDown;
    return (
      <th key={field} scope="col" aria-sort={direction} className={`${headingStyle} ${alignRight ? "text-right" : ""}`}>
        <button type="button" onClick={() => onSort(field)} className={`inline-flex min-h-7 cursor-pointer items-center gap-1.5 rounded-sm text-left hover:text-primary ${direction ? "text-primary" : ""}`}>
          {label}<Icon size={14} className="shrink-0" aria-hidden="true" />
        </button>
      </th>
    );
  }

  return (
    <div tabIndex={0} role="region" aria-label="Execution history table" className="max-w-full overflow-x-auto rounded-lg border border-line focus-visible:outline-offset-2">
      <table className="w-full min-w-[68rem] text-left text-sm">
        <caption className="sr-only">Historical fictional workflow executions</caption>
        <thead className="border-b border-line bg-canvas text-muted">
          <tr>
            <th scope="col" className={headingStyle}>Execution ID</th>
            <th scope="col" className={headingStyle}>Method</th>
            <th scope="col" className={headingStyle}>Scenario</th>
            <th scope="col" className={headingStyle}>Status</th>
            {sortHeader("start", "Start time (IST)")}
            {sortHeader("duration", "Duration", true)}
            {metricColumns.map((column) => "sort" in column
              ? sortHeader(column.sort, column.label, true)
              : <th key={column.key} scope="col" className={`${headingStyle} text-right`}>{column.label}</th>)}
            <th scope="col" className={headingStyle}>Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((execution) => (
            <tr key={execution.id} className="hover:bg-canvas/70">
              <th scope="row" className="px-3 py-3 font-mono text-xs font-medium whitespace-nowrap">{execution.id}</th>
              <td className="px-3 py-3">{executionModesLabels[execution.mode]}</td>
              <td className="px-3 py-3">{getScenarioLabel(execution.scenario)}</td>
              <td className="px-3 py-3 whitespace-nowrap"><WorkflowStatus status={execution.status} /></td>
              <td className="px-3 py-3 whitespace-nowrap text-muted">{execution.startedAt ? <WorkflowTime value={execution.startedAt} /> : <Unavailable />}</td>
              <td className={`${numberStyle} whitespace-nowrap`}>{execution.durationMs === undefined ? <Unavailable /> : formatDuration(execution.durationMs)}</td>
              {metricColumns.map(({ key }) => (
                <td key={key} className={`${numberStyle} ${key === "newLeadsSaved" ? "font-semibold" : ""}`}>
                  {execution.metrics[key] ?? <Unavailable />}
                </td>
              ))}
              <td className="px-3 py-3">
                <button type="button" aria-label={`View details for ${execution.id}`} onClick={(event) => onView(execution.id, event)} className="min-h-8 cursor-pointer rounded-sm font-semibold whitespace-nowrap text-primary hover:underline">View Details</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
