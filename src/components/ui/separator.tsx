import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const separatorVariants = cva("shrink-0 bg-border", {
  variants: {
    orientation: {
      horizontal: "h-px w-full",
      vertical: "w-px self-stretch",
    },
  },
  defaultVariants: { orientation: "horizontal" },
});

export interface SeparatorProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof separatorVariants> {}

/**
 * A hairline rule. The system's main structural device — prefer it to boxes.
 *
 * @example
 * <Separator />
 */
export function Separator({ className, orientation, ...props }: SeparatorProps) {
  return (
    <div
      role="separator"
      aria-orientation={orientation ?? "horizontal"}
      className={cn(separatorVariants({ orientation }), className)}
      {...props}
    />
  );
}
