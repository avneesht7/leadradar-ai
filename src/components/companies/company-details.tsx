import { X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { createCompanyEditDraft, type CompanyEditDraft } from "@/lib/company-prospect";
import { validateCompanyEdit, type ProspectErrorField, type ProspectErrors } from "@/lib/prospect-validation";
import type { Company } from "@/types/company";
import {
  CompanyContactFields,
  CompanyOutreachFields,
  CompanyOverviewFields,
  CompanyResearchFields,
  prospectFieldId,
} from "./company-prospect-fields";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "contacts", label: "Contacts" },
  { id: "outreach", label: "Outreach" },
  { id: "research", label: "Research" },
] as const;

type TabId = (typeof tabs)[number]["id"];

function fieldTab(field: ProspectErrorField): TabId {
  if (field.includes(".")) return "contacts";
  if (field === "description") return "overview";
  if (field === "wikipediaDraftUrl" || field === "researchNotes") return "research";
  return "outreach";
}

type CompanyDetailsProps = {
  company: Company;
  onSave: (companyId: string, draft: CompanyEditDraft) => "saved" | "session" | "missing";
  onClose: () => void;
};

const secondaryButton = "min-h-10 cursor-pointer rounded-lg border border-line px-3 text-sm font-semibold hover:bg-canvas";

export function CompanyDetails({ company, onSave, onClose }: CompanyDetailsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const keepEditingRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [baseline, setBaseline] = useState(() => createCompanyEditDraft(company));
  const [draft, setDraft] = useState(baseline);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [errors, setErrors] = useState<ProspectErrors>({});
  const [focusRequest, setFocusRequest] = useState<{ field: ProspectErrorField }>();
  const [feedback, setFeedback] = useState("");
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    if (confirmDiscard) keepEditingRef.current?.focus();
  }, [confirmDiscard]);

  useEffect(() => {
    if (focusRequest) document.getElementById(prospectFieldId(focusRequest.field))?.focus();
  }, [focusRequest]);

  function selectTab(tab: TabId) {
    setActiveTab(tab);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowLeft": next = (index + tabs.length - 1) % tabs.length; break;
      case "ArrowRight": next = (index + 1) % tabs.length; break;
      case "Home": next = 0; break;
      case "End": next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectTab(tabs[next].id);
    document.getElementById(`company-tab-${tabs[next].id}`)?.focus();
  }

  function requestClose() {
    if (dirty) setConfirmDiscard(true);
    else dialogRef.current?.close();
  }

  function keepEditing() {
    setConfirmDiscard(false);
    closeRef.current?.focus();
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (confirmDiscard || !dirty) return;

    const result = validateCompanyEdit(draft);
    setErrors(result.errors);
    const invalidFields = Object.keys(result.errors) as ProspectErrorField[];
    const firstInvalid = tabs
      .map(({ id }) => invalidFields.find((field) => fieldTab(field) === id))
      .find((field) => field !== undefined);
    if (firstInvalid) {
      selectTab(fieldTab(firstInvalid));
      setFocusRequest({ field: firstInvalid });
      setFeedback("");
      return;
    }

    const status = onSave(company.id, result.value);
    if (status === "missing") {
      setFeedback("This company is no longer available. Your changes were not saved.");
      return;
    }
    setBaseline(result.value);
    setDraft(result.value);
    setFeedback(status === "saved" ? "Changes saved to this browser." : "Changes saved for this session only. Browser storage is unavailable.");
  }

  const form = {
    draft,
    errors,
    onChange(next: CompanyEditDraft) {
      setDraft(next);
      setFeedback("");
      if (Object.keys(errors).length) setErrors(validateCompanyEdit(next).errors);
    },
  };

  const panels = {
    overview: <CompanyOverviewFields company={company} form={form} />,
    contacts: <CompanyContactFields {...form} />,
    outreach: <CompanyOutreachFields {...form} />,
    research: <CompanyResearchFields company={company} form={form} />,
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        if (confirmDiscard) keepEditing();
        else requestClose();
      }}
      aria-labelledby="company-details-title"
      aria-describedby="company-details-source"
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-2xl border border-line bg-surface text-ink shadow-xl backdrop:bg-sidebar/55"
    >
      <form noValidate onSubmit={save} className="flex max-h-[calc(100dvh-2rem-2px)] min-h-0 flex-col">
        <div className="flex shrink-0 items-start justify-between gap-3 px-4 pt-4 pb-3 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted">Fictional demo data</p>
            <h2 id="company-details-title" className="mt-1 text-lg font-bold wrap-break-word sm:text-xl">{company.name}</h2>
            <p id="company-details-source" className="mt-1 text-xs text-muted">Enter fictional contact information only.</p>
          </div>
          <button ref={closeRef} type="button" aria-label="Close company details" onClick={requestClose} className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-line text-muted hover:bg-canvas hover:text-ink">
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <div role="tablist" aria-label="Company details" inert={confirmDiscard} className="grid shrink-0 grid-cols-4 border-b border-line px-3 sm:px-5">
          {tabs.map(({ id, label }, index) => {
            const active = id === activeTab;
            const hasErrors = Object.keys(errors).some((field) => fieldTab(field as ProspectErrorField) === id);
            return (
              <button
                key={id}
                id={`company-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`company-panel-${id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => selectTab(id)}
                onKeyDown={(event) => onTabKey(event, index)}
                className={`min-w-0 cursor-pointer rounded-t-md border-b-2 px-1 py-2 text-xs font-semibold focus-visible:-outline-offset-2 sm:text-sm ${active ? "border-primary text-primary" : "border-transparent text-muted hover:text-ink"}`}
              >
                {label}
                {hasErrors && <span className="ml-1 inline-block size-1.5 rounded-full bg-red-600" aria-label="has validation errors" />}
              </button>
            );
          })}
        </div>

        <div ref={scrollRef} inert={confirmDiscard} className="min-h-0 overflow-y-auto overscroll-contain">
          {tabs.map(({ id }) => (
            <section key={id} id={`company-panel-${id}`} role="tabpanel" aria-labelledby={`company-tab-${id}`} hidden={id !== activeTab} tabIndex={0} className="space-y-4 p-4 focus-visible:-outline-offset-2 sm:px-6">
              {panels[id]}
            </section>
          ))}
        </div>

        <div className="shrink-0 space-y-2 border-t border-line bg-surface px-4 py-3 sm:px-6">
          {confirmDiscard ? (
            <>
              <p role="alert" className="text-sm font-medium text-amber-900">Discard your unsaved changes?</p>
              <div className="flex flex-wrap justify-end gap-2">
                <button ref={keepEditingRef} type="button" className={secondaryButton} onClick={keepEditing}>Keep editing</button>
                <button type="button" className="min-h-10 cursor-pointer rounded-lg bg-red-700 px-3 text-sm font-semibold text-white hover:bg-red-800" onClick={() => dialogRef.current?.close()}>Discard changes</button>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm text-muted">
                {Object.keys(errors).length > 0 ? (
                  <p role="alert" className="text-red-700">Correct the highlighted fields before saving.</p>
                ) : <p role="status">{feedback || (dirty ? "Unsaved changes" : "")}</p>}
              </div>
              <div className="ml-auto flex gap-2">
                <button type="button" onClick={requestClose} className={secondaryButton}>Cancel</button>
                <button type="submit" disabled={!dirty} className="min-h-10 cursor-pointer rounded-lg bg-primary px-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-default disabled:opacity-50">Save Changes</button>
              </div>
            </div>
          )}
        </div>
      </form>
    </dialog>
  );
}
