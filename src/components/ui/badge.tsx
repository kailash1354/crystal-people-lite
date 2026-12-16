import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-sm font-medium whitespace-nowrap [&_svg]:size-3",
  {
    variants: {
      variant: {
        neutral: "bg-secondary text-secondary-foreground",
        outline: "border border-border-strong text-muted-foreground",
        brand: "bg-brand-subtle text-brand-subtle-foreground",
        success: "bg-success-subtle text-success",
        warning: "bg-warning-subtle text-warning",
        destructive: "bg-destructive-subtle text-destructive",
      },
      size: {
        sm: "h-[18px] px-1.5 text-overline tracking-normal",
        md: "h-5 px-1.5 text-caption",
      },
    },
    defaultVariants: { variant: "neutral", size: "md" },
  },
);

export interface BadgeProps
  extends React.ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {
  /** Shows a small leading dot in the badge's own colour. */
  dot?: boolean;
}

/**
 * A compact status or category label. Colour carries meaning — use `neutral`
 * unless the status genuinely is positive, at-risk or blocking.
 *
 * @example
 * <Badge variant="success" dot>On track</Badge>
 */
export function Badge({ className, variant, size, dot = false, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {dot ? <span aria-hidden="true" className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}
