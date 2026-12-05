import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDiscoveryDate, type getDiscoveryTrend } from "@/lib/dashboard-analytics";
import { axisTick, chartColors, tooltipItemStyle, tooltipStyle } from "./chart-styles";

type DiscoveryTrendChartProps = {
  data: ReturnType<typeof getDiscoveryTrend>;
  totalCompanies: number;
  qualifiedLeads: number;
};

export function DiscoveryTrendChart({ data, totalCompanies, qualifiedLeads }: DiscoveryTrendChartProps) {
  const start = data[0].date;
  const end = data[data.length - 1].date;
  const firstDate = formatDiscoveryDate(start, start.slice(0, 4) !== end.slice(0, 4));
  const lastDate = formatDiscoveryDate(end, true);
  const omittedEmptyDates = (Date.parse(end) - Date.parse(start)) / 86_400_000 + 1 > data.length;

  return (
    <div className="min-w-0">
      <p className="text-sm text-muted">Fictional demo data · {firstDate}–{lastDate}</p>
      {omittedEmptyDates && <p className="mt-1 text-xs text-muted">Showing dates with discoveries. Empty dates are omitted.</p>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <span className="text-xs font-medium text-muted">Company count</span>
        <ul aria-label="Discovery trend legend" className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink">
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="w-4 border-t-2 border-primary" />
            Discovered companies
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="w-4 border-t-2 border-dashed border-success" />
            Qualified leads
          </li>
        </ul>
      </div>
      <ResponsiveContainer width="100%" height={244} minWidth={0}>
        <LineChart
          data={data}
          title="Daily discovered companies and qualified leads"
          margin={{ top: 14, right: 14, bottom: 0, left: 0 }}
        >
          <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tick={axisTick}
            tickFormatter={(date) => formatDiscoveryDate(date)}
            tickLine={false}
            tickMargin={8}
            axisLine={{ stroke: chartColors.grid }}
            minTickGap={20}
            interval="preserveStartEnd"
            padding={{ left: 8, right: 8 }}
          />
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={axisTick} width={30} />
          <Tooltip
            isAnimationActive={false}
            contentStyle={tooltipStyle}
            itemStyle={tooltipItemStyle}
            labelFormatter={(date) => formatDiscoveryDate(String(date), true)}
          />
          <Line
            dataKey="companies"
            name="Discovered companies"
            stroke={chartColors.primary}
            strokeWidth={2.5}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            dataKey="qualified"
            name="Qualified leads"
            stroke={chartColors.success}
            strokeWidth={2.5}
            strokeDasharray="5 3"
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
      <p className="text-center text-xs font-medium text-muted">Discovery date</p>
      <p className="mt-3 border-t border-line pt-3 text-sm text-muted">
        {totalCompanies} companies discovered · {qualifiedLeads} qualified
      </p>
    </div>
  );
}
