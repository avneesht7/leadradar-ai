import type { Company } from "../types/company";

export function countTotalCompanies(companies: readonly Company[]): number {
  return companies.length;
}

export function countQualifiedLeads(companies: readonly Company[]): number {
  return companies.filter((company) => company.leadStatus === "Qualified").length;
}

export function calculateTotalFundingUsd(companies: readonly Company[]): number {
  return companies.reduce((total, company) => total + company.fundingAmountUsd, 0);
}

/** Returns a percentage from 0 to 100, with 0 for an empty dataset. */
export function calculateLeadQualificationRate(companies: readonly Company[]): number {
  const total = countTotalCompanies(companies);
  return total === 0 ? 0 : (countQualifiedLeads(companies) / total) * 100;
}

function groupBy<Field extends keyof Company>(companies: readonly Company[], field: Field) {
  const groups = new Map<Company[Field], Company[]>();

  for (const company of companies) {
    const key = company[field];
    const group = groups.get(key);
    if (group) {
      group.push(company);
    } else {
      groups.set(key, [company]);
    }
  }

  return groups;
}

export function groupCompaniesByIndustry(companies: readonly Company[]) {
  return groupBy(companies, "industry");
}

export function groupCompaniesByFundingRound(companies: readonly Company[]) {
  return groupBy(companies, "fundingRound");
}

export function groupCompaniesByWikipediaStatus(companies: readonly Company[]) {
  return groupBy(companies, "wikipediaVerificationStatus");
}

export function groupCompaniesByDiscoveryDate(companies: readonly Company[]) {
  return groupBy(companies, "discoveryDate");
}

export function getRecentlyDiscoveredCompanies(companies: readonly Company[], limit = 5): Company[] {
  return [...companies]
    .sort((first, second) =>
      second.discoveryDate.localeCompare(first.discoveryDate, "en-US") ||
      (second.discoveredAt ?? "").localeCompare(first.discoveredAt ?? "", "en-US") ||
      first.id.localeCompare(second.id, "en-US"),
    )
    .slice(0, Math.max(0, limit));
}

const fullUsd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const compactUsd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 2,
});

export function formatFundingUsd(amountUsd: number, notation: "full" | "compact" = "full"): string {
  return (notation === "compact" ? compactUsd : fullUsd).format(amountUsd);
}
