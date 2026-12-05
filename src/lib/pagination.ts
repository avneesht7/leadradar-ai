export const pageSizes = [10, 25, 50] as const;
export type PageSize = (typeof pageSizes)[number];

export function paginateRecords<RecordType>(records: readonly RecordType[], requestedPage: number, pageSize: PageSize) {
  const total = records.length;
  const totalPages = Math.ceil(total / pageSize);
  const currentPage = Math.max(1, Math.min(requestedPage, totalPages));
  const offset = (currentPage - 1) * pageSize;
  const rows = records.slice(offset, offset + pageSize);

  return {
    rows,
    total,
    totalPages,
    currentPage,
    firstRecord: total > 0 ? offset + 1 : 0,
    lastRecord: offset + rows.length,
  };
}
