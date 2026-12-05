"use client";

import { BadgeCheck, Building2, CircleDollarSign, Percent } from "lucide-react";
import { useDemoData } from "@/context/demo-data-provider";
import {
  calculateLeadQualificationRate,
  calculateTotalFundingUsd,
  countQualifiedLeads,
  countTotalCompanies,
  formatFundingUsd,
} from "@/lib/company-metrics";
import { MetricCard } from "./metric-card";

const countFormat = new Intl.NumberFormat("en-US");
const rateFormat = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function OverviewMetrics() {
  const { companies } = useDemoData();
  const fundingUsd = calculateTotalFundingUsd(companies);

  return (
    <section aria-label="Key metrics for fictional demo data">
      <p className="mb-3 text-sm font-medium text-muted">Fictional demo data</p>
      <div className="grid gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Companies Discovered"
          icon={Building2}
          tone="primary"
          value={countFormat.format(countTotalCompanies(companies))}
        />
        <MetricCard
          title="Qualified Leads"
          icon={BadgeCheck}
          tone="success"
          value={countFormat.format(countQualifiedLeads(companies))}
        />
        <MetricCard
          title="Total Funding Discovered"
          icon={CircleDollarSign}
          tone="warning"
          value={formatFundingUsd(fundingUsd, "compact")}
          fullValue={`${formatFundingUsd(fundingUsd)} USD`}
        />
        <MetricCard
          title="Lead Qualification Rate"
          icon={Percent}
          tone="blue"
          value={rateFormat.format(calculateLeadQualificationRate(companies) / 100)}
        />
      </div>
    </section>
  );
}
