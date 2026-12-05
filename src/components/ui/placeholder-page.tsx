import type { LucideIcon } from "lucide-react";
import { Card } from "./card";
import { EmptyState } from "./empty-state";
import { PageHeading } from "./page-heading";

type PlaceholderPageProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  emptyTitle: string;
  emptyDescription: string;
};

export function PlaceholderPage({
  title,
  description,
  icon,
  emptyTitle,
  emptyDescription,
}: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <PageHeading title={title} description={description} />
      <Card className="grid min-h-72 place-items-center p-6">
        <EmptyState icon={icon} title={emptyTitle} description={emptyDescription} heading="h2" />
      </Card>
    </div>
  );
}
