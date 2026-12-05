import { RotateCcw } from "lucide-react";
import { useRef, useState } from "react";

type ResetManualEditsProps = {
  ready: boolean;
  onReset: () => boolean;
};

export function ResetManualEdits({ ready, onReset }: ResetManualEditsProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const [message, setMessage] = useState("");

  return (
    <div className="flex flex-wrap items-center gap-2">
      {message && <p role="status" className="text-sm text-muted">{message}</p>}
      <button
        ref={trigger}
        disabled={!ready}
        type="button"
        onClick={() => {
          dialog.current?.showModal();
          cancel.current?.focus();
        }}
        className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-3 text-sm font-medium text-muted hover:text-ink disabled:opacity-50"
      >
        <RotateCcw size={15} aria-hidden="true" /> Reset Manual Edits
      </button>

      <dialog
        ref={dialog}
        onClose={() => trigger.current?.focus()}
        aria-labelledby="reset-manual-title"
        aria-describedby="reset-manual-description"
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-line bg-surface p-5 shadow-xl backdrop:bg-sidebar/55"
      >
        <h2 id="reset-manual-title" className="text-lg font-semibold">Reset manual edits?</h2>
        <p id="reset-manual-description" className="mt-2 text-sm leading-relaxed text-muted">
          This clears manual prospect information and restores the original descriptions. It keeps discovered companies, execution history, simulated notifications, and qualification metrics.
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button ref={cancel} type="button" onClick={() => dialog.current?.close()} className="min-h-10 cursor-pointer rounded-lg border border-line px-3 text-sm font-semibold hover:bg-canvas">Cancel</button>
          <button type="button" onClick={() => {
            const persisted = onReset();
            setMessage(persisted ? "Manual edits reset." : "Manual edits reset for this session only. Browser storage is unavailable.");
            dialog.current?.close();
          }} className="min-h-10 cursor-pointer rounded-lg bg-red-700 px-3 text-sm font-semibold text-white hover:bg-red-800">Confirm reset</button>
        </div>
      </dialog>
    </div>
  );
}
