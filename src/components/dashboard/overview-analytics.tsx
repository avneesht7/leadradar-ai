"use client";

import { ChartBar, ChartColumn, ChartLine, ShieldCheck } from "lucide-react";
import { useDemoData } from "@/context/demo-data-provider";
import { demoDiscoveryPeriod } from "@/data/fictional-companies";
import { countQualifiedLeads } from "@/lib/company-metrics";
import {
  getDiscoveryTrend,
  getFundingRoundDistribution,
  getIndustryDistribution,
  getVerificationBreakdown,
} from "@/lib/dashboard-analytics";
import { DashboardPanel } from "./dashboard-panel";
import { DiscoveryTrendChart } from "./charts/discovery-trend-chart";
import { FundingRoundChart } from "./charts/funding-round-chart";
import { IndustryChart } from "./charts/industry-chart";
import { VerificationChart } from "./charts/verification-chart";

export function OverviewAnalytics() {
  const { companies } = useDemoData();
  const hasData = companies.length > 0;

  return (
    <section aria-label="Discovery analytics" className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <DashboardPanel
        title="Lead Discovery Trends"
        icon={ChartLine}
        hasData={hasData}
        emptyDescription="Daily counts will appear after the demo discovers companies."
      >
        {hasData && (
          <DiscoveryTrendChart
            data={getDiscoveryTrend(companies, demoDiscoveryPeriod)}
            totalCompanies={companies.length}
            qualifiedLeads={countQualifiedLeads(companies)}
          />
        )}
      </DashboardPanel>
      <DashboardPanel
        title="Wikipedia Verification Breakdown"
        icon={ShieldCheck}
        hasData={hasData}
        emptyDescription="Verification counts will appear once company records are available."
      >
        {hasData && <VerificationChart data={getVerificationBreakdown(companies)} totalCompanies={companies.length} />}
      </DashboardPanel>
      <DashboardPanel
        title="Industry Distribution"
        icon={ChartBar}
        hasData={hasData}
        emptyDescription="Industries will appear here as companies are discovered."
      >
        {hasData && <IndustryChart data={getIndustryDistribution(companies)} />}
      </DashboardPanel>
      <DashboardPanel
        title="Funding Round Distribution"
        icon={ChartColumn}
        hasData={hasData}
        emptyDescription="Funding rounds will appear here as companies are discovered."
      >
        {hasData && <FundingRoundChart data={getFundingRoundDistribution(companies)} />}
      </DashboardPanel>
    </section>
  );
}
