import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const calloutVariants = cva(
  "flex gap-3 rounded-md border-l-2 py-3 pr-4 pl-3.5 text-ui [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        neutral: "border-border-strong bg-muted [&>svg]:text-muted-foreground",
        brand: "border-brand bg-brand-subtle [&>svg]:text-brand",
        success: "border-success bg-success-subtle [&>svg]:text-success",
        warning: "border-warning bg-warning-subtle [&>svg]:text-warning",
        destructive: "border-destructive bg-destructive-subtle [&>svg]:text-destructive",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export interface CalloutProps
  extends Omit<React.ComponentProps<"div">, "title">,
    VariantProps<typeof calloutVariants> {
  /** Optional leading icon element. */
  icon?: React.ReactNode;
  /** Short bold lead-in. */
  title?: React.ReactNode;
}

/**
 * An inline message that stays on the page: deadlines, policy notes, errors
 * that block a flow. Destructive and warning callouts are announced to screen readers.
 *
 * @example
 * <Callout variant="warning" title="Self reviews close Friday">14 people have not started.</Callout>
 */
export function Callout({ className, variant, icon, title, children, ...props }: CalloutProps) {
  const urgent = variant === "destructive" || variant === "warning";
  return (
    <div
      role={urgent ? "alert" : "note"}
      className={cn(calloutVariants({ variant }), className)}
      {...props}
    >
      {icon}
      <div className="flex min-w-0 flex-col gap-0.5">
        {title ? <p className="font-medium text-foreground">{title}</p> : null}
        {children ? <div className="text-muted-foreground">{children}</div> : null}
      </div>
    </div>
  );
}
