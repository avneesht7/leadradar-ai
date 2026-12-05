import { Bell, Check, CheckCheck, CircleAlert, CircleCheck, Clock3, Inbox, Minus, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { WorkflowTime } from "@/components/workflow/workflow-stages";
import { useDemoData } from "@/context/demo-data-provider";
import { getExecutionOutcome, notificationOutcomeTitles, sortNotifications } from "@/lib/execution-history";
import { executionModesLabels } from "@/lib/workflow-simulation";

const outcomes = {
  newLeads: { icon: CircleCheck, tone: "bg-emerald-50 text-emerald-800" },
  zeroLeads: { icon: Minus, tone: "bg-sky-50 text-sky-800" },
  completed: { icon: CircleCheck, tone: "bg-emerald-50 text-emerald-800" },
  failed: { icon: CircleAlert, tone: "bg-red-50 text-red-800" },
  interrupted: { icon: Clock3, tone: "bg-amber-50 text-amber-900" },
  unknown: { icon: Inbox, tone: "bg-slate-100 text-slate-700" },
};

export function NotificationCenter({ triggerClassName }: { triggerClassName: string }) {
  const { executions, notifications, markNotificationsRead, storageStatus } = useDemoData();
  const panel = useRef<HTMLElement>(null);
  const unreadControl = useRef<HTMLInputElement>(null);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const unread = notifications.filter(({ readAt }) => !readAt).length;
  const visible = sortNotifications(unreadOnly ? notifications.filter(({ readAt }) => !readAt) : notifications);
  const executionsById = new Map(executions.map((execution) => [execution.id, execution]));

  return (
    <>
      <button type="button" popoverTarget="notifications" aria-label={`Notifications, ${unread} unread`} className={`relative ${triggerClassName}`}>
        <Bell size={18} aria-hidden="true" />
        {unread > 0 && (
          <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 min-w-5 rounded-full border border-white bg-primary px-1 text-center text-[10px] leading-4 font-semibold text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
      <section ref={panel} id="notifications" popover="auto" aria-labelledby="notifications-title" className="overflow-hidden rounded-xl border border-line bg-surface text-ink shadow-lg">
        <div className="flex justify-between gap-3 px-4 pt-4 pb-2">
          <div>
            <h2 id="notifications-title" className="text-base font-semibold">Notifications</h2>
            <p className="mt-0.5 text-xs text-muted">Simulated workflow updates · {unread} unread</p>
          </div>
          <button type="button" popoverTarget="notifications" popoverTargetAction="hide" aria-label="Close notifications" className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted hover:bg-canvas hover:text-ink">
            <X size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line px-4 py-2">
          <label className="flex items-center gap-2 text-sm">
            <input ref={unreadControl} type="checkbox" checked={unreadOnly} onChange={(event) => setUnreadOnly(event.target.checked)} className="size-4 accent-primary" />
            Unread only
          </label>
          <button type="button" disabled={!unread} onClick={() => {
            unreadControl.current?.focus();
            markNotificationsRead();
          }} className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-sm text-sm font-semibold text-primary hover:underline disabled:cursor-default disabled:opacity-50">
            <CheckCheck size={16} aria-hidden="true" /> Mark all as read
          </button>
        </div>
        {storageStatus === "unavailable" && (
          <p role="status" className="border-b border-line bg-amber-50 px-4 py-2 text-xs text-amber-900">Read status is available for this session only.</p>
        )}
        {visible.length ? (
          <ul className="max-h-[min(60dvh,28rem)] divide-y divide-line overflow-y-auto overscroll-contain">
            {visible.map((item) => {
              const execution = executionsById.get(item.executionId);
              const outcome = getExecutionOutcome(execution);
              const { icon: Icon, tone } = outcomes[outcome];
              const category = outcome === "unknown" ? undefined : notificationOutcomeTitles[outcome];
              return (
                <li key={item.id} className={`px-4 py-3 ${item.readAt ? "" : "bg-indigo-50/45"}`}>
                  <div className="flex items-start gap-2.5">
                    <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tone}`}><Icon size={16} aria-hidden="true" /></span>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={{ pathname: "/activity", query: { execution: item.executionId } }}
                        onClick={() => {
                          panel.current?.hidePopover();
                          markNotificationsRead(item.id);
                        }}
                        className="rounded-sm text-sm font-semibold wrap-anywhere hover:text-primary hover:underline"
                      >
                        {item.title}
                      </Link>
                      {category && item.title !== category && <p className="mt-0.5 text-xs font-medium">{category}</p>}
                      <p className="mt-1 text-xs leading-relaxed wrap-anywhere whitespace-pre-line text-muted">{item.message}</p>
                      <p className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted">
                        <span><WorkflowTime value={item.createdAt} /></span>
                        {execution && <span>{executionModesLabels[execution.mode]}</span>}
                        <span className={item.readAt ? "" : "font-semibold text-primary"}>{item.readAt ? "Read" : "Unread"}</span>
                      </p>
                      {!item.readAt && (
                        <button type="button" onClick={(event) => {
                          if (unreadOnly) unreadControl.current?.focus();
                          else event.currentTarget.closest("li")?.querySelector("a")?.focus();
                          markNotificationsRead(item.id);
                        }} aria-label={`Mark as read · ${item.title} · ${item.executionId}`} className="mt-1 inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-sm text-xs font-semibold text-primary hover:underline">
                          <Check size={14} aria-hidden="true" /> Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="px-4 py-6 text-center">
            <Inbox size={22} className="mx-auto text-muted" aria-hidden="true" />
            <p className="mt-2 text-sm font-semibold">{storageStatus === "loading" ? "Loading notifications…" : unreadOnly ? "No unread notifications" : "No notifications yet"}</p>
            {storageStatus !== "loading" && !unreadOnly && <p className="mt-1 text-xs text-muted">Finished demo runs appear here.</p>}
          </div>
        )}
      </section>
    </>
  );
}
