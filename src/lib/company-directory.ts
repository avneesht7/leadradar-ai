import { fundingRoundOrder, leadPriorityOrder, outreachStatuses, researchStatuses, type Company } from "../types/company";
import { getCompanyProspect, getOutreachStatus } from "./company-prospect";

export const companyFilterFields = [
  { field: "industry", label: "Industry", all: "All industries" },
  { field: "fundingRound", label: "Funding round", all: "All funding rounds" },
  { field: "country", label: "Country", all: "All countries" },
  { field: "wikipediaVerificationStatus", label: "Wikipedia verification", all: "All verification statuses" },
  { field: "leadStatus", label: "Lead status", all: "All lead statuses" },
  { field: "leadPriority", label: "Lead priority", all: "All priorities", choices: leadPriorityOrder },
  { field: "outreachStatus", label: "Outreach status", all: "All outreach statuses", choices: outreachStatuses },
  { field: "researchStatus", label: "Research status", all: "All research statuses", choices: researchStatuses },
] as const;

export type CompanyFilterField = (typeof companyFilterFields)[number]["field"];
export type CompanyFilterValues = Partial<Record<CompanyFilterField, string>>;
export type CompanySortField = "name" | "fundingAmountUsd" | "leadScore" | "discoveryDate" | "leadPriority";
export type CompanySort = { field: CompanySortField; direction: "ascending" | "descending" };

export { pageSizes as companyPageSizes, paginateRecords as paginateCompanies, type PageSize as CompanyPageSize } from "./pagination";

const alphabetical = new Intl.Collator("en-US", { sensitivity: "base" });

function getFilterValue(company: Company, field: CompanyFilterField): string {
  if (field === "outreachStatus") return getOutreachStatus(getCompanyProspect(company));
  if (field === "leadPriority" || field === "researchStatus") return getCompanyProspect(company)[field];
  return company[field];
}

export function getCompanyFilterOptions(companies: readonly Company[]) {
  return companyFilterFields.map((filter) => {
    const { field, label, all } = filter;
    if ("choices" in filter) return { field, label, all, options: [...filter.choices] };
    const values = new Set(companies.map((company) => getFilterValue(company, field)));
    const options = field === "fundingRound"
      ? fundingRoundOrder.filter((round) => values.has(round))
      : [...values].sort(alphabetical.compare);

    return { field, label, all, options };
  });
}

export function filterCompanies(
  companies: readonly Company[],
  query: string,
  filters: CompanyFilterValues,
): Company[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

  return companies.filter((company) => {
    if (!companyFilterFields.every(({ field }) => !filters[field] || getFilterValue(company, field) === filters[field])) {
      return false;
    }

    const { primaryContact, secondaryContact } = getCompanyProspect(company);
    const searchableFields = [
      company.name, company.id, company.industry, company.country,
      primaryContact.fullName, primaryContact.designation, secondaryContact.fullName, secondaryContact.designation,
    ].map((field) => field.toLowerCase());
    return terms.every((term) => searchableFields.some((field) => field.includes(term)));
  });
}

export function sortCompanies(companies: readonly Company[], sort: CompanySort): Company[] {
  const direction = sort.direction === "ascending" ? 1 : -1;

  return [...companies].sort((first, second) => {
    const field = sort.field;
    const a = field === "leadPriority" ? leadPriorityOrder.indexOf(getCompanyProspect(first).leadPriority) : first[field];
    const b = field === "leadPriority" ? leadPriorityOrder.indexOf(getCompanyProspect(second).leadPriority) : second[field];
    const difference = typeof a === "number" && typeof b === "number"
      ? a - b
      : alphabetical.compare(String(a), String(b));

    const timeDifference = field === "discoveryDate"
      ? alphabetical.compare(first.discoveredAt ?? "", second.discoveredAt ?? "")
      : 0;
    return (difference || timeDifference) * direction || alphabetical.compare(first.id, second.id);
  });
}
