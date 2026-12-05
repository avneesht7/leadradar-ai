import type { Company } from "../types/company";

export function uniqueCompanies(existing: readonly Company[], candidates: readonly Company[]): Company[] {
  const normalize = (name: string) => name.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
  const ids = new Set(existing.map(({ id }) => id));
  const names = new Set(existing.map(({ name }) => normalize(name)));

  return candidates.filter((company) => {
    const name = normalize(company.name);
    if (ids.has(company.id) || names.has(name)) return false;
    ids.add(company.id);
    names.add(name);
    return true;
  });
}
