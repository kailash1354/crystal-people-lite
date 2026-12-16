import * as React from "react";
import { ResponsiveContainer } from "recharts";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Colours and shared props for Recharts, taken from the system's tokens.
 * Pass `chartColors.series[n]` as a `stroke` or `fill`, and spread
 * `chartAxis` / `chartGrid` onto axes and grids so every chart looks alike.
 */
export const chartColors = {
  series: [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
  ],
  surface: "var(--card)",
} as const;

export const chartAxis = { tickLine: false, axisLine: false, tickMargin: 8 } as const;
export const chartGrid = { vertical: false } as const;

export const chartFrameVariants = cva(
  [
    "w-full text-caption",
    "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground",
    "[&_.recharts-cartesian-grid_line]:stroke-border",
    "[&_.recharts-curve.recharts-tooltip-cursor]:stroke-border-strong",
    "[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted",
    "[&_.recharts-surface]:outline-none [&_.recharts-wrapper]:outline-none [&_.recharts-layer]:outline-none",
  ],
  {
    variants: { size: { sm: "h-32", md: "h-56", lg: "h-72" } },
    defaultVariants: { size: "md" },
  },
);

export interface ChartFrameProps
  extends Omit<React.ComponentProps<"div">, "children">,
    VariantProps<typeof chartFrameVariants> {
  /** A single Recharts chart element (LineChart, AreaChart, BarChart). */
  children: React.ReactElement;
}

/**
 * Sizes a Recharts chart to its container and styles its axes, grid and
 * cursor from the system's tokens. Pair every chart with a text summary or
 * table of the same data; give the frame an `aria-label` describing it.
 *
 * @example
 * <ChartFrame aria-label="Team average by month">
 *   <LineChart data={data}><Line dataKey="overall" stroke={chartColors.series[0]} /></LineChart>
 * </ChartFrame>
 */
export function ChartFrame({ size, className, children, ...props }: ChartFrameProps) {
  return (
    <div role="img" className={cn(chartFrameVariants({ size }), className)} {...props}>
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  );
}

interface TooltipEntry {
  name?: string | number;
  value?: string | number | (string | number)[];
  color?: string;
  dataKey?: string | number;
}

export interface ChartTooltipProps extends Omit<React.ComponentProps<"div">, "content"> {
  /** Supplied by Recharts. */
  active?: boolean;
  /** Supplied by Recharts. */
  payload?: TooltipEntry[];
  /** Supplied by Recharts. */
  label?: string | number;
  /** Formats the heading (the x-axis value). */
  labelFormatter?: (label: string | number) => React.ReactNode;
  /** Formats each series value. */
  valueFormatter?: (value: number) => React.ReactNode;
}

/**
 * The tooltip panel for a chart. Pass it to Recharts as
 * `<Tooltip content={<ChartTooltip />} />`.
 */
export function ChartTooltip({
  active,
  payload,
  label,
  labelFormatter,
  valueFormatter,
  className,
  ...props
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      className={cn(
        "flex min-w-36 flex-col gap-1.5 rounded-md border border-border bg-popover px-3 py-2 text-caption text-popover-foreground shadow-overlay",
        className,
      )}
      {...props}
    >
      {label != null ? (
        <p className="font-medium">{labelFormatter ? labelFormatter(label) : label}</p>
      ) : null}
      {payload.map((entry) => (
        <p key={String(entry.dataKey ?? entry.name)} className="flex items-center gap-2">
          <svg viewBox="0 0 8 8" aria-hidden="true" className="size-2 shrink-0">
            <circle cx="4" cy="4" r="4" fill={entry.color} />
          </svg>
          <span className="text-muted-foreground">{entry.name}</span>
          <span className="ml-auto pl-3 font-medium tabular-nums">
            {typeof entry.value === "number" && valueFormatter
              ? valueFormatter(entry.value)
              : String(entry.value ?? "")}
          </span>
        </p>
      ))}
    </div>
  );
}

export interface ChartLegendItem {
  label: string;
  /** A colour from `chartColors.series`. */
  color: string;
  /** Matches the line's `strokeDasharray`, so series differ by more than colour. */
  dash?: string;
}

export interface ChartLegendProps extends React.ComponentProps<"ul"> {
  items: ChartLegendItem[];
}

/** A quiet key for a chart's series, set above or beside the chart. */
export function ChartLegend({ items, className, ...props }: ChartLegendProps) {
  return (
    <ul
      className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-muted-foreground", className)}
      {...props}
    >
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <svg viewBox="0 0 16 4" aria-hidden="true" className="h-1 w-4 shrink-0">
            <line
              x1="0"
              y1="2"
              x2="16"
              y2="2"
              stroke={item.color}
              strokeWidth="2"
              {...(item.dash ? { strokeDasharray: item.dash } : {})}
            />
          </svg>
          {item.label}
        </li>
      ))}
    </ul>
  );
}
