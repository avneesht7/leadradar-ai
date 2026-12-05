import type { Company, Contact, OutreachStatus, ProspectDetails } from "../types/company";

export type CompanyEditDraft = {
  description: string;
  prospect: Omit<ProspectDetails, "lastManuallyUpdatedAt">;
};

export type ManualCompanyOverride = {
  description?: string;
  prospect: ProspectDetails;
};

const emptyContact: Readonly<Contact> = {
  fullName: "",
  designation: "",
  email: "",
  linkedinUrl: "",
};

const defaultProspect: ProspectDetails = {
  primaryContact: emptyContact,
  secondaryContact: emptyContact,
  leadPriority: "Not Assigned",
  emailSent: false,
  linkedinSent: false,
  lastContactedDate: "",
  nextFollowUpDate: "",
  salesNotes: "",
  wikipediaDraftUrl: "",
  researchStatus: "Not Started",
  researchNotes: "",
  lastManuallyUpdatedAt: "",
};

export function getCompanyProspect(company: Company): ProspectDetails {
  return company.prospect ?? defaultProspect;
}

export function getOutreachStatus({ emailSent, linkedinSent }: Pick<ProspectDetails, "emailSent" | "linkedinSent">): OutreachStatus {
  if (emailSent && linkedinSent) return "Both Sent";
  if (emailSent) return "Email Sent";
  if (linkedinSent) return "LinkedIn Sent";
  return "Not Contacted";
}

export function createCompanyEditDraft(company: Company): CompanyEditDraft {
  const prospect = getCompanyProspect(company);
  return {
    description: company.description,
    prospect: {
      primaryContact: { ...prospect.primaryContact },
      secondaryContact: { ...prospect.secondaryContact },
      leadPriority: prospect.leadPriority,
      emailSent: prospect.emailSent,
      linkedinSent: prospect.linkedinSent,
      lastContactedDate: prospect.lastContactedDate,
      nextFollowUpDate: prospect.nextFollowUpDate,
      salesNotes: prospect.salesNotes,
      wikipediaDraftUrl: prospect.wikipediaDraftUrl,
      researchStatus: prospect.researchStatus,
      researchNotes: prospect.researchNotes,
    },
  };
}
