import { leadPriorityOrder, researchStatuses, type Company } from "../types/company";
import type { ManualCompanyOverride } from "./company-prospect";
import { validateCompanyEdit } from "./prospect-validation";

export const manualEditsStorageKey = "leadradar-ai:manual-edits";
export type ManualOverrides = ReadonlyMap<string, ManualCompanyOverride>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasTextFields<Field extends string>(
  value: unknown, fields: readonly Field[],
): value is Record<Field, string> & Record<string, unknown> {
  return isRecord(value) && fields.every((field) => typeof value[field] === "string");
}

const contactFields = ["fullName", "designation", "email", "linkedinUrl"] as const;

function readOverride(record: unknown): ManualCompanyOverride | undefined {
  if (!isRecord(record)) return;
  const description = typeof record.description === "string" ? record.description : undefined;
  if (record.description !== undefined && description === undefined) return;

  const prospect = record.prospect;
  if (!hasTextFields(prospect, [
    "lastContactedDate", "nextFollowUpDate", "salesNotes", "wikipediaDraftUrl", "researchNotes", "lastManuallyUpdatedAt",
  ])) return;
  const { primaryContact, secondaryContact, emailSent, linkedinSent, lastManuallyUpdatedAt } = prospect;
  const leadPriority = leadPriorityOrder.find((value) => value === prospect.leadPriority);
  const researchStatus = researchStatuses.find((value) => value === prospect.researchStatus);
  if (!hasTextFields(primaryContact, contactFields) || !hasTextFields(secondaryContact, contactFields) ||
      typeof emailSent !== "boolean" || typeof linkedinSent !== "boolean" || !leadPriority || !researchStatus) return;

  const timestamp = new Date(lastManuallyUpdatedAt);
  if (lastManuallyUpdatedAt && (!Number.isFinite(timestamp.getTime()) || timestamp.toISOString() !== lastManuallyUpdatedAt)) return;

  const { errors, value } = validateCompanyEdit({
    description: description ?? "",
    prospect: {
      primaryContact,
      secondaryContact,
      leadPriority,
      emailSent,
      linkedinSent,
      lastContactedDate: prospect.lastContactedDate,
      nextFollowUpDate: prospect.nextFollowUpDate,
      salesNotes: prospect.salesNotes,
      wikipediaDraftUrl: prospect.wikipediaDraftUrl,
      researchStatus,
      researchNotes: prospect.researchNotes,
    },
  });
  if (Object.keys(errors).length) return;
  return {
    description: description === undefined ? undefined : value.description,
    prospect: { ...value.prospect, lastManuallyUpdatedAt },
  };
}

export function parseManualEdits(raw: string | null): ManualOverrides {
  const overrides = new Map<string, ManualCompanyOverride>();
  if (!raw) return overrides;

  let saved: unknown;
  try {
    saved = JSON.parse(raw);
  } catch {
    return overrides;
  }
  if (!isRecord(saved) || (saved.version !== 1 && saved.version !== 2) || !isRecord(saved.overrides)) return overrides;

  for (const [id, record] of Object.entries(saved.overrides)) {
    const override = readOverride(record);
    if (id && override) overrides.set(id, override);
  }
  return overrides;
}

export function applyManualEdits(companies: readonly Company[], overrides: ManualOverrides): readonly Company[] {
  if (overrides.size === 0) return companies;
  return companies.map((company) => {
    const override = overrides.get(company.id);
    return override
      ? { ...company, description: override.description ?? company.description, prospect: override.prospect }
      : company;
  });
}
