import type { Company } from "../types/company";
import { getCompanyProspect, getOutreachStatus } from "./company-prospect";
import { downloadCsv, serializeCsv } from "./csv";

export type CompanyExportScope = "all" | "filtered";

const headers = [
  "Company ID", "Company name", "Company description", "Industry", "Country", "Funding round",
  "Funding amount (USD)", "Funding announcement date", "Discovery date", "Wikipedia verification status",
  "Lead status", "Lead score", "Data source",
  "Primary contact name", "Primary contact designation", "Primary contact email", "Primary contact LinkedIn URL",
  "Secondary contact name", "Secondary contact designation", "Secondary contact email", "Secondary contact LinkedIn URL",
  "Lead priority", "Email sent", "LinkedIn sent", "Outreach status", "Last contacted date", "Next follow-up date",
  "Wikipedia draft URL", "Research status", "Research notes", "Sales notes", "Last manually updated timestamp",
];

export function createCompaniesCsv(companies: readonly Company[]): string {
  const rows = companies.map((company) => {
    const prospect = getCompanyProspect(company);
    const { primaryContact, secondaryContact } = prospect;
    return [
      company.id,
      company.name,
      company.description,
      company.industry,
      company.country,
      company.fundingRound,
      company.fundingAmountUsd,
      company.fundingAnnouncementDate,
      company.discoveryDate,
      company.wikipediaVerificationStatus,
      company.leadStatus,
      company.leadScore,
      "Fictional demo data",
      primaryContact.fullName,
      primaryContact.designation,
      primaryContact.email,
      primaryContact.linkedinUrl,
      secondaryContact.fullName,
      secondaryContact.designation,
      secondaryContact.email,
      secondaryContact.linkedinUrl,
      prospect.leadPriority,
      String(prospect.emailSent),
      String(prospect.linkedinSent),
      getOutreachStatus(prospect),
      prospect.lastContactedDate,
      prospect.nextFollowUpDate,
      prospect.wikipediaDraftUrl,
      prospect.researchStatus,
      prospect.researchNotes,
      prospect.salesNotes,
      prospect.lastManuallyUpdatedAt,
    ];
  });

  return serializeCsv(headers, rows);
}

export function downloadCompaniesCsv(companies: readonly Company[], scope: CompanyExportScope) {
  const date = new Date().toISOString().slice(0, 10);
  downloadCsv(createCompaniesCsv(companies), `leadradar-ai-demo-leads-${scope}-${date}.csv`);
}
