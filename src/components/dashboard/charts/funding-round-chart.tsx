import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type XAxisTickContentProps } from "recharts";
import { formatFundingUsd } from "@/lib/company-metrics";
import type { getFundingRoundDistribution } from "@/lib/dashboard-analytics";
import { axisTick, chartColors } from "./chart-styles";

function fundingRoundTick({ x, y, payload }: XAxisTickContentProps) {
  const name = String(payload.value);
  const words = name === "Pre-Seed" ? ["Pre-", "Seed"] : name.split(" ");

  return (
    <text x={x} y={y} textAnchor="middle" fill={chartColors.muted} fontSize={11}>
      {words.map((word, index) => <tspan x={x} dy={index === 0 ? 9 : 13} key={word}>{word}</tspan>)}
    </text>
  );
}

export function FundingRoundChart({ data }: { data: ReturnType<typeof getFundingRoundDistribution> }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-muted">Company count</p>
      <ResponsiveContainer width="100%" height={372} minWidth={0}>
        <BarChart
          data={data}
          title="Discovered company counts by funding round"
          margin={{ top: 12, right: 6, bottom: 0, left: 0 }}
        >
          <CartesianGrid vertical={false} stroke={chartColors.grid} strokeDasharray="3 3" />
          <XAxis dataKey="round" tick={fundingRoundTick} interval={0} height={44} tickLine={false} axisLine={{ stroke: chartColors.grid }} />
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={axisTick} width={27} />
          <Tooltip
            isAnimationActive={false}
            cursor={{ fill: "var(--color-canvas)" }}
            content={({ active, label }) => {
              const round = active ? data.find((item) => item.round === label) : undefined;
              if (!round) return null;

              return (
                <div role="status" className="rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-md">
                  <p className="font-semibold">{round.round}</p>
                  <p className="mt-1">Companies: {round.count}</p>
                  <p>Fictional funding: {formatFundingUsd(round.fundingUsd)}</p>
                </div>
              );
            }}
          />
          <Bar dataKey="count" name="Companies" fill={chartColors.primary} radius={[4, 4, 0, 0]} maxBarSize={38} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
      <ul className="sr-only" aria-label="Funding round counts and totals">
        {data.map(({ round, count, fundingUsd }) => (
          <li key={round}>{round} · {count} companies · {formatFundingUsd(fundingUsd)} in fictional funding</li>
        ))}
      </ul>
    </div>
  );
}
