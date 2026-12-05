import { Clock3, FlaskConical, Play, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { useDemoData } from "@/context/demo-data-provider";
import { isScheduleTime } from "@/lib/demo-storage";
import { executionModesLabels, isActiveExecution, scenarioLabels } from "@/lib/workflow-simulation";
import { executionModes, workflowScenarios } from "@/types/workflow";

const inputStyle = "mt-1.5 block h-10 w-full min-w-0 rounded-lg border border-line bg-surface px-2.5 text-sm font-normal disabled:opacity-60";
const scheduleFormatter = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" });

export function WorkflowControls() {
  const { executions, preferences, setPreferences, startRun, storageStatus, resetDemo } = useDemoData();
  const active = executions.some(isActiveExecution);
  const disabled = active || storageStatus === "loading";
  const dialog = useRef<HTMLDialogElement>(null);
  const resetTrigger = useRef<HTMLButtonElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const [resetFeedback, setResetFeedback] = useState("");

  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Run configuration</h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
          <FlaskConical size={14} aria-hidden="true" /> Demo Mode
        </span>
      </div>

      {storageStatus === "unavailable" && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="status">Browser storage is unavailable. Updates can apply for this session only.</p>}

      <form className="space-y-4" onSubmit={(event) => {
        event.preventDefault();
        if (!disabled) {
          setResetFeedback("");
          const enteredTime = new FormData(event.currentTarget).get("scheduledTime");
          const selected = isScheduleTime(enteredTime) ? { ...preferences, scheduledTime: enteredTime } : preferences;
          if (selected.scheduledTime !== preferences.scheduledTime) setPreferences(selected);
          startRun(selected);
        }
      }}>
        <div className="grid gap-3 min-[480px]:grid-cols-2">
          <label className="min-w-0 text-sm font-semibold">
            Execution mode
            <select value={preferences.mode} disabled={disabled} className={inputStyle} onChange={(event) => {
              const mode = executionModes.find((mode) => mode === event.target.value);
              if (mode) setPreferences({ ...preferences, mode });
            }}>
              {executionModes.map((mode) => <option key={mode} value={mode}>{executionModesLabels[mode]}</option>)}
            </select>
          </label>
          <label className="min-w-0 text-sm font-semibold">
            Scenario
            <select value={preferences.scenario} disabled={disabled} className={inputStyle} onChange={(event) => {
              const scenario = workflowScenarios.find((scenario) => scenario === event.target.value);
              if (scenario) setPreferences({ ...preferences, scenario });
            }}>
              {workflowScenarios.map((scenario) => <option key={scenario} value={scenario}>{scenarioLabels[scenario]}</option>)}
            </select>
          </label>
        </div>

        <div className="space-y-2 rounded-lg border border-line bg-canvas p-3.5 text-sm leading-relaxed text-muted">
          {preferences.mode === "manual" && <p>Simulates starting the workflow from the n8n editor. All candidates and results are fictional.</p>}
          {preferences.mode === "webhook" && (
            <>
              <p className="font-mono text-xs font-semibold wrap-anywhere text-ink">POST /api/workflow/execute</p>
              <p>Illustrative authenticated endpoint · Not implemented. This mode runs locally without making a request.</p>
            </>
          )}
          {preferences.mode === "scheduled" && (
            <>
              <label className="block max-w-52 font-semibold text-ink">
                Illustrative time (IST)
                <input
                  type="time" name="scheduledTime" step={60} aria-describedby="scheduled-time-help"
                  value={preferences.scheduledTime} disabled={disabled} className={inputStyle}
                  onInput={(event) => {
                    const scheduledTime = event.currentTarget.value;
                    if (scheduledTime !== preferences.scheduledTime) setPreferences({ ...preferences, scheduledTime });
                  }}
                  onChange={(event) => {
                    const scheduledTime = event.currentTarget.value;
                    if (scheduledTime !== preferences.scheduledTime) setPreferences({ ...preferences, scheduledTime });
                  }}
                />
              </label>
              <p id="scheduled-time-help" className="flex items-start gap-2">
                <Clock3 className="mt-0.5 shrink-0" size={16} aria-hidden="true" />
                <span>{scheduleFormatter.format(new Date(`1970-01-01T${preferences.scheduledTime}:00Z`))} IST represents the n8n Schedule Trigger. Run it immediately for the demo. No recurring schedule is created.</span>
              </p>
            </>
          )}
        </div>

        <p className="text-xs text-muted">Simulated scenario · {scenarioLabels[preferences.scenario]}</p>
        <button type="submit" disabled={disabled} aria-label={preferences.mode === "scheduled" ? "Run Demo · Simulate scheduled run now" : "Run Demo"} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-default disabled:opacity-55">
          <Play size={16} aria-hidden="true" />
          {active ? "Execution in progress" : preferences.mode === "scheduled" ? "Run Demo · Simulate now" : "Run Demo"}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <p className="max-w-xs text-xs leading-relaxed text-muted">Manual reset clears enrichment only. Entire demo reset also clears discoveries and run history.</p>
        <button ref={resetTrigger} disabled={disabled} type="button" onClick={() => {
          dialog.current?.showModal();
          cancelButton.current?.focus();
        }} className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-line px-2.5 text-sm font-medium hover:bg-canvas disabled:cursor-default disabled:opacity-50">
          <RotateCcw size={15} aria-hidden="true" /> Reset Entire Demo
        </button>
      </div>
      {resetFeedback && <p role="status" className="text-sm text-muted">{resetFeedback}</p>}

      <dialog ref={dialog} onClose={() => resetTrigger.current?.focus()} aria-labelledby="reset-demo-title" aria-describedby="reset-demo-description" className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-line bg-surface p-5 text-ink shadow-xl backdrop:bg-sidebar/55">
        <h2 id="reset-demo-title" className="text-lg font-semibold">Reset entire demo?</h2>
        <p id="reset-demo-description" className="mt-2 text-sm leading-relaxed text-muted">This restores the original 100 fictional companies and clears discoveries, manual edits, execution history, simulated notifications, and run preferences for this browser.</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button ref={cancelButton} type="button" onClick={() => dialog.current?.close()} className="min-h-10 cursor-pointer rounded-lg border border-line px-3 text-sm font-semibold hover:bg-canvas">Cancel</button>
          <button type="button" disabled={disabled} onClick={() => {
            const result = resetDemo();
            setResetFeedback(result === "saved" ? "Entire demo reset." : result === "session" ? "Demo reset for this session. Browser storage is unavailable." : "Reset is unavailable while a run is active.");
            dialog.current?.close();
          }} className="min-h-10 cursor-pointer rounded-lg bg-red-700 px-3 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50">Confirm demo reset</button>
        </div>
      </dialog>
    </Card>
  );
}
