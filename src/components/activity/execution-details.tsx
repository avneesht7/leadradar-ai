import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { WorkflowStages } from "@/components/workflow/workflow-stages";
import { WorkflowMessages, WorkflowSummary } from "@/components/workflow/workflow-summary";
import type { SimulatedNotification, WorkflowExecution } from "@/types/workflow";

export function ExecutionDetails({ execution, notification, onClose }: {
  execution: WorkflowExecution;
  notification?: SimulatedNotification;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const mounted = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    mounted.current = true;
    if (element && !element.open) element.showModal();
    close.current?.focus({ preventScroll: true });
    return () => {
      mounted.current = false;
      if (element?.open) element.close();
    };
  }, []);

  return (
    <dialog ref={dialog} onClose={() => {
      if (mounted.current && !dialog.current?.open) onClose();
    }} aria-labelledby={titleId} className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto overscroll-contain rounded-2xl border border-line bg-canvas text-ink shadow-xl backdrop:bg-sidebar/55">
      <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-line bg-surface px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <h2 id={titleId} className="text-lg font-semibold">Historical execution details</h2>
          <p className="mt-0.5 text-xs text-muted">Saved snapshot · Fictional demo data</p>
        </div>
        <button ref={close} type="button" aria-label="Close execution details" onClick={() => dialog.current?.close()} className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-line text-muted hover:bg-canvas hover:text-ink">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="grid items-start gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="min-w-0 space-y-4">
          <WorkflowSummary execution={execution} notification={notification} historical />
          <WorkflowMessages execution={execution} historical />
        </div>
        <WorkflowStages execution={execution} historical />
      </div>
    </dialog>
  );
}
