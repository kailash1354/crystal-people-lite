/**
 * Pure calculations over reviews: averages, trends and who needs attention.
 * No data access here, so these keep working unchanged after a backend swap.
 */
import { DIMENSIONS } from "./types";
import type { DimensionKey, Employee, Month, Review } from "./types";

export type TrendDirection = "up" | "down" | "flat";

/** A change of at least this much between the start and end of the window counts as a trend. */
export const TREND_THRESHOLD = 0.3;
/** A fall of at least this much flags the person as needing attention. */
export const ATTENTION_THRESHOLD = 0.5;

const mean = (values: number[]) =>
  values.length === 0 ? 0 : values.reduce((sum, v) => sum + v, 0) / values.length;

export const round1 = (value: number) => Math.round(value * 10) / 10;

/** A review's overall score: the mean of its three dimensions. */
export function overall(review: Pick<Review, DimensionKey>): number {
  return (review.outputQuality + review.attendance + review.teamwork) / 3;
}

export function directionOf(delta: number): TrendDirection {
  if (delta >= TREND_THRESHOLD) return "up";
  if (delta <= -TREND_THRESHOLD) return "down";
  return "flat";
}

/**
 * How far a series has moved: the mean of the last two values minus the mean
 * of the first two. Smooths out a single unusual month.
 */
export function trendDelta(values: number[]): number {
  if (values.length < 2) return 0;
  if (values.length < 4) return (values[values.length - 1] ?? 0) - (values[0] ?? 0);
  return mean(values.slice(-2)) - mean(values.slice(0, 2));
}

export interface EmployeeSummary {
  employee: Employee;
  /** This person's reviews, oldest first. */
  reviews: Review[];
  /** Mean overall score across all their reviews. */
  average: number;
  dimensionAverages: Record<DimensionKey, number>;
  latest: Review | null;
  previous: Review | null;
  /** Latest overall minus the one before; `null` with fewer than two reviews. */
  deltaVsPrevious: number | null;
  trendDelta: number;
  trend: TrendDirection;
  dimensionTrends: Record<DimensionKey, number>;
  needsAttention: boolean;
  status: "reviewed" | "pending";
  lastReviewMonth: Month | null;
}

export function summarise(
  employee: Employee,
  allReviews: Review[],
  currentMonth: Month,
): EmployeeSummary {
  const reviews = allReviews
    .filter((r) => r.employeeId === employee.id)
    .sort((a, b) => a.month.localeCompare(b.month));
  const overalls = reviews.map(overall);
  const latest = reviews[reviews.length - 1] ?? null;
  const previous = reviews[reviews.length - 2] ?? null;
  const delta = trendDelta(overalls);
  const perDimension = (fn: (values: number[]) => number) =>
    Object.fromEntries(
      DIMENSIONS.map((d) => [d.key, fn(reviews.map((r) => r[d.key]))]),
    ) as Record<DimensionKey, number>;
  return {
    employee,
    reviews,
    average: mean(overalls),
    dimensionAverages: perDimension(mean),
    latest,
    previous,
    deltaVsPrevious: latest && previous ? overall(latest) - overall(previous) : null,
    trendDelta: delta,
    trend: directionOf(delta),
    dimensionTrends: perDimension(trendDelta),
    needsAttention: delta <= -ATTENTION_THRESHOLD,
    status: reviews.some((r) => r.month === currentMonth) ? "reviewed" : "pending",
    lastReviewMonth: latest?.month ?? null,
  };
}

export function summariseTeam(team: Employee[], reviews: Review[], currentMonth: Month) {
  return team.map((employee) => summarise(employee, reviews, currentMonth));
}

export interface MonthlyAverage extends Record<DimensionKey, number> {
  month: Month;
  overall: number;
  count: number;
}

/** Team averages for each month that has at least one review. */
export function teamMonthly(reviews: Review[], months: Month[]): MonthlyAverage[] {
  return months.flatMap((month) => {
    const inMonth = reviews.filter((r) => r.month === month);
    if (inMonth.length === 0) return [];
    return [
      {
        month,
        outputQuality: mean(inMonth.map((r) => r.outputQuality)),
        attendance: mean(inMonth.map((r) => r.attendance)),
        teamwork: mean(inMonth.map((r) => r.teamwork)),
        overall: mean(inMonth.map(overall)),
        count: inMonth.length,
      },
    ];
  });
}

export const DISTRIBUTION_BUCKETS = [
  { label: "Under 3.0", min: 0, max: 3 },
  { label: "3.0–3.4", min: 3, max: 3.5 },
  { label: "3.5–3.9", min: 3.5, max: 4 },
  { label: "4.0–4.4", min: 4, max: 4.5 },
  { label: "4.5–5.0", min: 4.5, max: 5.01 },
] as const;

/** How many people fall in each band of six-month average. */
export function distribution(summaries: EmployeeSummary[]) {
  return DISTRIBUTION_BUCKETS.map((bucket) => ({
    label: bucket.label,
    people: summaries.filter(
      (s) => s.reviews.length > 0 && s.average >= bucket.min && s.average < bucket.max,
    ).length,
  }));
}

export interface StrengthsAndFocus {
  strongest: DimensionKey;
  focus: DimensionKey;
  /** The dimension that rose most over the window, if any rose meaningfully. */
  mostImproved: DimensionKey | null;
}

export function strengthsAndFocus(summary: EmployeeSummary): StrengthsAndFocus {
  const keys = DIMENSIONS.map((d) => d.key);
  const byAverage = [...keys].sort(
    (a, b) => summary.dimensionAverages[b] - summary.dimensionAverages[a],
  );
  const byTrend = [...keys].sort((a, b) => summary.dimensionTrends[b] - summary.dimensionTrends[a]);
  const topTrend = byTrend[0] ?? "outputQuality";
  return {
    strongest: byAverage[0] ?? "outputQuality",
    focus: byAverage[byAverage.length - 1] ?? "teamwork",
    mostImproved: summary.dimensionTrends[topTrend] >= TREND_THRESHOLD ? topTrend : null,
  };
}

export const dimensionLabel = (key: DimensionKey) =>
  DIMENSIONS.find((d) => d.key === key)?.label ?? key;
