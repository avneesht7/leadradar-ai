import { fundingRoundOrder, type Company, type WikipediaVerificationStatus } from "../types/company";
import {
  calculateTotalFundingUsd,
  countQualifiedLeads,
  groupCompaniesByDiscoveryDate,
  groupCompaniesByFundingRound,
  groupCompaniesByIndustry,
  groupCompaniesByWikipediaStatus,
} from "./company-metrics";

const dayInMilliseconds = 24 * 60 * 60 * 1000;
const maxDailyTrendPoints = 366;
const wikipediaStatuses = [
  "No Page Found",
  "Existing Page",
  "Needs Review",
] as const satisfies readonly WikipediaVerificationStatus[];

const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const fullDate = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatDiscoveryDate(date: string, includeYear = false): string {
  return (includeYear ? fullDate : shortDate).format(new Date(date));
}

export function getDiscoveryTrend(
  companies: readonly Company[],
  period: { startDate: string; endDate: string },
) {
  if (companies.length === 0) return [];

  const groups = groupCompaniesByDiscoveryDate(companies);
  const dates = [period.startDate, period.endDate, ...groups.keys()].sort();
  const start = Date.parse(dates[0]);
  const end = Date.parse(dates[dates.length - 1]);

  const dayCount = (end - start) / dayInMilliseconds + 1;
  // Keep all observed dates. Avoid materializing years of empty days from distant records.
  const timeline = dayCount > maxDailyTrendPoints
    ? [...groups.keys()].sort()
    : Array.from({ length: dayCount }, (_, offset) =>
      new Date(start + offset * dayInMilliseconds).toISOString().slice(0, 10));
  return timeline.map((date) => {
    const discovered = groups.get(date) ?? [];

    return {
      date,
      companies: discovered.length,
      qualified: countQualifiedLeads(discovered),
    };
  });
}

export function getVerificationBreakdown(companies: readonly Company[]) {
  const groups = groupCompaniesByWikipediaStatus(companies);

  return wikipediaStatuses.map((status) => ({
    status,
    count: groups.get(status)?.length ?? 0,
  }));
}

export function getIndustryDistribution(companies: readonly Company[]) {
  return Array.from(groupCompaniesByIndustry(companies), ([industry, records]) => ({
    industry,
    count: records.length,
  })).sort((first, second) =>
    second.count - first.count || first.industry.localeCompare(second.industry, "en-US"),
  );
}

export function getFundingRoundDistribution(companies: readonly Company[]) {
  const groups = groupCompaniesByFundingRound(companies);

  return fundingRoundOrder.map((round) => {
    const records = groups.get(round) ?? [];
    return { round, count: records.length, fundingUsd: calculateTotalFundingUsd(records) };
  });
}
