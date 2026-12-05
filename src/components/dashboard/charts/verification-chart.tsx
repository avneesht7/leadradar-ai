import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { getVerificationBreakdown } from "@/lib/dashboard-analytics";
import type { WikipediaVerificationStatus } from "@/types/company";
import { chartColors, tooltipItemStyle, tooltipStyle } from "./chart-styles";

const colors: Record<WikipediaVerificationStatus, string> = {
  "No Page Found": chartColors.success,
  "Existing Page": chartColors.muted,
  "Needs Review": chartColors.warning,
};

const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });

type VerificationChartProps = {
  data: ReturnType<typeof getVerificationBreakdown>;
  totalCompanies: number;
};

export function VerificationChart({ data, totalCompanies }: VerificationChartProps) {
  const segments = data.map((item) => ({ ...item, fill: colors[item.status] }));

  return (
    <div className="min-w-0">
      <div className="relative">
        <ResponsiveContainer width="100%" height={184} minWidth={0}>
          <PieChart title="Wikipedia verification status by company">
            <Pie
              data={segments}
              dataKey="count"
              nameKey="status"
              innerRadius="67%"
              outerRadius="92%"
              paddingAngle={2}
              isAnimationActive={false}
            />
            <Tooltip
              isAnimationActive={false}
              contentStyle={tooltipStyle}
              itemStyle={tooltipItemStyle}
              formatter={(value) => `${value} companies (${percent.format(Number(value) / totalCompanies)})`}
            />
          </PieChart>
        </ResponsiveContainer>
        <p className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-3xl leading-tight font-semibold tabular-nums">{totalCompanies}</span>
          <span className="text-xs text-muted">Companies</span>
        </p>
      </div>
      <ul aria-label="Verification status counts and percentages" className="mt-2 divide-y divide-line">
        {segments.map(({ status, count, fill }) => (
          <li key={status} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2 text-sm">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-full" style={{ backgroundColor: fill }} />
              {status}
            </span>
            <span className="font-medium tabular-nums">
              {count} <span className="ml-1.5 font-normal text-muted">({percent.format(count / totalCompanies)})</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Wikipedia presence is a simplified outreach signal in this demo. Eligibility and notability are separate editorial decisions.
      </p>
    </div>
  );
}
