import { RotateCcw, Search, X } from "lucide-react";
import { useRef } from "react";
import { Card } from "@/components/ui/card";
import type {
  CompanyFilterField,
  CompanyFilterValues,
  getCompanyFilterOptions,
} from "@/lib/company-directory";

type CompanyFiltersProps = {
  query: string;
  values: CompanyFilterValues;
  options: ReturnType<typeof getCompanyFilterOptions>;
  onSearch: (query: string) => void;
  onFilter: (field: CompanyFilterField, value: string) => void;
  onReset: () => void;
};

export function CompanyFilters({ query, values, options, onSearch, onFilter, onReset }: CompanyFiltersProps) {
  const searchInput = useRef<HTMLInputElement>(null);
  const hasFilters = Boolean(query || Object.values(values).some(Boolean));

  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-56">
          <label htmlFor="company-search" className="text-sm font-semibold">Search companies</label>
          <div className="relative mt-1.5">
            <Search aria-hidden="true" size={17} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
            <input
              ref={searchInput}
              id="company-search"
              type="search"
              value={query}
              placeholder="Company, ID, industry, country, or contact"
              onChange={(event) => onSearch(event.target.value)}
              className="h-10 w-full rounded-lg border border-line bg-surface pr-11 pl-10 text-sm placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  onSearch("");
                  searchInput.current?.focus();
                }}
                className="absolute top-1/2 right-0.5 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted hover:bg-canvas hover:text-ink"
              >
                <X aria-hidden="true" size={16} />
              </button>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={!hasFilters}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-line px-3 text-sm font-semibold hover:bg-canvas disabled:cursor-default disabled:opacity-50"
        >
          <RotateCcw aria-hidden="true" size={16} />
          Reset Filters
        </button>
      </div>
      <div className="grid gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {options.map(({ field, label, all, options: choices }) => {
          const active = values[field] ?? "";
          return (
            <label key={field} className="min-w-0 text-sm font-medium">
              {label}
              <select
                value={active}
                onChange={(event) => onFilter(field, event.target.value)}
                className="mt-1.5 h-10 w-full min-w-0 cursor-pointer rounded-lg border border-line bg-surface px-2.5 text-sm font-normal"
              >
                <option value="">{all}</option>
                {active && !choices.includes(active) && <option value={active}>{active}</option>}
                {choices.map((choice) => <option key={choice} value={choice}>{choice}</option>)}
              </select>
            </label>
          );
        })}
      </div>
    </Card>
  );
}
