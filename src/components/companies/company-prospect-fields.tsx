import { StatusBadge } from "@/components/ui/status-badge";
import { formatFundingUsd } from "@/lib/company-metrics";
import { getOutreachStatus, type CompanyEditDraft } from "@/lib/company-prospect";
import { formatDiscoveryDate } from "@/lib/dashboard-analytics";
import { prospectLimits, type ProspectErrorField, type ProspectErrors } from "@/lib/prospect-validation";
import { leadPriorityOrder, researchStatuses, type Company, type Contact } from "@/types/company";

export type ProspectFormProps = {
  draft: CompanyEditDraft;
  errors: ProspectErrors;
  onChange: (draft: CompanyEditDraft) => void;
};

const fieldStyle = "mt-1.5 w-full min-w-0 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted";
const fieldGrid = "grid gap-4 sm:grid-cols-2";

export function prospectFieldId(field: ProspectErrorField) {
  return `prospect-${field.replace(".", "-")}`;
}

type TextFieldProps = {
  field: ProspectErrorField;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  maxLength: number;
  type?: "email" | "url" | "text";
  multiline?: boolean;
};

function TextField({ field, label, value, onChange, error, hint, placeholder, maxLength, type = "text", multiline }: TextFieldProps) {
  const id = prospectFieldId(field);
  const description = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const control = {
    id,
    value,
    placeholder,
    maxLength,
    "aria-invalid": Boolean(error),
    "aria-describedby": description,
    className: `${fieldStyle} ${error ? "border-red-600" : ""}`,
  };

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {multiline
        ? <textarea {...control} rows={3} onChange={(event) => onChange(event.target.value)} />
        : <input {...control} type={type} onChange={(event) => onChange(event.target.value)} />}
      {hint && <p id={`${id}-hint`} className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}

type ProspectFields = CompanyEditDraft["prospect"];

function updateProspect<Field extends keyof ProspectFields>(
  form: ProspectFormProps, field: Field, value: ProspectFields[Field],
) {
  form.onChange({ ...form.draft, prospect: { ...form.draft.prospect, [field]: value } });
}

function LeadPriorityField({ form, placement }: { form: ProspectFormProps; placement: "overview" | "outreach" }) {
  const id = `${placement}-lead-priority`;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">Lead priority</label>
      <select
        id={id}
        value={form.draft.prospect.leadPriority}
        onChange={(event) => {
          const priority = leadPriorityOrder.find((item) => item === event.target.value);
          if (priority) updateProspect(form, "leadPriority", priority);
        }}
        className={fieldStyle}
        aria-describedby={`${id}-hint`}
      >
        {["Not Assigned", ...leadPriorityOrder.slice(0, -1)].map((priority) =>
          <option key={priority} value={priority}>{priority}</option>,
        )}
      </select>
      <p id={`${id}-hint`} className="mt-1 text-xs text-muted">Manual commercial priority, independent of the qualification status and lead score.</p>
    </div>
  );
}

