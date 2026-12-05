import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

const iconColors = {
  primary: "bg-indigo-50 text-primary",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-800",
  blue: "bg-sky-50 text-sky-700",
};

type MetricCardProps = {
  title: string;
  icon: LucideIcon;
  tone: keyof typeof iconColors;
  value: string;
  fullValue?: string;
};

export function MetricCard({ title, icon: Icon, tone, value, fullValue }: MetricCardProps) {
  return (
    <Card className="flex min-h-32 flex-col justify-between gap-3 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <h2 className="pt-1 text-sm leading-snug font-medium text-muted">{title}</h2>
        <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${iconColors[tone]}`}>
          <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
        </span>
      </div>
      <p title={fullValue}>
        <span className="text-3xl leading-none font-semibold" aria-hidden={fullValue ? true : undefined}>
          {value}
        </span>
        {fullValue && <span className="sr-only">{fullValue}</span>}
      </p>
    </Card>
  );
}
