import type { LeadPriority, LeadStatus, OutreachStatus, ResearchStatus, WikipediaVerificationStatus } from "@/types/company";

type BadgeStatus = LeadStatus | WikipediaVerificationStatus | LeadPriority | OutreachStatus | ResearchStatus;

const statusStyles: Record<BadgeStatus, string> = {
  "No Page Found": "bg-emerald-50 text-emerald-800",
  Qualified: "bg-emerald-50 text-emerald-800",
  "Existing Page": "bg-slate-100 text-slate-700",
  "Not Qualified": "bg-slate-100 text-slate-700",
  "Needs Review": "bg-amber-50 text-amber-800",
  "Under Review": "bg-amber-50 text-amber-800",
  "Not Assigned": "bg-slate-100 text-slate-700",
  "Very High": "bg-rose-50 text-rose-800",
  High: "bg-amber-50 text-amber-800",
  Medium: "bg-indigo-50 text-indigo-800",
  Low: "bg-slate-100 text-slate-700",
  "Not Contacted": "bg-slate-100 text-slate-700",
  "Email Sent": "bg-sky-50 text-sky-800",
  "LinkedIn Sent": "bg-indigo-50 text-indigo-800",
  "Both Sent": "bg-emerald-50 text-emerald-800",
  "Not Started": "bg-slate-100 text-slate-700",
  "In Progress": "bg-amber-50 text-amber-800",
  Completed: "bg-emerald-50 text-emerald-800",
};

export function StatusBadge({ status }: { status: BadgeStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}>
      {status}
    </span>
  );
}
