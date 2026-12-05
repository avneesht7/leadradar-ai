import type { CSSProperties } from "react";

export const chartColors = {
  primary: "var(--color-primary)",
  success: "var(--color-success)",
  warning: "var(--color-warning)",
  muted: "var(--color-muted)",
  grid: "var(--color-line)",
};

export const axisTick = { fill: chartColors.muted, fontSize: 12 };

export const tooltipStyle: CSSProperties = {
  background: "var(--color-surface)",
  border: "1px solid var(--color-line)",
  borderRadius: 8,
  boxShadow: "0 4px 12px rgb(15 23 42 / 0.08)",
  color: "var(--color-ink)",
  fontSize: 12,
};

export const tooltipItemStyle = { color: "var(--color-ink)" };
