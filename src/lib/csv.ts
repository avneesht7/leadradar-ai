function escapeCsvCell(value: string | number): string {
  if (typeof value === "number") return String(value);

  // Spreadsheet apps may evaluate formula markers even after leading whitespace.
  const firstContent = value.trimStart().replace(/^[\s\u200b-\u200f\u2060]+/u, "");
  const needsTextPrefix = /^[=+\-@＝＋－＠]/u.test(firstContent) || /^[\t\r\n]/u.test(value);
  const text = needsTextPrefix ? "'" + value : value;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function serializeCsv(headers: readonly string[], rows: readonly (readonly (string | number)[])[]): string {
  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(",")).join("\r\n") + "\r\n";
}

export function downloadCsv(csv: string, filename: string) {
  const file = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
