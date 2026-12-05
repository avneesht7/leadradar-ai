export type Industry =
  | "Artificial Intelligence"
  | "SaaS"
  | "Fintech"
  | "Healthtech"
  | "Edtech"
  | "Cybersecurity"
  | "CleanTech"
  | "E-commerce"
  | "Logistics"
  | "Enterprise Software";

export const fundingRoundOrder = [
  "Pre-Seed",
  "Seed",
  "Series A",
  "Series B",
  "Series C",
  "Series D",
  "Growth Stage",
] as const;

export type FundingRound = (typeof fundingRoundOrder)[number];

export type WikipediaVerificationStatus =
  | "No Page Found"
  | "Existing Page"
  | "Needs Review";

export type LeadStatus = "Qualified" | "Not Qualified" | "Under Review";

export const leadPriorityOrder = ["Very High", "High", "Medium", "Low", "Not Assigned"] as const;
export const researchStatuses = ["Not Started", "In Progress", "Completed"] as const;
export const outreachStatuses = ["Not Contacted", "Email Sent", "LinkedIn Sent", "Both Sent"] as const;

export type LeadPriority = (typeof leadPriorityOrder)[number];
export type ResearchStatus = (typeof researchStatuses)[number];
export type OutreachStatus = (typeof outreachStatuses)[number];

export interface Contact {
  fullName: string;
  designation: string;
  email: string;
  linkedinUrl: string;
}

export interface ProspectDetails {
  primaryContact: Contact;
  secondaryContact: Contact;
  leadPriority: LeadPriority;
  emailSent: boolean;
  linkedinSent: boolean;
  lastContactedDate: string;
  nextFollowUpDate: string;
  salesNotes: string;
  wikipediaDraftUrl: string;
  researchStatus: ResearchStatus;
  researchNotes: string;
  lastManuallyUpdatedAt: string;
}

export interface Company {
  id: string;
  name: string;
  industry: Industry;
  description: string;
  country: string;
  fundingRound: FundingRound;
  fundingAmountUsd: number;
  // Calendar dates use YYYY-MM-DD so they sort and group without time zone shifts.
  fundingAnnouncementDate: string;
  discoveryDate: string;
  /** Optional event timestamp for ordering companies discovered on the same date. */
  discoveredAt?: string;
  wikipediaVerificationStatus: WikipediaVerificationStatus;
  leadStatus: LeadStatus;
  /** A score from 0 through 100, inclusive. */
  leadScore: number;
  prospect?: ProspectDetails;
}
