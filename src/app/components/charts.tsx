import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import {
  ChartFrame,
  ChartLegend,
  ChartTooltip,
  chartAxis,
  chartColors,
  chartGrid,
} from "@/components/ui/chart";
import { formatMonth } from "@/services/config";
import { DIMENSIONS } from "@/services/types";
import type { DimensionKey, Month } from "@/services/types";

/** Each dimension has a colour and a dash pattern, so lines differ by more than colour. */
const SERIES: Record<DimensionKey, { color: string; dash?: string }> = {
  outputQuality: { color: chartColors.series[0] },
  attendance: { color: chartColors.series[3], dash: "5 4" },
  teamwork: { color: chartColors.series[1], dash: "1.5 4" },
};

export type MonthlyPoint = Record<DimensionKey, number> & { month: Month };

const margin = { top: 8, right: 8, bottom: 0, left: -24 };
const monthTick = (month: string) => formatMonth(month, "tick");
const monthLabel = (month: string | number) => formatMonth(String(month));
const oneDecimal = (value: number) => value.toFixed(1);

/** The three dimensions over time, one line each. */
export function DimensionLines({
  data,
  label,
  domain = [1, 5],
  ticks = [1, 2, 3, 4, 5],
}: {
  data: MonthlyPoint[];
  label: string;
  domain?: [number, number];
  ticks?: number[];
}) {
  return (
    <div className="flex flex-col gap-4">
      <ChartLegend
        items={DIMENSIONS.map((d) => {
          const series = SERIES[d.key];
          return { label: d.label, color: series.color, ...(series.dash ? { dash: series.dash } : {}) };
        })}
      />
      <ChartFrame aria-label={label}>
        <LineChart data={data} margin={margin}>
          <CartesianGrid {...chartGrid} />
          <XAxis dataKey="month" tickFormatter={monthTick} {...chartAxis} />
          <YAxis domain={domain} ticks={ticks} {...chartAxis} />
          <Tooltip
            content={<ChartTooltip labelFormatter={monthLabel} valueFormatter={oneDecimal} />}
          />
          {DIMENSIONS.map((d) => {
            const series = SERIES[d.key];
            return (
              <Line
                key={d.key}
                type="monotone"
                dataKey={d.key}
                name={d.label}
                stroke={series.color}
                strokeWidth={1.75}
                {...(series.dash ? { strokeDasharray: series.dash } : {})}
                dot={{ r: 2.5, fill: chartColors.surface, strokeDasharray: "0" }}
                activeDot={{ r: 4 }}
                isAnimationActive={false}
              />
            );
          })}
        </LineChart>
      </ChartFrame>
    </div>
  );
}

/** One dimension over time, as a small filled area. */
export function DimensionArea({
  data,
  dimension,
  label,
}: {
  data: MonthlyPoint[];
  dimension: DimensionKey;
  label: string;
}) {
  const color = chartColors.series[0];
  return (
    <ChartFrame size="sm" aria-label={label}>
      <AreaChart data={data} margin={margin}>
        <CartesianGrid {...chartGrid} />
        <XAxis dataKey="month" tickFormatter={monthTick} {...chartAxis} />
        <YAxis domain={[1, 5]} ticks={[1, 3, 5]} {...chartAxis} />
        <Tooltip content={<ChartTooltip labelFormatter={monthLabel} />} />
        <Area
          type="monotone"
          dataKey={dimension}
          name="Score"
          stroke={color}
          strokeWidth={1.75}
          fill={color}
          fillOpacity={0.1}
          dot={{ r: 2.5, fill: chartColors.surface, fillOpacity: 1 }}
          activeDot={{ r: 4 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartFrame>
  );
}

/** How many people fall in each band of average score. */
export function DistributionBars({
  data,
  label,
}: {
  data: { label: string; people: number }[];
  label: string;
}) {
  return (
    <ChartFrame aria-label={label}>
      <BarChart data={data} margin={margin}>
        <CartesianGrid {...chartGrid} />
        <XAxis dataKey="label" interval={0} {...chartAxis} />
        <YAxis allowDecimals={false} {...chartAxis} />
        <Tooltip content={<ChartTooltip />} />
        <Bar
          dataKey="people"
          name="People"
          fill={chartColors.series[0]}
          radius={[3, 3, 0, 0]}
          maxBarSize={36}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartFrame>
  );
}
