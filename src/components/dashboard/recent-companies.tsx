"use client";

import { Building2 } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/status-badge";
import { useDemoData } from "@/context/demo-data-provider";
import { formatFundingUsd, getRecentlyDiscoveredCompanies } from "@/lib/company-metrics";
import { formatDiscoveryDate } from "@/lib/dashboard-analytics";
import { DashboardPanel } from "./dashboard-panel";

const columns = [
  "Company name", "Industry", "Funding round", "Funding amount", "Wikipedia status", "Lead status", "Discovery date",
];

export function RecentCompanies() {
  const { companies } = useDemoData();
  const recent = getRecentlyDiscoveredCompanies(companies);

  return (
    <DashboardPanel
      title="Recently Discovered Companies"
      icon={Building2}
      hasData={recent.length > 0}
      emptyDescription="The latest companies will appear here as the demo discovers them."
      action={
        <Link
          href="/companies"
          className="rounded-sm text-sm font-semibold text-primary hover:underline"
        >
          View All Companies
        </Link>
      }
    >
      <div
        className="max-w-full overflow-x-auto rounded-lg border border-line focus-visible:outline-offset-2"
        role="region"
        aria-label="Recent companies table"
        tabIndex={0}
      >
        <table className="w-full text-left text-sm whitespace-nowrap">
          <caption className="sr-only">Five most recently discovered fictional companies</caption>
          <thead className="border-b border-line bg-canvas text-muted">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className={`px-3 py-3 font-semibold ${column === "Funding amount" ? "text-right" : ""}`}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {recent.map((company) => (
              <tr key={company.id}>
                <th scope="row" className="px-3 py-3 font-semibold text-ink">{company.name}</th>
                <td className="px-3 py-3 text-muted">{company.industry}</td>
                <td className="px-3 py-3">{company.fundingRound}</td>
                <td className="px-3 py-3 text-right tabular-nums">{formatFundingUsd(company.fundingAmountUsd)}</td>
                <td className="px-3 py-3"><StatusBadge status={company.wikipediaVerificationStatus} /></td>
                <td className="px-3 py-3"><StatusBadge status={company.leadStatus} /></td>
                <td className="px-3 py-3 text-muted">
                  <time dateTime={company.discoveryDate}>{formatDiscoveryDate(company.discoveryDate, true)}</time>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardPanel>
  );
}
