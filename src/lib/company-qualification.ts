import type { LeadStatus, WikipediaVerificationStatus } from "../types/company";

// This rule models fictional outreach eligibility. Wikipedia editorial decisions are separate.
const statusByVerification: Record<WikipediaVerificationStatus, LeadStatus> = {
  "No Page Found": "Qualified",
  "Existing Page": "Not Qualified",
  "Needs Review": "Under Review",
};

export const scoreBaseByLeadStatus: Record<LeadStatus, number> = {
  Qualified: 80,
  "Not Qualified": 30,
  "Under Review": 55,
};

export function qualifyCompany(verification: WikipediaVerificationStatus): LeadStatus {
  return statusByVerification[verification];
}
