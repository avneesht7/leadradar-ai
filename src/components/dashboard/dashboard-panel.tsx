import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

type DashboardPanelProps = {
  title: string;
  icon: LucideIcon;
  emptyDescription: string;
  hasData: boolean;
  children: ReactNode;
  action?: ReactNode;
};

export function DashboardPanel({
  title,
  icon,
  emptyDescription,
  hasData,
  children,
  action,
}: DashboardPanelProps) {
  return (
    <Card className="flex h-full min-w-0 flex-col gap-4 overflow-x-clip p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-base leading-snug font-semibold">{title}</h2>
        {action}
      </div>
      {hasData ? children : (
        <div className="grid min-h-35 flex-1 place-items-center rounded-lg border border-dashed border-line bg-canvas">
          <EmptyState icon={icon} title="No company records yet" description={emptyDescription} />
        </div>
      )}
    </Card>
  );
}
