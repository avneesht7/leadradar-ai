import type { LucideIcon } from "lucide-react";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  heading?: "h2" | "h3";
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  heading: Heading = "h3",
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-1 px-4 py-5 text-center">
      <span className="mb-1 grid size-10 place-items-center rounded-xl border border-line bg-surface text-primary">
        <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <Heading className="text-sm font-semibold">{title}</Heading>
      <p className="max-w-sm text-sm leading-relaxed text-muted">{description}</p>
    </div>
  );
}
