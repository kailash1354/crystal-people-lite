import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const radialGaugeVariants = cva("relative inline-flex shrink-0 items-center justify-center", {
  variants: {
    size: { sm: "size-12", md: "size-20", lg: "size-28" },
  },
  defaultVariants: { size: "md" },
});

const arcVariants = cva("transition-[stroke-dasharray] duration-500 ease-out", {
  variants: {
    variant: {
      brand: "stroke-brand",
      neutral: "stroke-primary",
      success: "stroke-success",
      warning: "stroke-warning",
      destructive: "stroke-destructive",
    },
  },
  defaultVariants: { variant: "brand" },
});

const RADIUS = 43;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export interface RadialGaugeProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof radialGaugeVariants>,
    VariantProps<typeof arcVariants> {
  /** The measured value. */
  value: number;
  /** The top of the scale. Defaults to 100. */
  max?: number;
}

/**
 * A ring that fills in proportion to a value — a score out of five, a share
 * of reviews submitted. Put the figure itself inside as children so the
 * number is always readable. Give it an `aria-label` naming what is measured.
 *
 * @example
 * <RadialGauge value={4} max={5} aria-label="Teamwork score">
 *   <span className="font-display text-h3 tabular-nums">4</span>
 * </RadialGauge>
 */
export function RadialGauge({
  value,
  max = 100,
  size,
  variant,
  className,
  children,
  ...props
}: RadialGaugeProps) {
  const fraction = max <= 0 ? 0 : Math.min(1, Math.max(0, value / max));
  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn(radialGaugeVariants({ size }), className)}
      {...props}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="6" className="stroke-secondary" />
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${CIRCUMFERENCE * fraction} ${CIRCUMFERENCE}`}
          className={arcVariants({ variant })}
        />
      </svg>
      {children ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
      ) : null}
    </div>
  );
}
