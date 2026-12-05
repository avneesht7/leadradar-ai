import { Download } from "lucide-react";
import { useState } from "react";
import { downloadCompaniesCsv, type CompanyExportScope } from "@/lib/company-csv";
import type { Company } from "@/types/company";

type CompanyExportProps = {
  companies: readonly Company[];
  filteredCompanies: readonly Company[];
};

export function CompanyExport({ companies, filteredCompanies }: CompanyExportProps) {
  const [scope, setScope] = useState<CompanyExportScope>("all");
  const records = scope === "all" ? companies : filteredCompanies;

  return (
    <div className="flex flex-wrap items-end gap-2">
      <label className="min-w-0 text-xs font-medium text-muted">
        Export scope
        <select
          value={scope}
          onChange={(event) => setScope(event.target.value === "filtered" ? "filtered" : "all")}
          className="mt-1 block h-10 w-full cursor-pointer rounded-lg border border-line bg-surface px-2.5 text-sm text-ink"
        >
          <option value="all">All records ({companies.length})</option>
          <option value="filtered" disabled={filteredCompanies.length === 0}>
            Filtered results ({filteredCompanies.length})
          </option>
        </select>
      </label>
      <button
        type="button"
        disabled={records.length === 0}
        onClick={() => downloadCompaniesCsv(records, scope)}
        className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:cursor-default disabled:opacity-50"
      >
        <Download aria-hidden="true" size={16} />
        Export CSV
      </button>
    </div>
  );
}
