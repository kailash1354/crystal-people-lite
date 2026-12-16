import * as React from "react";
import { cn } from "@/lib/utils";

export interface LabelProps extends React.ComponentProps<"label"> {}

/**
 * Text label for a form control. Wire it with `htmlFor`, or use `Field` to do it for you.
 *
 * @example
 * <Label htmlFor="manager">Manager</Label>
 */
export function Label({ className, ...props }: LabelProps) {
  return (
    <label
      className={cn("text-ui font-medium text-foreground select-none", className)}
      {...props}
    />
  );
}
