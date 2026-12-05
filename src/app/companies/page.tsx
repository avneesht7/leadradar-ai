import type { Metadata } from "next";
import { CompanyDatabase } from "@/components/companies/company-database";
import { PageHeading } from "@/components/ui/page-heading";

export const metadata: Metadata = { title: "Company Database" };

export default function CompaniesPage() {
  return (
    <div className="space-y-6">
      <PageHeading
        title="Company Database"
        description="Browse fictional companies, review funding and qualification details, and export the records you need."
      />
      <CompanyDatabase />
    </div>
  );
}
