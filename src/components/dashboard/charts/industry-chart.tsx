import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Text,
  Tooltip,
  XAxis,
  YAxis,
  type YAxisTickContentProps,
} from "recharts";
import type { getIndustryDistribution } from "@/lib/dashboard-analytics";
import { axisTick, chartColors, tooltipItemStyle, tooltipStyle } from "./chart-styles";

function industryTick({ x, y, payload }: YAxisTickContentProps) {
  return (
    <Text x={x} y={y} width={110} textAnchor="end" verticalAnchor="middle" {...axisTick}>
      {payload.value}
    </Text>
  );
}

export function IndustryChart({ data }: { data: ReturnType<typeof getIndustryDistribution> }) {
  const chartHeight = Math.max(164, data.length * 34 + 32);

  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-muted">Company count</p>
      <ResponsiveContainer width="100%" height={chartHeight} minWidth={0}>
        <BarChart
          data={data}
          layout="vertical"
          title="Discovered company counts by industry"
          margin={{ top: 6, right: 30, bottom: 0, left: 0 }}
        >
          <CartesianGrid horizontal={false} stroke={chartColors.grid} strokeDasharray="3 3" />
          <XAxis type="number" allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="industry"
            width={122}
            tickMargin={8}
            axisLine={false}
            tickLine={false}
            tick={industryTick}
            interval={0}
          />
          <Tooltip
            isAnimationActive={false}
            cursor={{ fill: "var(--color-canvas)" }}
            contentStyle={tooltipStyle}
            itemStyle={tooltipItemStyle}
          />
          <Bar dataKey="count" name="Companies" fill={chartColors.primary} radius={[0, 4, 4, 0]} maxBarSize={14} isAnimationActive={false}>
            <LabelList dataKey="count" position="right" fill="var(--color-ink)" fontSize={12} offset={6} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <ul className="sr-only" aria-label="Industry counts">
        {data.map(({ industry, count }) => <li key={industry}>{industry} · {count} companies</li>)}
      </ul>
    </div>
  );
}
