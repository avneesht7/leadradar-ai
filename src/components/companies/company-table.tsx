import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import type { MouseEvent } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import type { CompanySort, CompanySortField } from "@/lib/company-directory";
import { formatFundingUsd } from "@/lib/company-metrics";
import { getCompanyProspect, getOutreachStatus } from "@/lib/company-prospect";
import { formatDiscoveryDate } from "@/lib/dashboard-analytics";
import type { Company } from "@/types/company";

type SortHeaderProps = {
  label: string;
  field: CompanySortField;
  sort: CompanySort;
  onSort: (field: CompanySortField) => void;
  alignRight?: boolean;
};

function SortHeader({ label, field, sort, onSort, alignRight }: SortHeaderProps) {
  const direction = sort.field === field ? sort.direction : undefined;
  const Icon = direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ChevronsUpDown;

  return (
    <th scope="col" aria-sort={direction} className={`px-2.5 py-2 ${alignRight ? "text-right" : ""}`}>
      <button
        type="button"
        onClick={() => onSort(field)}
        className={`inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-sm text-left font-semibold hover:text-primary ${direction ? "text-primary" : ""}`}
      >
        {label}
        <Icon aria-hidden="true" size={14} className="shrink-0" />
      </button>
    </th>
  );
}

type CompanyTableProps = {
  companies: readonly Company[];
  sort: CompanySort;
  canEdit: boolean;
  onSort: (field: CompanySortField) => void;
  onViewDetails: (company: Company, event: MouseEvent<HTMLButtonElement>) => void;
};

export function CompanyTable({ companies, sort, canEdit, onSort, onViewDetails }: CompanyTableProps) {
  return (
    <div
      className="max-w-full overflow-x-auto rounded-lg border border-line focus-visible:outline-offset-2"
      role="region"
      aria-label="Company records table"
      tabIndex={0}
    >
      <table className="w-full min-w-[76rem] text-left text-sm">
        <caption className="sr-only">Fictional company records</caption>
        <thead className="border-b border-line bg-canvas text-muted">
          <tr>
            <SortHeader label="Company name" field="name" sort={sort} onSort={onSort} />
            <th scope="col" className="px-2.5 py-2 font-semibold">Industry</th>
            <th scope="col" className="px-2.5 py-2 font-semibold">Country</th>
            <th scope="col" className="px-2.5 py-2 font-semibold">Funding round</th>
            <SortHeader label="Funding amount" field="fundingAmountUsd" sort={sort} onSort={onSort} alignRight />
            <th scope="col" className="px-2.5 py-2 font-semibold">Wikipedia status</th>
            <th scope="col" className="px-2.5 py-2 font-semibold">Lead status</th>
            <SortHeader label="Lead priority" field="leadPriority" sort={sort} onSort={onSort} />
            <th scope="col" className="px-2.5 py-2 font-semibold">Outreach status</th>
            <SortHeader label="Lead score" field="leadScore" sort={sort} onSort={onSort} alignRight />
            <SortHeader label="Discovery date" field="discoveryDate" sort={sort} onSort={onSort} />
            <th scope="col" className="bg-canvas px-2.5 py-2 font-semibold md:sticky md:right-0">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {companies.map((company) => {
            const prospect = getCompanyProspect(company);
            return (
              <tr key={company.id} className="hover:bg-canvas/70">
                <th scope="row" className="px-2.5 py-2.5 font-semibold text-ink">
                  <span className="block">{company.name}</span>
                  <span className="block text-xs font-normal text-muted">{company.id}</span>
                </th>
                <td className="px-2.5 py-2.5 text-muted">{company.industry}</td>
                <td className="px-2.5 py-2.5 text-muted">{company.country}</td>
                <td className="px-2.5 py-2.5">{company.fundingRound}</td>
                <td className="px-2.5 py-2.5 text-right whitespace-nowrap tabular-nums">{formatFundingUsd(company.fundingAmountUsd)}</td>
                <td className="px-2.5 py-2.5"><StatusBadge status={company.wikipediaVerificationStatus} /></td>
                <td className="px-2.5 py-2.5"><StatusBadge status={company.leadStatus} /></td>
                <td className="px-2.5 py-2.5"><StatusBadge status={prospect.leadPriority} /></td>
                <td className="px-2.5 py-2.5"><StatusBadge status={getOutreachStatus(prospect)} /></td>
                <td className="px-2.5 py-2.5 text-right font-medium tabular-nums">{company.leadScore}</td>
                <td className="px-2.5 py-2.5 whitespace-nowrap text-muted">
                  <time dateTime={company.discoveryDate}>{formatDiscoveryDate(company.discoveryDate, true)}</time>
                </td>
                <td className="bg-surface px-2.5 py-2.5 md:sticky md:right-0">
                  <button
                    type="button"
                    aria-label={`Edit details for ${company.name}`}
                    onClick={(event) => onViewDetails(company, event)}
                    disabled={!canEdit}
                    className="min-h-8 cursor-pointer rounded-sm text-sm font-semibold whitespace-nowrap text-primary hover:underline disabled:cursor-default disabled:opacity-50"
                  >
                    Edit Details
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
