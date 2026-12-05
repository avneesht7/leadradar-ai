import type { Contact } from "../types/company";
import type { CompanyEditDraft } from "./company-prospect";

export const prospectLimits = {
  fullName: 120,
  designation: 120,
  email: 254,
  linkedinUrl: 2048,
  description: 2000,
  wikipediaDraftUrl: 2048,
  salesNotes: 4000,
  researchNotes: 4000,
};

type ContactRole = "primaryContact" | "secondaryContact";
export type ProspectErrorField =
  | `${ContactRole}.${keyof Contact}`
  | "description"
  | "lastContactedDate"
  | "nextFollowUpDate"
  | "salesNotes"
  | "wikipediaDraftUrl"
  | "researchNotes";
export type ProspectErrors = Partial<Record<ProspectErrorField, string>>;

function isEmail(value: string): boolean {
  return /^[^\s@<>]+@[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)+$/i.test(value);
}

function parseHttpsUrl(value: string): URL | null {
  if (!/^https:\/\//i.test(value) || /[\s\\]/u.test(value)) return null;
  try {
    const url = new URL(value);
    return url.username || url.password || url.port ? null : url;
  } catch {
    return null;
  }
}

function isLinkedInProfile(value: string): boolean {
  const url = parseHttpsUrl(value);
  if (!url || !/^(?:(?:www|[a-z]{2})\.)?linkedin\.com$/i.test(url.hostname)) return false;
  try {
    return /^\/in\/[\p{L}\p{N}][\p{L}\p{N}._-]*\/?$/u.test(decodeURIComponent(url.pathname));
  } catch {
    return false;
  }
}

function isWikipediaDraft(value: string): boolean {
  const url = parseHttpsUrl(value);
  if (!url || !/^(?:(?:[a-z]{2,12}(?:-[a-z0-9]+)*\.)?(?:m\.)?)wikipedia\.org$/i.test(url.hostname)) return false;
  try {
    const path = decodeURIComponent(url.pathname);
    const title = path.match(/^\/wiki\/Draft:(.+)$/i)?.[1];
    return Boolean(title?.replaceAll("_", " ").trim());
  } catch {
    return false;
  }
}

function isCalendarDate(value: string): boolean {
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateCompanyEdit(draft: CompanyEditDraft) {
  const errors: ProspectErrors = {};

  function read(
    field: ProspectErrorField,
    raw: string,
    limit: number,
    validation?: { check: (text: string) => boolean; message: string },
  ): string {
    const text = raw.trim();
    if (text.length > limit) errors[field] = `Use ${limit} characters or fewer.`;
    else if (text && validation && !validation.check(text)) errors[field] = validation.message;
    return text;
  }

  function readContact(role: ContactRole, contact: Contact): Contact {
    return {
      fullName: read(`${role}.fullName`, contact.fullName, prospectLimits.fullName),
      designation: read(`${role}.designation`, contact.designation, prospectLimits.designation),
      email: read(`${role}.email`, contact.email, prospectLimits.email, {
        check: isEmail, message: "Enter an email address in the format name@example.com.",
      }),
      linkedinUrl: read(`${role}.linkedinUrl`, contact.linkedinUrl, prospectLimits.linkedinUrl, {
        check: isLinkedInProfile, message: "Enter an HTTPS LinkedIn profile URL with an /in/ path.",
      }),
    };
  }

  const { prospect } = draft;
  const dateValidation = { check: isCalendarDate, message: "Enter a valid calendar date." };
  const value: CompanyEditDraft = {
    description: read("description", draft.description, prospectLimits.description),
    prospect: {
      primaryContact: readContact("primaryContact", prospect.primaryContact),
      secondaryContact: readContact("secondaryContact", prospect.secondaryContact),
      leadPriority: prospect.leadPriority,
      emailSent: prospect.emailSent,
      linkedinSent: prospect.linkedinSent,
      lastContactedDate: read("lastContactedDate", prospect.lastContactedDate, 10, dateValidation),
      nextFollowUpDate: read("nextFollowUpDate", prospect.nextFollowUpDate, 10, dateValidation),
      salesNotes: read("salesNotes", prospect.salesNotes, prospectLimits.salesNotes),
      wikipediaDraftUrl: read("wikipediaDraftUrl", prospect.wikipediaDraftUrl, prospectLimits.wikipediaDraftUrl, {
        check: isWikipediaDraft, message: "Enter an HTTPS Wikipedia link with a /wiki/Draft: path.",
      }),
      researchStatus: prospect.researchStatus,
      researchNotes: read("researchNotes", prospect.researchNotes, prospectLimits.researchNotes),
    },
  };

  return { errors, value };
}