export function CompanyOverviewFields({ company, form }: { company: Company; form: ProspectFormProps }) {
  const fields = [
    { label: "Company ID", value: company.id },
    { label: "Industry", value: company.industry },
    { label: "Headquarters / Location", value: company.country },
    { label: "Funding round", value: company.fundingRound },
    { label: "Funding amount", value: formatFundingUsd(company.fundingAmountUsd) },
    { label: "Funding announcement date", value: formatDiscoveryDate(company.fundingAnnouncementDate, true) },
    { label: "Discovery date", value: formatDiscoveryDate(company.discoveryDate, true) },
    { label: "Wikipedia verification", value: <StatusBadge status={company.wikipediaVerificationStatus} /> },
    { label: "Lead qualification status", value: <StatusBadge status={company.leadStatus} /> },
    { label: "Lead score", value: `${company.leadScore} / 100` },
  ];

  return (
    <>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg border border-line bg-canvas p-3.5">
        {fields.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs font-medium text-muted">{label}</dt>
            <dd className="mt-1 text-sm wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>
      <LeadPriorityField form={form} placement="overview" />
      <TextField
        field="description"
        label="Company description"
        value={form.draft.description}
        onChange={(description) => form.onChange({ ...form.draft, description })}
        maxLength={prospectLimits.description}
        error={form.errors.description}
        placeholder="Add a fictional company description"
        multiline
      />
    </>
  );
}

const contactInputs = [
  { field: "fullName", label: "Full name", placeholder: "Fictional full name", type: "text" },
  { field: "designation", label: "Designation", type: "text" },
  { field: "email", label: "Email address", placeholder: "name@example.com", type: "email" },
  { field: "linkedinUrl", label: "LinkedIn profile URL", placeholder: "https://www.linkedin.com/in/profile", type: "url" },
] as const;

function ContactFields({ role, form }: { role: "primaryContact" | "secondaryContact"; form: ProspectFormProps }) {
  const primary = role === "primaryContact";
  const contact = form.draft.prospect[role];

  function updateContact(field: keyof Contact, value: string) {
    updateProspect(form, role, { ...contact, [field]: value });
  }

  return (
    <fieldset className="min-w-0 rounded-xl border border-line p-3.5">
      <legend className="px-1 text-sm font-semibold">{primary ? "Primary point of contact" : "Secondary point of contact"}</legend>
      <div className={fieldGrid}>
        {contactInputs.map((input) => {
          const field = `${role}.${input.field}` as const;
          const placeholder = input.field === "designation"
            ? (primary ? "e.g. CEO or Founder" : "e.g. CMO or PR Head")
            : input.placeholder;
          return (
            <TextField
              key={field}
              {...input}
              field={field}
              value={contact[input.field]}
              onChange={(value) => updateContact(input.field, value)}
              maxLength={prospectLimits[input.field]}
              error={form.errors[field]}
              placeholder={placeholder}
            />
          );
        })}
      </div>
    </fieldset>
  );
}

export function CompanyContactFields(form: ProspectFormProps) {
  return (
    <>
      <ContactFields role="primaryContact" form={form} />
      <ContactFields role="secondaryContact" form={form} />
    </>
  );
}

const dateFields = [
  { field: "lastContactedDate", label: "Last contacted date" },
  { field: "nextFollowUpDate", label: "Next follow-up date" },
] as const;

export function CompanyOutreachFields(form: ProspectFormProps) {
  const { prospect } = form.draft;
  return (
    <>
      <LeadPriorityField form={form} placement="outreach" />
      <fieldset className="space-y-3 rounded-xl border border-line p-3.5">
        <legend className="px-1 text-sm font-semibold">Outreach activity</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" className="size-4 accent-primary" checked={prospect.emailSent} onChange={(event) => updateProspect(form, "emailSent", event.target.checked)} />
            Email sent
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="size-4 accent-primary" checked={prospect.linkedinSent} onChange={(event) => updateProspect(form, "linkedinSent", event.target.checked)} />
            LinkedIn message sent
          </label>
        </div>
        <p className="flex items-center gap-2 text-sm text-muted">
          Outreach status <StatusBadge status={getOutreachStatus(prospect)} />
        </p>
      </fieldset>
      <div className={fieldGrid}>
        {dateFields.map(({ field, label }) => (
          <TextField key={field} field={field} label={label} value={prospect[field]} onChange={(value) => updateProspect(form, field, value)} maxLength={10} placeholder="YYYY-MM-DD" error={form.errors[field]} />
        ))}
      </div>
      <TextField field="salesNotes" label="Sales notes" value={prospect.salesNotes} onChange={(value) => updateProspect(form, "salesNotes", value)} maxLength={prospectLimits.salesNotes} error={form.errors.salesNotes} placeholder="Add fictional outreach context or next steps" multiline />
    </>
  );
}

const timestampFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium", timeStyle: "short", timeZone: "UTC",
});

export function CompanyResearchFields({ company, form }: { company: Company; form: ProspectFormProps }) {
  const { prospect } = form.draft;
  const updatedAt = company.prospect?.lastManuallyUpdatedAt;
  return (
    <>
      <div className="space-y-2 rounded-lg border border-line bg-canvas p-3.5 text-sm">
        <p className="flex flex-wrap items-center gap-2">Published Wikipedia verification <StatusBadge status={company.wikipediaVerificationStatus} /></p>
        <p className="text-muted">A recorded draft does not change the published-page check or qualification. In this demo, No Page Found is Qualified, Existing Page is Not Qualified, and Needs Review stays Under Review. Wikipedia eligibility and notability are separate editorial decisions.</p>
      </div>
      <TextField
        field="wikipediaDraftUrl"
        label="Wikipedia draft URL"
        value={prospect.wikipediaDraftUrl}
        onChange={(value) => updateProspect(form, "wikipediaDraftUrl", value)}
        maxLength={prospectLimits.wikipediaDraftUrl}
        error={form.errors.wikipediaDraftUrl}
        placeholder="https://en.wikipedia.org/wiki/Draft:Title"
        type="url"
      />
      <label className="block text-sm font-medium">
        Research status
        <select value={prospect.researchStatus} className={fieldStyle} onChange={(event) => {
          const status = researchStatuses.find((item) => item === event.target.value);
          if (status) updateProspect(form, "researchStatus", status);
        }}>
          {researchStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </label>
      <TextField field="researchNotes" label="Research notes" value={prospect.researchNotes} onChange={(value) => updateProspect(form, "researchNotes", value)} maxLength={prospectLimits.researchNotes} error={form.errors.researchNotes} placeholder="Add notes from your manual research" multiline />
      <p className="text-xs text-muted">
        Last manually updated {updatedAt
          ? <time dateTime={updatedAt}>{timestampFormat.format(new Date(updatedAt))} UTC</time>
          : "—"}
      </p>
    </>
  );
}
