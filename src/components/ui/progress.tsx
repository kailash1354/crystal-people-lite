import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const progressVariants = cva("h-full rounded-full transition-[width] duration-300", {
  variants: {
    variant: {
      brand: "bg-brand",
      neutral: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      destructive: "bg-destructive",
    },
  },
  defaultVariants: { variant: "brand" },
});

const trackVariants = cva("w-full overflow-hidden rounded-full bg-secondary", {
  variants: { size: { sm: "h-1", md: "h-1.5" } },
  defaultVariants: { size: "md" },
});

export interface ProgressProps
  extends Omit<React.ComponentProps<"div">, "children">,
    VariantProps<typeof progressVariants>,
    VariantProps<typeof trackVariants> {
  /** Completion from 0 to 100. */
  value: number;
}

/**
 * Linear completion for goals, review cycles and onboarding checklists.
 * Give it an `aria-label` describing what is progressing.
 *
 * @example
 * <Progress value={72} aria-label="Self reviews submitted" />
 */
export function Progress({ value, variant, size, className, ...props }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={cn(trackVariants({ size }), className)}
      {...props}
    >
      {/* Width is data, not a design value — the one place an inline style is allowed. */}
      <div className={progressVariants({ variant })} style={{ width: `${clamped}%` }} />
    </div>
  );
}
