import type { Metadata } from "next";
import { PageHeading } from "@/components/ui/page-heading";
import { WorkflowExecutionPanel } from "@/components/workflow/workflow-execution";

export const metadata: Metadata = { title: "Workflow Execution" };

export default function WorkflowPage() {
  return (
    <div className="space-y-6">
      <PageHeading
        title="Workflow Execution"
        description="Simulate the funding-news workflow, follow its eight stages, and review the leads saved to the local demo."
      />
      <WorkflowExecutionPanel />
    </div>
  );
}
