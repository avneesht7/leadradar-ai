import { ChevronLeft, ChevronRight } from "lucide-react";
import { pageSizes, type PageSize, type paginateRecords } from "@/lib/pagination";

type RecordsPaginationProps = {
  label: string;
  page: ReturnType<typeof paginateRecords>;
  pageSize: PageSize;
  onPage: (page: number) => void;
  onPageSize: (pageSize: PageSize) => void;
};

const pageButton = "inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-line px-2.5 font-medium hover:bg-canvas disabled:cursor-default disabled:opacity-45";

export function RecordsPagination({ label, page, pageSize, onPage, onPageSize }: RecordsPaginationProps) {
  const { currentPage, totalPages, firstRecord, lastRecord, total } = page;

  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 text-sm">
      <p className="text-muted tabular-nums">
        Showing {firstRecord}–{lastRecord} of {total} {total === 1 ? "record" : "records"}
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <label className="flex items-center gap-2 text-muted">
          Rows per page
          <select
            value={pageSize}
            onChange={(event) => {
              const selected = pageSizes.find((size) => size === Number(event.target.value));
              if (selected) onPageSize(selected);
            }}
            className="h-9 cursor-pointer rounded-lg border border-line bg-surface px-2 text-ink"
          >
            {pageSizes.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={pageButton} onClick={() => onPage(currentPage - 1)} disabled={currentPage <= 1}>
            <ChevronLeft aria-hidden="true" size={15} /> Previous
          </button>
          <span className="text-muted tabular-nums" aria-live="polite">Page {totalPages ? currentPage : 0} of {totalPages}</span>
          <button type="button" className={pageButton} onClick={() => onPage(currentPage + 1)} disabled={currentPage >= totalPages}>
            Next <ChevronRight aria-hidden="true" size={15} />
          </button>
        </div>
      </div>
    </nav>
  );
}
