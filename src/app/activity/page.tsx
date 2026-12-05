import type { Metadata } from "next";
import { Suspense } from "react";
import { ActivityLogs } from "@/components/activity/activity-logs";
import { PageHeading } from "@/components/ui/page-heading";

export const metadata: Metadata = { title: "Activity Logs" };

export default function ActivityPage() {
  return (
    <div className="space-y-6">
      <PageHeading
        title="Activity Logs"
        description="Review completed, failed, and interrupted demo runs, inspect their recorded stages, or export the execution history."
      />
      <Suspense fallback={<p role="status" className="text-sm text-muted">Loading execution history…</p>}>
        <ActivityLogs />
      </Suspense>
    </div>
  );
}
