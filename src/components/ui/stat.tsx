import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const statTrendVariants = cva("text-caption font-medium tabular-nums", {
  variants: {
    trend: {
      neutral: "text-muted-foreground",
      positive: "text-success",
      negative: "text-destructive",
    },
  },
  defaultVariants: { trend: "neutral" },
});

export interface StatProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof statTrendVariants> {
  /** What is being measured. */
  label: React.ReactNode;
  /** The headline figure, already formatted. */
  value: React.ReactNode;
  /** Change versus the comparison period, already formatted (e.g. "+4 pts"). */
  delta?: React.ReactNode;
  /** Context for the figure (e.g. "vs. H1 2026"). */
  caption?: React.ReactNode;
}

/**
 * One headline number with its label and change. Set in the display serif so
 * figures read as editorial, not as dashboard tiles. Lay several out in a
 * hairline-divided row rather than in separate cards.
 *
 * @example
 * <Stat label="Engagement score" value="78" delta="+4 pts" trend="positive" caption="vs. March pulse" />
 */
export function Stat({ label, value, delta, caption, trend, className, ...props }: StatProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)} {...props}>
      <p className="text-caption text-muted-foreground">{label}</p>
      <p className="font-display text-h1 tabular-nums">{value}</p>
      {delta || caption ? (
        <p className="flex flex-wrap items-baseline gap-x-1.5 text-caption text-muted-foreground">
          {delta ? <span className={statTrendVariants({ trend })}>{delta}</span> : null}
          {caption}
        </p>
      ) : null}
    </div>
  );
}
