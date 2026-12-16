import * as React from "react";
import { ChevronDown } from "lucide-react";
import { type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { controlVariants } from "./input";

export interface SelectProps
  extends Omit<React.ComponentProps<"select">, "size">,
    VariantProps<typeof controlVariants> {}

/**
 * Native select for short, fixed option lists (department, cycle, status).
 * Pass `<option>` elements as children.
 *
 * @example
 * <Select defaultValue="eng"><option value="eng">Engineering</option></Select>
 */
export function Select({ className, size, children, ...props }: SelectProps) {
  return (
    <span className="relative block w-full">
      <select
        className={cn(controlVariants({ size }), "appearance-none pr-8", className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        strokeWidth={1.5}
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </span>
  );
}
