"use client";

import { BadgeCheck, Building2, CircleMinus, Clock3, SearchX } from "lucide-react";
import { useRef, useState } from "react";
import { MetricCard } from "@/components/dashboard/metric-card";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { useDemoData } from "@/context/demo-data-provider";
import {
  filterCompanies,
  getCompanyFilterOptions,
  paginateCompanies,
  sortCompanies,
  type CompanyFilterValues,
  type CompanyPageSize,
  type CompanySort,
} from "@/lib/company-directory";
import { countQualifiedLeads, countTotalCompanies } from "@/lib/company-metrics";
import { CompanyDetails } from "./company-details";
import { CompanyExport } from "./company-export";
import { CompanyFilters } from "./company-filters";
import { RecordsPagination } from "@/components/ui/records-pagination";
import { CompanyTable } from "./company-table";
import { ResetManualEdits } from "./reset-manual-edits";

const numberFormat = new Intl.NumberFormat("en-US");

export function CompanyDatabase() {
  const { companies, updateCompany, manualEditsStatus, resetManualEdits } = useDemoData();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<CompanyFilterValues>({});
  const [sort, setSort] = useState<CompanySort>({ field: "discoveryDate", direction: "descending" });
  const [pageSize, setPageSize] = useState<CompanyPageSize>(10);
  const [requestedPage, setRequestedPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const detailsTrigger = useRef<HTMLButtonElement>(null);
  const recordsHeading = useRef<HTMLHeadingElement>(null);

  const totalCompanies = countTotalCompanies(companies);
  const qualified = countQualifiedLeads(companies);
  const underReview = companies.filter(({ leadStatus }) => leadStatus === "Under Review").length;
  const notQualified = companies.filter(({ leadStatus }) => leadStatus === "Not Qualified").length;
  const filterOptions = getCompanyFilterOptions(companies);
  const filteredCompanies = sortCompanies(filterCompanies(companies, query, filters), sort);
  const page = paginateCompanies(filteredCompanies, requestedPage, pageSize);
  const selectedCompany = companies.find(({ id }) => id === selectedId);

  return (
    <>
      <section aria-label="Company totals for fictional demo data">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-muted">Fictional demo data</p>
          <ResetManualEdits ready={manualEditsStatus !== "loading"} onReset={resetManualEdits} />
        </div>
        {manualEditsStatus === "unavailable" && (
          <p role="status" className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Browser storage is unavailable. Changes apply for this session. Previously saved edits may return after a reload.
          </p>
        )}
        <div className="grid gap-4 min-[400px]:grid-cols-2 xl:grid-cols-4">
          <MetricCard title="Total companies" icon={Building2} tone="primary" value={numberFormat.format(totalCompanies)} />
          <MetricCard title="Qualified leads" icon={BadgeCheck} tone="success" value={numberFormat.format(qualified)} />
          <MetricCard title="Under review" icon={Clock3} tone="warning" value={numberFormat.format(underReview)} />
          <MetricCard title="Not qualified" icon={CircleMinus} tone="blue" value={numberFormat.format(notQualified)} />
        </div>
      </section>

      <CompanyFilters
        query={query}
        values={filters}
        options={filterOptions}
        onSearch={(value) => {
          setQuery(value);
          setRequestedPage(1);
        }}
        onFilter={(field, value) => {
          setFilters((current) => ({ ...current, [field]: value }));
          setRequestedPage(1);
        }}
        onReset={() => {
          setQuery("");
          setFilters({});
          setRequestedPage(1);
        }}
      />

      <Card className="min-w-0 space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 ref={recordsHeading} tabIndex={-1} className="text-base font-semibold">Company records</h2>
            <p role="status" className="mt-1 text-sm text-muted">
              {numberFormat.format(page.total)} matching {page.total === 1 ? "company" : "companies"}
            </p>
          </div>
          <CompanyExport companies={companies} filteredCompanies={filteredCompanies} />
        </div>

        {page.total > 0 ? (
          <>
            <p className="text-xs text-muted 2xl:hidden">Scroll the table horizontally to see all columns.</p>
            <CompanyTable
              companies={page.rows}
              sort={sort}
              canEdit={manualEditsStatus !== "loading"}
              onSort={(field) => {
                setSort((current) => ({
                  field,
                  direction: current.field === field && current.direction === "ascending" ? "descending" : "ascending",
                }));
                setRequestedPage(1);
              }}
              onViewDetails={(company, event) => {
                detailsTrigger.current = event.currentTarget;
                setSelectedId(company.id);
              }}
            />
          </>
        ) : (
          <div className="rounded-lg border border-dashed border-line bg-canvas">
            <EmptyState
              icon={SearchX}
              title={totalCompanies ? "No companies match" : "No company records yet"}
              description={totalCompanies ? "Try another search term or reset the filters." : "Fictional records will appear here as the demo discovers them."}
            />
          </div>
        )}

        <RecordsPagination
          label="Company pagination"
          page={page}
          pageSize={pageSize}
          onPage={setRequestedPage}
          onPageSize={(size) => {
            setPageSize(size);
            setRequestedPage(1);
          }}
        />
      </Card>

      {selectedCompany && (
        <CompanyDetails
          key={selectedCompany.id}
          company={selectedCompany}
          onSave={updateCompany}
          onClose={() => {
            setSelectedId(null);
            const trigger = detailsTrigger.current;
            if (trigger?.isConnected) trigger.focus();
            else recordsHeading.current?.focus();
          }}
        />
      )}
    </>
  );
}
