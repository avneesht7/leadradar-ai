import { RotateCcw, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { ExecutionFilters as Filters } from "@/lib/execution-history";
import { executionModesLabels, scenarioLabels } from "@/lib/workflow-simulation";
import { executionModes, terminalExecutionStatuses, workflowScenarios } from "@/types/workflow";

const selectFields = [
  { field: "mode", label: "Execution mode", options: executionModes.map((value) => ({ value, label: executionModesLabels[value] })) },
  { field: "status", label: "Execution status", options: terminalExecutionStatuses.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) })) },
  { field: "scenario", label: "Scenario", options: workflowScenarios.map((value) => ({ value, label: scenarioLabels[value] })) },
] as const;

const textInput = "mt-1.5 block h-10 w-full min-w-0 rounded-lg border border-line bg-surface px-2.5 text-sm font-normal";

export function ExecutionFilters({ value, onChange, onReset }: {
  value: Filters;
  onChange: (field: keyof Filters, value: string) => void;
  onReset: () => void;
}) {
  const invalidRange = Boolean(value.from && value.through && value.from > value.through);
  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1 basis-56 text-sm font-semibold">
          Search execution ID
          <span className="relative block">
            <Search size={17} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
            <input type="search" value={value.query} onChange={(event) => onChange("query", event.target.value)} placeholder="e.g. run-…" className={`${textInput} pl-10 placeholder:text-muted`} />
          </span>
        </label>
        <button type="button" onClick={onReset} disabled={!Object.values(value).some(Boolean)} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-line px-3 text-sm font-semibold hover:bg-canvas disabled:cursor-default disabled:opacity-50">
          <RotateCcw size={16} aria-hidden="true" /> Reset Filters
        </button>
      </div>
      <div className="grid gap-3 min-[460px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {selectFields.map(({ field, label, options }) => (
          <label key={field} className="min-w-0 text-sm font-medium">
            {label}
            <select value={value[field]} onChange={(event) => onChange(field, event.target.value)} className={textInput}>
              <option value="">All</option>
              {options.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
        ))}
        <label className="min-w-0 text-sm font-medium">
          From date (IST)
          <input type="date" value={value.from} onInput={(event) => onChange("from", event.currentTarget.value)} onChange={(event) => onChange("from", event.target.value)} aria-invalid={invalidRange} aria-describedby={invalidRange ? "execution-date-error" : undefined} className={textInput} />
        </label>
        <label className="min-w-0 text-sm font-medium">
          Through date (IST)
          <input type="date" value={value.through} onInput={(event) => onChange("through", event.currentTarget.value)} onChange={(event) => onChange("through", event.target.value)} aria-invalid={invalidRange} aria-describedby={invalidRange ? "execution-date-error" : undefined} className={textInput} />
        </label>
      </div>
      {invalidRange && <p id="execution-date-error" role="alert" className="text-sm text-red-700">The through date must be on or after the from date.</p>}
    </Card>
  );
}
