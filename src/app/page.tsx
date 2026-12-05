import { OverviewAnalytics } from "@/components/dashboard/overview-analytics";
import { OverviewMetrics } from "@/components/dashboard/overview-metrics";
import { RecentCompanies } from "@/components/dashboard/recent-companies";
import { PageHeading } from "@/components/ui/page-heading";

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <PageHeading
        title="Lead Intelligence Overview"
        description="Track lead discovery, funding activity, and company verification across the LeadRadar AI workflow."
      />

      <OverviewMetrics />

      <OverviewAnalytics />
      <RecentCompanies />
    </div>
  );
}
